import * as THREE from 'three';

export interface DriftTrailOptions {
  /** Slip angle in degrees required before skid marks begin rendering. Defaults to 8.0° */
  slipThresholdDeg?: number;
  /** Minimum vehicle velocity in km/h before depositing rubber. Defaults to 12 km/h */
  minSpeedKmh?: number;
  /** Duration in seconds over which skid marks gradually fade into the asphalt. Defaults to 6.5s */
  fadeDurationSec?: number;
  /** Maximum number of quad segments allocated in the ring buffer. Defaults to 320 */
  maxSegments?: number;
  /** Width of the tire contact patch in meters. Defaults to 0.28m */
  tireWidth?: number;
  /** Hex color for rubber deposit on asphalt. Defaults to dark charcoal 0x111216 */
  baseColor?: number;
  /** Ground offset above road mesh to prevent z-fighting. Defaults to 0.045m */
  yOffset?: number;
}

export interface DriftTelemetryInput {
  leftRearWheel: THREE.Vector3;
  rightRearWheel: THREE.Vector3;
  driftSlipAngleDeg: number;
  speedKmh: number;
  isAirborne: boolean;
  delta: number;
  heading?: number;
  isBraking?: boolean;
}

interface TrailSegment {
  mesh: THREE.Mesh;
  material: THREE.MeshBasicMaterial;
  geometry: THREE.BufferGeometry;
  active: boolean;
  life: number;
  maxLife: number;
  initialOpacity: number;
}

interface WheelTrailState {
  lastPos: THREE.Vector3 | null;
  isDepositing: boolean;
}

/**
 * Generates an authentic feathered tire tread texture with soft shoulder falloff
 * and rubber striations to make skid marks blend realistically onto asphalt.
 */
function createSkidMarkTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 64, 64);

    // Linear gradient across tire contact patch (U: 0 to 64)
    const grad = ctx.createLinearGradient(0, 0, 64, 0);
    grad.addColorStop(0, 'rgba(12, 13, 16, 0)');
    grad.addColorStop(0.16, 'rgba(16, 17, 22, 0.7)');
    grad.addColorStop(0.36, 'rgba(10, 11, 14, 0.95)');
    grad.addColorStop(0.5, 'rgba(18, 20, 26, 0.85)'); // Central tread channel
    grad.addColorStop(0.64, 'rgba(10, 11, 14, 0.95)');
    grad.addColorStop(0.84, 'rgba(16, 17, 22, 0.7)');
    grad.addColorStop(1, 'rgba(12, 13, 16, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    // Longitudinal tread groove lines
    ctx.fillStyle = 'rgba(8, 9, 12, 0.35)';
    ctx.fillRect(18, 0, 3, 64);
    ctx.fillRect(43, 0, 3, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * Visual drift trail effect component for Apex Horizon 4K.
 * Continuously draws faint, fading quad ribbons on the road surface
 * when the vehicle's drift slip angle exceeds the specified threshold.
 */
export class DriftTrailEffect {
  private scene: THREE.Scene;
  private group: THREE.Group;
  private skidTexture: THREE.CanvasTexture;

  // Configuration
  private slipThresholdDeg: number;
  private minSpeedKmh: number;
  private fadeDurationSec: number;
  private maxSegments: number;
  private tireWidth: number;
  private yOffset: number;
  private baseColor: number;

  // Segment Pool
  private segments: TrailSegment[] = [];
  private nextSegmentIdx = 0;

  // Wheel tracking state
  private leftWheelState: WheelTrailState = { lastPos: null, isDepositing: false };
  private rightWheelState: WheelTrailState = { lastPos: null, isDepositing: false };

  // Reusable vector buffers
  private tempDir = new THREE.Vector2();
  private tempNorm = new THREE.Vector2();

  constructor(scene: THREE.Scene, options?: DriftTrailOptions) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.name = 'drift-trail-container';
    this.scene.add(this.group);

    this.slipThresholdDeg = options?.slipThresholdDeg ?? 8.0;
    this.minSpeedKmh = options?.minSpeedKmh ?? 12.0;
    this.fadeDurationSec = options?.fadeDurationSec ?? 6.5;
    this.maxSegments = options?.maxSegments ?? 320;
    this.tireWidth = options?.tireWidth ?? 0.28;
    this.yOffset = options?.yOffset ?? 0.045;
    this.baseColor = options?.baseColor ?? 0x111216;

    this.skidTexture = createSkidMarkTexture();
    this.initSegmentPool();
  }

  /**
   * Pre-allocates reusable quad meshes in a pool to prevent dynamic GC spikes during high-speed drifting.
   */
  private initSegmentPool() {
    for (let i = 0; i < this.maxSegments; i++) {
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(12); // 4 vertices * 3 coords (2 triangles)
      const uvs = new Float32Array([
        0, 0,
        1, 0,
        0, 1,
        1, 1,
      ]);
      const indices = new Uint16Array([0, 1, 2, 2, 1, 3]);

      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geometry.setIndex(new THREE.BufferAttribute(indices, 1));

      const material = new THREE.MeshBasicMaterial({
        color: 0xffffff, // Modulated by dark texture
        map: this.skidTexture,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        depthTest: true,
        polygonOffset: true,
        polygonOffsetFactor: -1.0,
        polygonOffsetUnits: -1.0,
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.visible = false;
      mesh.renderOrder = 3; // Above road surfaces (renderOrder 1-2)
      this.group.add(mesh);

      this.segments.push({
        mesh,
        material,
        geometry,
        active: false,
        life: 0,
        maxLife: this.fadeDurationSec,
        initialOpacity: 0,
      });
    }
  }

  /**
   * Set vehicle tuning profile to dynamically tailor trail responsiveness.
   */
  public setTune(tune: 'hyper' | 'drift' | 'offroad') {
    if (tune === 'drift') {
      this.slipThresholdDeg = 6.8; // Eager to lay rubber
      this.tireWidth = 0.32;
    } else if (tune === 'offroad') {
      this.slipThresholdDeg = 7.5;
      this.tireWidth = 0.36;
    } else {
      this.slipThresholdDeg = 8.5; // High-precision hypercar spec
      this.tireWidth = 0.28;
    }
  }

  /**
   * Main per-frame telemetry update. Evaluates drift slip angle against threshold,
   * stamps connected ribbon quads, and updates fading opacity for existing trails.
   */
  public update(telemetry: DriftTelemetryInput) {
    const {
      leftRearWheel,
      rightRearWheel,
      driftSlipAngleDeg,
      speedKmh,
      isAirborne,
      delta,
      isBraking,
    } = telemetry;

    const absSlip = Math.abs(driftSlipAngleDeg);
    const exceedsThreshold = absSlip >= this.slipThresholdDeg;
    const hasSufficientSpeed = speedKmh >= this.minSpeedKmh;

    // Conditions where tires deposit skid trails on the road
    const isDriftingTrailActive =
      !isAirborne &&
      hasSufficientSpeed &&
      (exceedsThreshold || (Boolean(isBraking) && speedKmh > 35));

    if (isDriftingTrailActive) {
      // Calculate opacity scaling: begins faint at threshold, deepens with angle
      // Faint initial threshold: 0.12, rising to ~0.55 under full 45° slide
      const slipExcess = Math.max(0, absSlip - this.slipThresholdDeg);
      const intensity = Math.min(1.0, slipExcess / 32.0);
      const targetOpacity = 0.14 + intensity * 0.42;

      this.depositWheelSegment(this.leftWheelState, leftRearWheel, targetOpacity);
      this.depositWheelSegment(this.rightWheelState, rightRearWheel, targetOpacity);
    } else {
      // Break continuous trail so gaps don't form straight connecting artifacts
      this.leftWheelState.lastPos = null;
      this.leftWheelState.isDepositing = false;
      this.rightWheelState.lastPos = null;
      this.rightWheelState.isDepositing = false;
    }

    // Update decay & fading for all active segments in the pool
    this.updateFading(delta);
  }

  /**
   * Generates a connected quad ribbon segment between previous wheel coordinate and current coordinate.
   */
  private depositWheelSegment(
    state: WheelTrailState,
    currentPos: THREE.Vector3,
    opacity: number
  ) {
    if (!state.lastPos) {
      state.lastPos = currentPos.clone();
      state.isDepositing = true;
      return;
    }

    const prev = state.lastPos;
    const dx = currentPos.x - prev.x;
    const dz = currentPos.z - prev.z;
    const distSq = dx * dx + dz * dz;

    // Minimum distance threshold (0.24m) to avoid vertex bunching while keeping smooth curvature
    const minStep = 0.24;
    if (distSq < minStep * minStep) {
      return;
    }

    const dist = Math.sqrt(distSq);
    if (dist > 4.5) {
      // Abrupt teleport or car reset — reset trail continuity
      state.lastPos.copy(currentPos);
      return;
    }

    // Direction vector of tire motion
    this.tempDir.set(dx / dist, dz / dist);
    // Normal perpendicular to motion vector for ribbon width
    this.tempNorm.set(-this.tempDir.y, this.tempDir.x).multiplyScalar(this.tireWidth * 0.5);

    // Retrieve next segment slot in the ring pool
    const seg = this.segments[this.nextSegmentIdx];
    this.nextSegmentIdx = (this.nextSegmentIdx + 1) % this.maxSegments;

    const prevY = Math.max(this.yOffset, prev.y - 0.005);
    const currY = Math.max(this.yOffset, currentPos.y - 0.005);
    const posAttr = seg.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    // 4 Quad Vertices
    // Vertex 0: prev - normal
    arr[0] = prev.x - this.tempNorm.x;
    arr[1] = prevY;
    arr[2] = prev.z - this.tempNorm.y;

    // Vertex 1: prev + normal
    arr[3] = prev.x + this.tempNorm.x;
    arr[4] = prevY;
    arr[5] = prev.z + this.tempNorm.y;

    // Vertex 2: curr - normal
    arr[6] = currentPos.x - this.tempNorm.x;
    arr[7] = currY;
    arr[8] = currentPos.z - this.tempNorm.y;

    // Vertex 3: curr + normal
    arr[9] = currentPos.x + this.tempNorm.x;
    arr[10] = currY;
    arr[11] = currentPos.z + this.tempNorm.y;

    posAttr.needsUpdate = true;
    seg.geometry.computeBoundingSphere();

    // Activate segment with calculated faint/dark opacity
    seg.active = true;
    seg.life = 0;
    seg.maxLife = this.fadeDurationSec + (Math.random() - 0.5) * 0.8;
    seg.initialOpacity = opacity;
    seg.material.opacity = opacity;
    seg.mesh.visible = true;

    // Advance wheel contact coordinate
    state.lastPos.copy(currentPos);
  }

  /**
   * Gradually fades existing skid mark segments over time down to transparent,
   * then hides them back into the inactive pool.
   */
  private updateFading(delta: number) {
    for (let i = 0; i < this.maxSegments; i++) {
      const seg = this.segments[i];
      if (!seg.active) continue;

      seg.life += delta;
      if (seg.life >= seg.maxLife) {
        seg.active = false;
        seg.material.opacity = 0;
        seg.mesh.visible = false;
      } else {
        // Smooth fade curve: persistent during initial slide, then progressively fades to 0
        const progress = seg.life / seg.maxLife;
        // Non-linear power decay for realistic rubber fading
        const fade = Math.pow(Math.max(0, 1.0 - progress), 1.25);
        seg.material.opacity = seg.initialOpacity * fade;
      }
    }
  }

  /**
   * Instantly clear all active drift skid marks (e.g. on game restart or reset).
   */
  public clearTrails() {
    this.leftWheelState.lastPos = null;
    this.leftWheelState.isDepositing = false;
    this.rightWheelState.lastPos = null;
    this.rightWheelState.isDepositing = false;

    for (let i = 0; i < this.maxSegments; i++) {
      const seg = this.segments[i];
      seg.active = false;
      seg.material.opacity = 0;
      seg.mesh.visible = false;
    }
  }

  /**
   * Clean up all Three.js geometries, materials, and scene objects.
   */
  public dispose() {
    this.clearTrails();
    for (let i = 0; i < this.maxSegments; i++) {
      const seg = this.segments[i];
      seg.geometry.dispose();
      seg.material.dispose();
      this.group.remove(seg.mesh);
    }
    this.skidTexture.dispose();
    this.scene.remove(this.group);
  }
}
