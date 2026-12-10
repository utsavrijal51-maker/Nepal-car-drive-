import * as THREE from 'three';

interface SmokeParticle {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  size: number;
  opacity: number;
  life: number;
  maxLife: number;
}

interface SparkParticle {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  color: THREE.Color;
  life: number;
  maxLife: number;
}

interface SkidSegment {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  opacity: number;
}

export class ParticleEffectsManager {
  private scene: THREE.Scene;

  // Smoke
  private smokeParticles: SmokeParticle[] = [];
  private smokeGeometry: THREE.BufferGeometry;
  private smokeMaterial: THREE.PointsMaterial;
  private smokePoints: THREE.Points;
  private maxSmokeCount = 180;

  // Sparks (Nitro & Impacts)
  private sparkParticles: SparkParticle[] = [];
  private sparkGeometry: THREE.BufferGeometry;
  private sparkMaterial: THREE.PointsMaterial;
  private sparkPoints: THREE.Points;
  private maxSparksCount = 150;

  // Rain Drops
  private rainGeometry: THREE.BufferGeometry | null = null;
  private rainPoints: THREE.Points | null = null;
  private rainCount = 1400;
  private isRaining = false;
  private qualityScale = 1.0;

  // Skid Marks Decals / Line Segments
  private skidGroup: THREE.Group;
  private skidPool: THREE.Mesh[] = [];
  private skidIndex = 0;
  private maxSkids = 90;
  private lastLeftWheelPos: THREE.Vector3 | null = null;
  private lastRightWheelPos: THREE.Vector3 | null = null;

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    // 1. Initialize Tire Smoke System
    this.smokeGeometry = new THREE.BufferGeometry();
    const smokePositions = new Float32Array(this.maxSmokeCount * 3);
    const smokeOpacities = new Float32Array(this.maxSmokeCount);
    this.smokeGeometry.setAttribute('position', new THREE.BufferAttribute(smokePositions, 3));

    this.smokeMaterial = new THREE.PointsMaterial({
      color: 0xd8e4f0,
      size: 1.8,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    this.smokePoints = new THREE.Points(this.smokeGeometry, this.smokeMaterial);
    this.smokePoints.frustumCulled = false;
    scene.add(this.smokePoints);

    // 2. Initialize Nitro / Crash Sparks System
    this.sparkGeometry = new THREE.BufferGeometry();
    const sparkPositions = new Float32Array(this.maxSparksCount * 3);
    this.sparkGeometry.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));

    this.sparkMaterial = new THREE.PointsMaterial({
      color: 0x00f0ff,
      size: 0.6,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.sparkPoints = new THREE.Points(this.sparkGeometry, this.sparkMaterial);
    this.sparkPoints.frustumCulled = false;
    scene.add(this.sparkPoints);

    // 3. Initialize Skid Marks Ring Buffer
    this.skidGroup = new THREE.Group();
    scene.add(this.skidGroup);

    const skidGeo = new THREE.PlaneGeometry(0.32, 1.4);
    skidGeo.rotateX(-Math.PI / 2);
    const skidMat = new THREE.MeshBasicMaterial({
      color: 0x111115,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    for (let i = 0; i < this.maxSkids; i++) {
      const mesh = new THREE.Mesh(skidGeo, skidMat.clone());
      mesh.position.set(0, -10, 0); // hidden initially
      mesh.renderOrder = 2;
      this.skidGroup.add(mesh);
      this.skidPool.push(mesh);
    }

    // 4. Initialize Rain
    this.setupRain();
  }

  private setupRain() {
    this.rainGeometry = new THREE.BufferGeometry();
    const rainPositions = new Float32Array(this.rainCount * 3);
    for (let i = 0; i < this.rainCount; i++) {
      rainPositions[i * 3] = (Math.random() - 0.5) * 120;
      rainPositions[i * 3 + 1] = Math.random() * 40;
      rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 120;
    }
    this.rainGeometry.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));

    const rainMat = new THREE.PointsMaterial({
      color: 0x99ccff,
      size: 0.35,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.rainPoints = new THREE.Points(this.rainGeometry, rainMat);
    this.rainPoints.visible = false;
    this.rainPoints.frustumCulled = false;
    this.scene.add(this.rainPoints);
  }

  public setWeather(weather: 'clear' | 'rain' | 'fog', roadMaterials?: THREE.Material[]) {
    this.isRaining = weather === 'rain';
    if (this.rainPoints) {
      this.rainPoints.visible = this.isRaining;
      (this.rainPoints.material as THREE.PointsMaterial).opacity = this.isRaining ? 0.45 : 0;
    }

    // Wet asphalt shine
    if (roadMaterials) {
      roadMaterials.forEach((mat) => {
        if ('roughness' in mat && 'metalness' in mat) {
          const std = mat as THREE.MeshStandardMaterial;
          if (weather === 'rain') {
            std.roughness = 0.15; // mirror wet reflection
            std.metalness = 0.4;
          } else {
            std.roughness = 0.85;
            std.metalness = 0.1;
          }
          std.needsUpdate = true;
        }
      });
    }
  }

  public setQualityScale(scale: number) {
    this.qualityScale = Math.max(0.2, Math.min(1.5, scale));
    if (this.rainGeometry) {
      const visibleDrops = Math.max(200, Math.min(this.rainCount, Math.round(this.rainCount * this.qualityScale)));
      this.rainGeometry.setDrawRange(0, visibleDrops);
    }
    this.skidGroup.visible = this.qualityScale >= 0.4;
  }

  // Emit tire smoke puffs when drifting or hard braking
  public emitTireSmoke(leftWheelPos: THREE.Vector3, rightWheelPos: THREE.Vector3, intensity: number = 1) {
    if (this.qualityScale < 0.9 && Math.random() > this.qualityScale) return;
    const smokeLimit = Math.max(30, Math.round(this.maxSmokeCount * Math.min(1, this.qualityScale)));
    const wheels = [leftWheelPos, rightWheelPos];
    wheels.forEach((pos) => {
      if (this.smokeParticles.length < smokeLimit) {
        this.smokeParticles.push({
          position: pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.3, 0.15, (Math.random() - 0.5) * 0.3)),
          velocity: new THREE.Vector3(
            (Math.random() - 0.5) * 0.8,
            0.6 + Math.random() * 0.6,
            (Math.random() - 0.5) * 0.8
          ),
          size: 1.2 * intensity,
          opacity: 0.45 * intensity,
          life: 0,
          maxLife: 0.8 + Math.random() * 0.4,
        });
      }
    });
  }

  // Stamp tire skid mark on road
  public stampSkidMarks(leftWheel: THREE.Vector3, rightWheel: THREE.Vector3, heading: number, opacity: number = 0.45) {
    if (this.qualityScale < 0.4) return;
    const wheels = [leftWheel, rightWheel];
    wheels.forEach((w) => {
      const skidMesh = this.skidPool[this.skidIndex];
      skidMesh.position.set(w.x, 0.06, w.z);
      skidMesh.rotation.y = heading;
      const mat = skidMesh.material as THREE.MeshBasicMaterial;
      mat.opacity = opacity;
      this.skidIndex = (this.skidIndex + 1) % this.maxSkids;
    });
  }

  // Emit Nitro exhaust sparks
  public emitNitroSparks(exhaustPositions: THREE.Vector3[], heading: number) {
    const backX = -Math.sin(heading);
    const backZ = -Math.cos(heading);

    exhaustPositions.forEach((pos) => {
      for (let i = 0; i < 2; i++) {
        if (this.sparkParticles.length < this.maxSparksCount) {
          this.sparkParticles.push({
            position: pos.clone(),
            velocity: new THREE.Vector3(
              backX * (15 + Math.random() * 8) + (Math.random() - 0.5) * 2,
              (Math.random() - 0.3) * 2,
              backZ * (15 + Math.random() * 8) + (Math.random() - 0.5) * 2
            ),
            color: new THREE.Color(Math.random() > 0.3 ? 0x00f0ff : 0xbf00ff),
            life: 0,
            maxLife: 0.25 + Math.random() * 0.15,
          });
        }
      }
    });
  }

  // Emit aggressive backfire flame burst on sudden deceleration or downshift
  public emitExhaustBackfire(exhaustPositions: THREE.Vector3[], heading: number) {
    const backX = -Math.sin(heading);
    const backZ = -Math.cos(heading);

    exhaustPositions.forEach((pos) => {
      // Small fire plume of smoke
      if (this.smokeParticles.length < this.maxSmokeCount) {
        this.smokeParticles.push({
          position: pos.clone(),
          velocity: new THREE.Vector3(
            backX * (6 + Math.random() * 4) + (Math.random() - 0.5) * 1.5,
            0.8 + Math.random() * 0.8,
            backZ * (6 + Math.random() * 4) + (Math.random() - 0.5) * 1.5
          ),
          size: 1.4,
          opacity: 0.6,
          life: 0,
          maxLife: 0.5,
        });
      }

      // Incandescent flame sparks
      for (let i = 0; i < 6; i++) {
        if (this.sparkParticles.length < this.maxSparksCount) {
          this.sparkParticles.push({
            position: pos.clone(),
            velocity: new THREE.Vector3(
              backX * (18 + Math.random() * 10) + (Math.random() - 0.5) * 3,
              (Math.random() - 0.2) * 2.5,
              backZ * (18 + Math.random() * 10) + (Math.random() - 0.5) * 3
            ),
            color: new THREE.Color(Math.random() > 0.4 ? 0xff4400 : 0x00d4ff),
            life: 0,
            maxLife: 0.18 + Math.random() * 0.12,
          });
        }
      }
    });
  }

  // Emit crash sparks on metal impact
  public emitCrashSparks(hitPos: THREE.Vector3) {
    for (let i = 0; i < 24; i++) {
      if (this.sparkParticles.length < this.maxSparksCount) {
        this.sparkParticles.push({
          position: hitPos.clone().add(new THREE.Vector3(0, 0.4, 0)),
          velocity: new THREE.Vector3(
            (Math.random() - 0.5) * 16,
            Math.random() * 10 + 2,
            (Math.random() - 0.5) * 16
          ),
          color: new THREE.Color(0xffaa22),
          life: 0,
          maxLife: 0.45 + Math.random() * 0.3,
        });
      }
    }
  }

  // BEAST MODE: Emit high-voltage plasma sparks around tires & wheel hubs
  public emitBeastPlasmaSparks(leftWheel: THREE.Vector3, rightWheel: THREE.Vector3) {
    [leftWheel, rightWheel].forEach((wheel) => {
      for (let i = 0; i < 3; i++) {
        if (this.sparkParticles.length < this.maxSparksCount) {
          this.sparkParticles.push({
            position: wheel.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.4, Math.random() * 0.3, (Math.random() - 0.5) * 0.4)),
            velocity: new THREE.Vector3(
              (Math.random() - 0.5) * 6,
              Math.random() * 5 + 1,
              (Math.random() - 0.5) * 6
            ),
            color: new THREE.Color(Math.random() > 0.4 ? 0xff0044 : 0x00f0ff),
            life: 0,
            maxLife: 0.2 + Math.random() * 0.15,
          });
        }
      }
    });
  }

  // BEAST MODE: Emit expanding supersonic shockwave ring
  public emitBeastShockwave(origin: THREE.Vector3, heading: number) {
    const backX = -Math.sin(heading);
    const backZ = -Math.cos(heading);

    for (let i = 0; i < 28; i++) {
      if (this.sparkParticles.length < this.maxSparksCount) {
        const angle = (i / 28) * Math.PI * 2;
        const rad = 2.4;
        this.sparkParticles.push({
          position: origin.clone().add(new THREE.Vector3(Math.cos(angle) * rad, 0.3 + Math.random() * 0.4, Math.sin(angle) * rad)),
          velocity: new THREE.Vector3(
            Math.cos(angle) * 22 + backX * 12,
            Math.random() * 4,
            Math.sin(angle) * 22 + backZ * 12
          ),
          color: new THREE.Color(Math.random() > 0.3 ? 0xff2200 : 0xffcc00),
          life: 0,
          maxLife: 0.35 + Math.random() * 0.2,
        });
      }
    }
  }

  // Per-frame update
  public update(delta: number, playerPos: THREE.Vector3) {
    // 1. Update Smoke
    const smokePosAttr = this.smokeGeometry.getAttribute('position') as THREE.BufferAttribute;
    const smokePositions = smokePosAttr.array as Float32Array;

    for (let i = this.smokeParticles.length - 1; i >= 0; i--) {
      const p = this.smokeParticles[i];
      p.life += delta;
      if (p.life >= p.maxLife) {
        this.smokeParticles.splice(i, 1);
        continue;
      }
      p.position.addScaledVector(p.velocity, delta);
      p.size += delta * 1.5;
      p.opacity = (1 - p.life / p.maxLife) * 0.4;

      smokePositions[i * 3] = p.position.x;
      smokePositions[i * 3 + 1] = p.position.y;
      smokePositions[i * 3 + 2] = p.position.z;
    }

    // Clear unused slots
    for (let i = this.smokeParticles.length; i < this.maxSmokeCount; i++) {
      smokePositions[i * 3 + 1] = -100;
    }
    smokePosAttr.needsUpdate = true;

    // 2. Update Sparks
    const sparkPosAttr = this.sparkGeometry.getAttribute('position') as THREE.BufferAttribute;
    const sparkPositions = sparkPosAttr.array as Float32Array;

    for (let i = this.sparkParticles.length - 1; i >= 0; i--) {
      const s = this.sparkParticles[i];
      s.life += delta;
      if (s.life >= s.maxLife) {
        this.sparkParticles.splice(i, 1);
        continue;
      }
      s.position.addScaledVector(s.velocity, delta);
      s.velocity.y -= 18 * delta; // Gravity

      sparkPositions[i * 3] = s.position.x;
      sparkPositions[i * 3 + 1] = s.position.y;
      sparkPositions[i * 3 + 2] = s.position.z;
    }

    for (let i = this.sparkParticles.length; i < this.maxSparksCount; i++) {
      sparkPositions[i * 3 + 1] = -100;
    }
    sparkPosAttr.needsUpdate = true;

    // 3. Update Rain Position to stay with Player Car
    if (this.isRaining && this.rainPoints && this.rainGeometry) {
      this.rainPoints.position.set(playerPos.x, 0, playerPos.z);
      const rainPosAttr = this.rainGeometry.getAttribute('position') as THREE.BufferAttribute;
      const rainArray = rainPosAttr.array as Float32Array;

      for (let i = 0; i < this.rainCount; i++) {
        rainArray[i * 3 + 1] -= delta * 45; // Falling speed
        if (rainArray[i * 3 + 1] < 0) {
          rainArray[i * 3 + 1] = 40 + Math.random() * 5;
        }
      }
      rainPosAttr.needsUpdate = true;
    }

    // 4. Slowly fade older skid marks
    this.skidPool.forEach((skid) => {
      const mat = skid.material as THREE.MeshBasicMaterial;
      if (mat.opacity > 0.005) {
        mat.opacity -= delta * 0.02;
      }
    });
  }

  public dispose() {
    this.smokeGeometry.dispose();
    this.smokeMaterial.dispose();
    this.sparkGeometry.dispose();
    this.sparkMaterial.dispose();
    if (this.rainGeometry) this.rainGeometry.dispose();
    this.skidPool.forEach((m) => {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    });
  }
}
