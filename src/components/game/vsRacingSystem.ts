/**
 * Politician VS Politician 3D Grand Prix Racing System (Pro Edition)
 * Supports head-to-head (1v1) and 4-car Grand Prix duels such as:
 * - Y. S. Jagan Mohan Reddy vs. N. Chandrababu Naidu
 * - Balen Shah vs. KP Sharma Oli
 * - KP Sharma Oli vs. Prachanda
 * - Multi-Leader Grand Prix Royale
 *
 * Features:
 * - Full 3D sculpted Rival Politician Supercars with custom liveries, portrait medallions & seated 3D drivers
 * - 3D Grand Prix Starting Grid Gantry with live 5-light F1-style Red -> Green countdown sequence
 * - 3D Floating Holographic Turn-Direction Arrow above the player car guiding cleanly to each gate
 * - Glowing Asphalt Racing Line Chevrons + Animated 3D Turbo Boost Pads on main straights
 * - Aerodynamic Slipstream / Drafting physics behind rival supercars (+speed & rapid nitro refill)
 * - Live Overtake Detection & Broadcast Callouts + 3D Victory Confetti Celebration Burst
 */

import * as THREE from 'three';
import {
  CarColorPreset,
  CharacterId,
  CharacterProfile,
  NEPALI_CHARACTERS,
  VsRacerStanding,
  VsRaceState,
} from './gameTypes';
import { CIRCUIT_CHECKPOINTS } from './openWorldMap';
import { buildHighGraphicsPlayerCar, VehicleParts } from './playerVehicle';
import { drawPoliticianPortrait } from './politicianPortraits';

interface RivalRacerInstance {
  characterId: CharacterId;
  profile: CharacterProfile;
  parts: VehicleParts;
  nameplateSprite: THREE.Sprite;
  nameplateTexture: THREE.CanvasTexture;
  x: number;
  y: number;
  z: number;
  heading: number;
  speed: number;
  laneOffset: number;
  lap: number;
  checkpointIdx: number;
  finished: boolean;
  finishTimeSec: number | null;
  progressScore: number;
  progressPct: number;
}

interface TurboPadInstance {
  x: number;
  z: number;
  heading: number;
  mesh: THREE.Group;
  cooldown: number;
}

interface ConfettiPiece {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
}

export interface VsUpdateCallbacks {
  onCheckpointPass?: (cpIdx: number, lap: number, totalLaps: number) => void;
  onCountdownTick?: (countdownNum: number) => void;
  onRaceFinish?: (finalState: VsRaceState) => void;
  onPositionChange?: (newPos: number, prevPos: number, rivalName: string) => void;
  onTurboPadHit?: (padName: string) => void;
}

export interface VsFrameEffects {
  isDrafting: boolean;
  draftingTargetName: string | null;
  turboPadTriggered: boolean;
}

const TURBO_PADS_CONFIG: { x: number; z: number; heading: number; name: string }[] = [
  { x: 0, z: 42, heading: 0, name: 'Durbar Marg Launch Pad' },
  { x: 70, z: 140, heading: Math.PI / 2, name: 'Nagarkot Ridge Boost' },
  { x: 140, z: 68, heading: Math.PI, name: 'Phewa Lakeside Turbo' },
  { x: 140, z: -72, heading: Math.PI, name: 'Pokhara Straight Boost' },
  { x: 68, z: -140, heading: -Math.PI / 2, name: 'Prithvi Highway Nitro' },
  { x: -72, z: -140, heading: -Math.PI / 2, name: 'Expressway Surge Pad' },
  { x: -140, z: -68, heading: 0, name: 'Birgunj Port Booster' },
  { x: -70, z: 35, heading: Math.PI / 3, name: 'Final Chicane Turbo' },
];

function getCharacterProfile(id: CharacterId): CharacterProfile {
  return NEPALI_CHARACTERS.find((c) => c.id === id) || NEPALI_CHARACTERS[0];
}

function buildRivalColorPreset(profile: CharacterProfile): CarColorPreset {
  return {
    id: `rival-${profile.id}`,
    name: `${profile.shortName} Special`,
    bodyColor: profile.accentColor,
    accentColor: profile.badgeColor,
    underglowColor: profile.accentColor,
    metalness: 0.88,
    roughness: 0.14,
  };
}

function createRivalNameplateSprite(profile: CharacterProfile): {
  sprite: THREE.Sprite;
  texture: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 512, 144);

    // Outer dark telemetry badge
    ctx.fillStyle = 'rgba(7, 10, 18, 0.92)';
    ctx.beginPath();
    ctx.roundRect(14, 16, 484, 112, 26);
    ctx.fill();

    // Accent border matching politician's signature color
    ctx.strokeStyle = profile.accentColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(14, 16, 484, 112, 26);
    ctx.stroke();

    // Left Circular Politician Portrait Face Medallion
    ctx.save();
    ctx.beginPath();
    ctx.arc(76, 72, 44, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(32, 28);
    drawPoliticianPortrait(ctx, profile, 88, 'portrait');
    ctx.restore();

    ctx.strokeStyle = profile.accentColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(76, 72, 44, 0, Math.PI * 2);
    ctx.stroke();

    // VS RIVAL tag + Politician Name & Role
    ctx.fillStyle = profile.accentColor;
    ctx.beginPath();
    ctx.roundRect(136, 28, 92, 26, 8);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 16px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('VS RIVAL', 182, 42);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px "Space Grotesk", sans-serif';
    ctx.fillText(profile.name.toUpperCase(), 136, 76);

    ctx.fillStyle = '#fde047';
    ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(profile.role.toUpperCase(), 136, 104);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });

  const sprite = new THREE.Sprite(material);
  sprite.scale.set(5.2, 1.46, 1);
  sprite.position.set(0, 2.55, 0);
  sprite.renderOrder = 999;

  return { sprite, texture };
}

function createGantryBannerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep carbon backdrop
    ctx.fillStyle = '#090d18';
    ctx.fillRect(0, 0, 1024, 192);

    // Checkered racing trim top & bottom
    const sq = 24;
    for (let x = 0; x < 1024; x += sq) {
      ctx.fillStyle = Math.floor(x / sq) % 2 === 0 ? '#f8fafc' : '#111827';
      ctx.fillRect(x, 0, sq, 20);
      ctx.fillStyle = Math.floor(x / sq) % 2 === 1 ? '#f8fafc' : '#111827';
      ctx.fillRect(x, 172, sq, 20);
    }

    // Gold inner accent stripe
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 20, 1024, 6);
    ctx.fillRect(0, 166, 1024, 6);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 54px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NEPAL POLITICIAN GRAND PRIX · START / FINISH', 512, 86);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('KATHMANDU RING ROAD CHAMPIONSHIP CIRCUIT', 512, 134);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createTurboPadTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 512);
    // Glowing dark translucent pad base
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, 'rgba(6, 182, 212, 0.15)');
    grad.addColorStop(0.5, 'rgba(245, 158, 11, 0.48)');
    grad.addColorStop(1, 'rgba(6, 182, 212, 0.15)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(14, 14, 228, 484, 28);
    ctx.fill();

    // Outer neon border
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(18, 18, 220, 476, 26);
    ctx.stroke();

    // 4 Forward glowing speed chevrons
    for (let i = 0; i < 4; i++) {
      const cy = 96 + i * 102;
      ctx.strokeStyle = i % 2 === 0 ? '#fde047' : '#38bdf8';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(56, cy + 36);
      ctx.lineTo(128, cy - 22);
      ctx.lineTo(200, cy + 36);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function normalizeAngleDiff(target: number, current: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export class VsRacingSystem {
  private scene: THREE.Scene;
  private rivalGroup: THREE.Group;
  private trackPropsGroup: THREE.Group;
  private rivals: RivalRacerInstance[] = [];

  // 3D Race Guidance, F1 Gantry, Asphalt Racing Chevrons, Turbo Pads & Confetti
  private guideArrowGroup: THREE.Group;
  private guideArrowMat: THREE.MeshStandardMaterial;
  private gantryGroup: THREE.Group;
  private gantryLights: THREE.MeshStandardMaterial[] = [];
  private gantryBannerTex: THREE.CanvasTexture | null = null;
  private racingLineChevrons: THREE.Mesh[] = [];
  private turboPads: TurboPadInstance[] = [];
  private turboPadTex: THREE.CanvasTexture | null = null;
  private confettiPieces: ConfettiPiece[] = [];
  private confettiTimer = 0;

  private active = false;
  private countdownTimer = 0;
  private lastCountdownInt = -1;
  private totalLaps = 2;
  private elapsedSec = 0;
  private finished = false;
  private winnerId: CharacterId | null = null;
  private winnerName: string | null = null;

  private playerCharId: CharacterId = 'ys_jagan';
  private primaryRivalId: CharacterId = 'chandrababu_naidu';
  private playerLap = 1;
  private playerCpIdx = 0;
  private playerFinished = false;
  private playerFinishTimeSec: number | null = null;
  private playerProgressScore = 0;
  private playerProgressPct = 0;
  private lastPlayerPosition = 1;
  private positionAlertCooldown = 0;

  private currentState: VsRaceState | null = null;
  private lastFrameEffects: VsFrameEffects = {
    isDrafting: false,
    draftingTargetName: null,
    turboPadTriggered: false,
  };

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.rivalGroup = new THREE.Group();
    this.rivalGroup.name = 'PoliticianVsRivalsGroup';
    this.scene.add(this.rivalGroup);

    this.trackPropsGroup = new THREE.Group();
    this.trackPropsGroup.name = 'GrandPrixTrackProps';
    this.scene.add(this.trackPropsGroup);

    // 1. Build 3D Floating Next-Gate Direction Arrow (hovers cleanly above player car)
    this.guideArrowGroup = new THREE.Group();
    this.guideArrowMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
      metalness: 0.35,
      roughness: 0.25,
      transparent: true,
      opacity: 0.92,
    });
    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(0, 1.05);
    arrowShape.lineTo(0.68, -0.25);
    arrowShape.lineTo(0.28, -0.25);
    arrowShape.lineTo(0.28, -0.85);
    arrowShape.lineTo(-0.28, -0.85);
    arrowShape.lineTo(-0.28, -0.25);
    arrowShape.lineTo(-0.68, -0.25);
    arrowShape.closePath();

    const arrowGeo = new THREE.ExtrudeGeometry(arrowShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.05,
      bevelThickness: 0.05,
    });
    arrowGeo.rotateX(Math.PI / 2);
    arrowGeo.center();
    const arrowMesh = new THREE.Mesh(arrowGeo, this.guideArrowMat);
    this.guideArrowGroup.add(arrowMesh);
    this.guideArrowGroup.visible = false;
    this.trackPropsGroup.add(this.guideArrowGroup);

    // 2. Build 3D F1-Style Grand Prix Starting Grid Gantry at x=0, z=24
    this.gantryGroup = this.buildStartingGantry();
    this.gantryGroup.visible = false;
    this.trackPropsGroup.add(this.gantryGroup);

    // 3. Build 6 Dynamic Asphalt Racing-Line Chevrons that guide player toward next checkpoint
    const chevShape = new THREE.Shape();
    chevShape.moveTo(0, 0.9);
    chevShape.lineTo(1.25, -0.45);
    chevShape.lineTo(0.75, -0.45);
    chevShape.lineTo(0, 0.32);
    chevShape.lineTo(-0.75, -0.45);
    chevShape.lineTo(-1.25, -0.45);
    chevShape.closePath();
    const chevGeo = new THREE.ShapeGeometry(chevShape);
    chevGeo.rotateX(-Math.PI / 2);

    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xfbbf24 : 0x38bdf8,
        transparent: true,
        opacity: 0.62 - i * 0.06,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(chevGeo, mat);
      mesh.visible = false;
      this.racingLineChevrons.push(mesh);
      this.trackPropsGroup.add(mesh);
    }

    // 4. Build 3D Glowing Turbo Boost Pads along the Ring Road circuit
    this.buildTurboPads();
  }

  private buildStartingGantry(): THREE.Group {
    const group = new THREE.Group();
    group.position.set(0, 0, 24);

    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.8,
      roughness: 0.25,
    });
    const crimsonAccentMat = new THREE.MeshStandardMaterial({
      color: 0xdc143c,
      metalness: 0.5,
      roughness: 0.3,
    });

    // Left & Right steel gantry trusses
    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 8.6, 0.95), pillarMat);
      pillar.position.set(side * 9.8, 4.3, 0);
      group.add(pillar);

      const base = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.9, 1.7), crimsonAccentMat);
      base.position.set(side * 9.8, 0.45, 0);
      group.add(base);
    }

    // Overhead bridge beam & banner board
    const beam = new THREE.Mesh(new THREE.BoxGeometry(20.8, 2.2, 1.15), pillarMat);
    beam.position.set(0, 7.8, 0);
    group.add(beam);

    this.gantryBannerTex = createGantryBannerTexture();
    const bannerMat = new THREE.MeshBasicMaterial({
      map: this.gantryBannerTex,
    });
    const bannerFront = new THREE.Mesh(new THREE.PlaneGeometry(19.2, 2.0), bannerMat);
    bannerFront.position.set(0, 7.8, -0.6);
    bannerFront.rotation.y = Math.PI;
    group.add(bannerFront);

    const bannerBack = new THREE.Mesh(new THREE.PlaneGeometry(19.2, 2.0), bannerMat);
    bannerBack.position.set(0, 7.8, 0.6);
    group.add(bannerBack);

    // 5 F1-Style Starting Countdown Light Pods hanging beneath the bridge
    const podHousingMat = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      metalness: 0.7,
      roughness: 0.35,
    });
    this.gantryLights = [];
    for (let i = 0; i < 5; i++) {
      const xPos = (i - 2) * 2.0;
      const housing = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.25, 0.65), podHousingMat);
      housing.position.set(xPos, 6.0, -0.2);
      group.add(housing);

      const bulbMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: 0x000000,
        emissiveIntensity: 0,
        roughness: 0.2,
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 14), bulbMat);
      bulb.position.set(xPos, 6.0, -0.52);
      group.add(bulb);
      this.gantryLights.push(bulbMat);
    }

    // Checkered Start/Finish Line painted flush on asphalt
    const lineCanvas = document.createElement('canvas');
    lineCanvas.width = 512;
    lineCanvas.height = 64;
    const lCtx = lineCanvas.getContext('2d');
    if (lCtx) {
      for (let x = 0; x < 16; x++) {
        for (let y = 0; y < 2; y++) {
          lCtx.fillStyle = (x + y) % 2 === 0 ? '#ffffff' : '#0f172a';
          lCtx.fillRect(x * 32, y * 32, 32, 32);
        }
      }
    }
    const lineTex = new THREE.CanvasTexture(lineCanvas);
    lineTex.colorSpace = THREE.SRGBColorSpace;
    const startLine = new THREE.Mesh(
      new THREE.PlaneGeometry(18.5, 2.4),
      new THREE.MeshBasicMaterial({
        map: lineTex,
        transparent: true,
        opacity: 0.92,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );
    startLine.rotation.x = -Math.PI / 2;
    startLine.position.set(0, 0.04, -5.5);
    group.add(startLine);

    return group;
  }

  private buildTurboPads(): void {
    this.turboPadTex = createTurboPadTexture();
    const padGeo = new THREE.PlaneGeometry(4.4, 9.2);
    padGeo.rotateX(-Math.PI / 2);

    const railGeo = new THREE.BoxGeometry(0.24, 0.14, 9.2);
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });

    for (const cfg of TURBO_PADS_CONFIG) {
      const padGroup = new THREE.Group();
      padGroup.position.set(cfg.x, 0.05, cfg.z);
      padGroup.rotation.y = cfg.heading;

      const padMat = new THREE.MeshBasicMaterial({
        map: this.turboPadTex,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });
      const surface = new THREE.Mesh(padGeo, padMat);
      padGroup.add(surface);

      const leftRail = new THREE.Mesh(railGeo, railMat);
      leftRail.position.set(-2.25, 0.06, 0);
      padGroup.add(leftRail);

      const rightRail = new THREE.Mesh(railGeo, railMat);
      rightRail.position.set(2.25, 0.06, 0);
      padGroup.add(rightRail);

      this.trackPropsGroup.add(padGroup);
      this.turboPads.push({
        x: cfg.x,
        z: cfg.z,
        heading: cfg.heading,
        mesh: padGroup,
        cooldown: 0,
      });
    }
  }

  private spawnVictoryConfetti(originX: number, originZ: number): void {
    this.clearConfetti();
    const colors = [0xfbbf24, 0xef4444, 0x38bdf8, 0x10b981, 0xf472b6, 0xffffff];
    const geo = new THREE.PlaneGeometry(0.35, 0.55);

    for (let i = 0; i < 72; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors[i % colors.length],
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(
        originX + (Math.random() - 0.5) * 14,
        1.5 + Math.random() * 4,
        originZ + (Math.random() - 0.5) * 14
      );
      this.trackPropsGroup.add(mesh);
      this.confettiPieces.push({
        mesh,
        vx: (Math.random() - 0.5) * 10,
        vy: 8 + Math.random() * 10,
        vz: (Math.random() - 0.5) * 10,
        rx: (Math.random() - 0.5) * 9,
        ry: (Math.random() - 0.5) * 9,
      });
    }
    this.confettiTimer = 5.5;
  }

  private clearConfetti(): void {
    for (const piece of this.confettiPieces) {
      this.trackPropsGroup.remove(piece.mesh);
      piece.mesh.geometry.dispose();
      (piece.mesh.material as THREE.Material).dispose();
    }
    this.confettiPieces = [];
    this.confettiTimer = 0;
  }

  public isActive(): boolean {
    return this.active;
  }

  public getState(): VsRaceState | null {
    return this.currentState;
  }

  public getLastFrameEffects(): VsFrameEffects {
    return this.lastFrameEffects;
  }

  public getActivePlayerCheckpointIdx(): number {
    return this.playerCpIdx;
  }

  /**
   * Updates Turbo Boost Pads even during free roam so players can hit glowing boosts anytime.
   */
  public updateFreeRoamPads(
    delta: number,
    playerPos: { x: number; z: number; speed: number },
    onTurboPadHit?: (padName: string) => void
  ): boolean {
    let hitPad = false;
    const pulse = 0.78 + 0.22 * Math.sin(performance.now() * 0.008);

    for (let i = 0; i < this.turboPads.length; i++) {
      const pad = this.turboPads[i];
      if (pad.cooldown > 0) pad.cooldown = Math.max(0, pad.cooldown - delta);
      const surface = pad.mesh.children[0] as THREE.Mesh | undefined;
      if (surface && surface.material instanceof THREE.MeshBasicMaterial) {
        surface.material.opacity = pad.cooldown > 0 ? 0.35 : pulse;
      }

      if (pad.cooldown <= 0 && playerPos.speed > 5) {
        const dist = Math.hypot(playerPos.x - pad.x, playerPos.z - pad.z);
        if (dist < 4.8) {
          pad.cooldown = 3.5;
          hitPad = true;
          onTurboPadHit?.(TURBO_PADS_CONFIG[i].name);
        }
      }
    }

    // Update active victory confetti if present
    if (this.confettiTimer > 0) {
      this.confettiTimer -= delta;
      for (const c of this.confettiPieces) {
        c.vy -= 12 * delta;
        c.mesh.position.x += c.vx * delta;
        c.mesh.position.y = Math.max(0.15, c.mesh.position.y + c.vy * delta);
        c.mesh.position.z += c.vz * delta;
        c.mesh.rotation.x += c.rx * delta;
        c.mesh.rotation.y += c.ry * delta;
      }
      if (this.confettiTimer <= 0) {
        this.clearConfetti();
      }
    }

    return hitPad;
  }

  /**
   * Starts a new Head-to-Head or Multi-Leader Politician VS Grand Prix race.
   */
  public startVsRace(
    playerCharId: CharacterId,
    rivalCharIds: CharacterId[],
    totalLaps = 2
  ): VsRaceState {
    this.clearRivals();
    this.clearConfetti();

    const sanitizedRivals = rivalCharIds.filter((id) => id !== playerCharId);
    if (sanitizedRivals.length === 0) {
      sanitizedRivals.push(
        playerCharId === 'ys_jagan' ? 'chandrababu_naidu' : 'ys_jagan'
      );
    }

    this.playerCharId = playerCharId;
    this.primaryRivalId = sanitizedRivals[0];
    this.totalLaps = Math.max(1, Math.min(5, totalLaps));
    this.active = true;
    this.countdownTimer = 3.2;
    this.lastCountdownInt = 4;
    this.elapsedSec = 0;
    this.finished = false;
    this.winnerId = null;
    this.winnerName = null;

    this.playerLap = 1;
    this.playerCpIdx = 0;
    this.playerFinished = false;
    this.playerFinishTimeSec = null;
    this.playerProgressScore = 0;
    this.playerProgressPct = 0;
    this.lastPlayerPosition = 1;
    this.positionAlertCooldown = 2.5;
    this.lastFrameEffects = {
      isDrafting: false,
      draftingTargetName: null,
      turboPadTriggered: false,
    };

    // Show starting gantry & floating guide arrow
    this.gantryGroup.visible = true;
    this.guideArrowGroup.visible = true;
    this.updateGantryLights(3);

    // Starting grid slots alongside player (player spawns at x = -2.4, z = 12, heading = 0)
    const gridSlots = [
      { x: 2.4, z: 12, laneOffset: 2.2 },
      { x: -5.2, z: 16.5, laneOffset: -2.4 },
      { x: 5.2, z: 16.5, laneOffset: 4.2 },
    ];

    sanitizedRivals.slice(0, 3).forEach((rivalId, idx) => {
      const profile = getCharacterProfile(rivalId);
      const preset = buildRivalColorPreset(profile);
      const parts = buildHighGraphicsPlayerCar(preset, profile);

      // Disable dynamic shadow-casting spotlights & point light on AI cars for smooth 60 FPS
      parts.headlights.forEach((light) => {
        light.castShadow = false;
        light.intensity = 0;
      });
      parts.underglowLight.intensity = 0;

      const { sprite, texture } = createRivalNameplateSprite(profile);
      parts.rootGroup.add(sprite);

      const slot = gridSlots[idx] || { x: 2.4 + idx * 2.5, z: 12 + idx * 4, laneOffset: 2.0 };
      parts.rootGroup.position.set(slot.x, 0.2, slot.z);
      parts.rootGroup.rotation.y = 0;

      this.rivalGroup.add(parts.rootGroup);

      this.rivals.push({
        characterId: rivalId,
        profile,
        parts,
        nameplateSprite: sprite,
        nameplateTexture: texture,
        x: slot.x,
        y: 0.2,
        z: slot.z,
        heading: 0,
        speed: 0,
        laneOffset: slot.laneOffset,
        lap: 1,
        checkpointIdx: 0,
        finished: false,
        finishTimeSec: null,
        progressScore: 0,
        progressPct: 0,
      });
    });

    this.currentState = this.computeRaceState({ x: -2.4, z: 12 });
    return this.currentState;
  }

  private updateGantryLights(countdownInt: number): void {
    // 3 -> 2 red, 2 -> 4 red, 1 -> all 5 red, 0 -> ALL 5 BRIGHT EMERALD GREEN!
    for (let i = 0; i < this.gantryLights.length; i++) {
      const mat = this.gantryLights[i];
      if (countdownInt <= 0) {
        mat.color.setHex(0x22c55e);
        mat.emissive.setHex(0x10b981);
        mat.emissiveIntensity = 3.2;
      } else {
        const litCount = countdownInt === 3 ? 2 : countdownInt === 2 ? 4 : 5;
        if (i < litCount) {
          mat.color.setHex(0xef4444);
          mat.emissive.setHex(0xdc2626);
          mat.emissiveIntensity = 3.0;
        } else {
          mat.color.setHex(0x1e293b);
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity = 0;
        }
      }
    }
  }

  public stopRace(): void {
    this.active = false;
    this.currentState = null;
    this.gantryGroup.visible = false;
    this.guideArrowGroup.visible = false;
    this.racingLineChevrons.forEach((m) => {
      m.visible = false;
    });
    this.lastFrameEffects = {
      isDrafting: false,
      draftingTargetName: null,
      turboPadTriggered: false,
    };
    this.clearRivals();
  }

  public update(
    delta: number,
    playerState: { x: number; z: number; speed: number; heading: number },
    callbacks: VsUpdateCallbacks
  ): VsRaceState | null {
    if (!this.active) return null;

    const totalCps = CIRCUIT_CHECKPOINTS.length;
    const totalGatesInRace = this.totalLaps * totalCps;
    const nowMs = performance.now();

    // Update glowing 3D turbo pads & victory confetti
    const turboPadHit = this.updateFreeRoamPads(delta, playerState, callbacks.onTurboPadHit);

    // Update Floating 3D Guide Arrow + Asphalt Racing Line Chevrons toward player's next gate
    const activeTargetCp = CIRCUIT_CHECKPOINTS[this.playerCpIdx];
    const toGateDx = activeTargetCp.x - playerState.x;
    const toGateDz = activeTargetCp.z - playerState.z;
    const distToGate = Math.hypot(toGateDx, toGateDz);
    const gateHeading = Math.atan2(toGateDx, toGateDz);

    this.guideArrowGroup.visible = !this.playerFinished;
    if (!this.playerFinished) {
      this.guideArrowGroup.position.set(
        playerState.x,
        3.25 + Math.sin(nowMs * 0.007) * 0.16,
        playerState.z
      );
      this.guideArrowGroup.rotation.y = gateHeading;
      if (distToGate < 34) {
        this.guideArrowMat.color.setHex(0x34d399);
        this.guideArrowMat.emissive.setHex(0x10b981);
      } else {
        this.guideArrowMat.color.setHex(0xfbbf24);
        this.guideArrowMat.emissive.setHex(0xf59e0b);
      }

      // Position 6 animated asphalt racing-line chevrons leading ahead of the car toward the next gate
      const dirX = toGateDx / Math.max(1, distToGate);
      const dirZ = toGateDz / Math.max(1, distToGate);
      const scrollOffset = ((nowMs * 0.018) % 9);
      for (let i = 0; i < this.racingLineChevrons.length; i++) {
        const chev = this.racingLineChevrons[i];
        const stepDist = 9 + i * 9 + scrollOffset;
        if (stepDist < distToGate - 6) {
          chev.visible = true;
          chev.position.set(
            playerState.x + dirX * stepDist,
            0.07,
            playerState.z + dirZ * stepDist
          );
          chev.rotation.y = gateHeading;
        } else {
          chev.visible = false;
        }
      }
    } else {
      this.racingLineChevrons.forEach((m) => {
        m.visible = false;
      });
    }

    // 1. Handle 3-2-1-GO! Starting Grid Countdown
    if (this.countdownTimer > 0) {
      this.countdownTimer = Math.max(0, this.countdownTimer - delta);
      const currentInt = Math.ceil(this.countdownTimer);
      if (currentInt !== this.lastCountdownInt) {
        this.lastCountdownInt = currentInt;
        this.updateGantryLights(currentInt);
        callbacks.onCountdownTick?.(currentInt);
      }

      // Rev rival engines & pulse exhaust flames on the starting grid
      const revPulse = 0.65 + 0.4 * Math.sin(nowMs * 0.022);
      for (const rival of this.rivals) {
        rival.parts.exhaustFlames.forEach((flame) => {
          flame.visible = true;
          flame.scale.set(0.75, 0.75, revPulse);
        });
      }

      this.lastFrameEffects = {
        isDrafting: false,
        draftingTargetName: null,
        turboPadTriggered: false,
      };
      this.currentState = this.computeRaceState(playerState, distToGate);
      return this.currentState;
    }

    // 2. Advance race clock while race is live
    if (!this.finished) {
      this.elapsedSec += delta;
    }
    if (this.positionAlertCooldown > 0) {
      this.positionAlertCooldown = Math.max(0, this.positionAlertCooldown - delta);
    }

    // 3. Check Player Checkpoint Progression
    if (!this.playerFinished) {
      if (distToGate <= activeTargetCp.radius + 5.5) {
        const nextCpIdx = (this.playerCpIdx + 1) % totalCps;
        if (nextCpIdx === 0) {
          if (this.playerLap >= this.totalLaps) {
            this.playerFinished = true;
            this.playerFinishTimeSec = this.elapsedSec;
            this.playerProgressPct = 100;
            this.spawnVictoryConfetti(playerState.x, playerState.z);
            if (!this.winnerId) {
              this.winnerId = this.playerCharId;
              this.winnerName = getCharacterProfile(this.playerCharId).name;
            }
          } else {
            this.playerLap += 1;
            this.playerCpIdx = 0;
            callbacks.onCheckpointPass?.(this.playerCpIdx, this.playerLap, this.totalLaps);
          }
        } else {
          this.playerCpIdx = nextCpIdx;
          callbacks.onCheckpointPass?.(this.playerCpIdx, this.playerLap, this.totalLaps);
        }
      }

      const currCp = CIRCUIT_CHECKPOINTS[this.playerCpIdx];
      const remDist = Math.hypot(playerState.x - currCp.x, playerState.z - currCp.z);
      const completedGates = (this.playerLap - 1) * totalCps + this.playerCpIdx;
      const fracGate = Math.max(0, Math.min(0.95, 1 - remDist / 160));
      this.playerProgressPct = this.playerFinished
        ? 100
        : Math.min(99.5, Math.max(0, ((completedGates + fracGate) / totalGatesInRace) * 100));

      this.playerProgressScore =
        (this.playerFinished ? this.totalLaps * totalCps * 1000 + 5000 : 0) +
        (this.playerLap - 1) * totalCps * 1000 +
        this.playerCpIdx * 1000 -
        remDist;
    }

    // 4. Update Each 3D AI Rival Politician Supercar & Check Aerodynamic Slipstream Drafting
    let isDrafting = false;
    let draftingTargetName: string | null = null;
    const pFwdX = Math.sin(playerState.heading);
    const pFwdZ = Math.cos(playerState.heading);

    for (let i = 0; i < this.rivals.length; i++) {
      const rival = this.rivals[i];

      if (rival.finished) {
        rival.speed = Math.max(0, rival.speed - 25 * delta);
        rival.x += Math.sin(rival.heading) * rival.speed * delta;
        rival.z += Math.cos(rival.heading) * rival.speed * delta;
        rival.parts.rootGroup.position.set(rival.x, rival.y, rival.z);
        rival.parts.exhaustFlames.forEach((f) => {
          f.visible = false;
        });
        continue;
      }

      const targetCp = CIRCUIT_CHECKPOINTS[rival.checkpointIdx];
      const nextCp = CIRCUIT_CHECKPOINTS[(rival.checkpointIdx + 1) % totalCps];

      const rawDx = targetCp.x - rival.x;
      const rawDz = targetCp.z - rival.z;
      const rawDist = Math.hypot(rawDx, rawDz);

      if (rawDist <= targetCp.radius + 2.5) {
        const nextIdx = (rival.checkpointIdx + 1) % totalCps;
        if (nextIdx === 0) {
          if (rival.lap >= this.totalLaps) {
            rival.finished = true;
            rival.finishTimeSec = this.elapsedSec;
            rival.progressPct = 100;
            rival.progressScore =
              this.totalLaps * totalCps * 1000 + 5000 - i * 10;
            if (!this.winnerId) {
              this.winnerId = rival.characterId;
              this.winnerName = rival.profile.name;
            }
            continue;
          } else {
            rival.lap += 1;
            rival.checkpointIdx = 0;
          }
        } else {
          rival.checkpointIdx = nextIdx;
        }
      }

      const activeTarget = CIRCUIT_CHECKPOINTS[rival.checkpointIdx];
      const dirX = activeTarget.x - rival.x;
      const dirZ = activeTarget.z - rival.z;
      const distToTarget = Math.max(1, Math.hypot(dirX, dirZ));
      const perpX = -dirZ / distToTarget;
      const perpZ = dirX / distToTarget;

      const aimX = activeTarget.x + perpX * rival.laneOffset * 0.65;
      const aimZ = activeTarget.z + perpZ * rival.laneOffset * 0.65;

      const desiredHeading = Math.atan2(aimX - rival.x, aimZ - rival.z);
      const headingDiff = normalizeAngleDiff(desiredHeading, rival.heading);

      const turnRate = Math.min(1, delta * 5.4);
      rival.heading += headingDiff * turnRate;

      const upcomingHeading = Math.atan2(
        nextCp.x - activeTarget.x,
        nextCp.z - activeTarget.z
      );
      const upcomingTurnSeverity = Math.abs(
        normalizeAngleDiff(upcomingHeading, desiredHeading)
      );

      // Balanced, strictly neutral base speed (no bias between any politician)
      let targetSpeed = 48.5; // ~175 km/h on main avenues
      if (Math.abs(headingDiff) > 0.35 || (distToTarget < 42 && upcomingTurnSeverity > 0.7)) {
        targetSpeed = 32.0; // ~115 km/h through corners
      }

      const rCompletedGates = (rival.lap - 1) * totalCps + rival.checkpointIdx;
      const rFracGate = Math.max(0, Math.min(0.95, 1 - distToTarget / 160));
      rival.progressPct = Math.min(
        99.5,
        Math.max(0, ((rCompletedGates + rFracGate) / totalGatesInRace) * 100)
      );
      rival.progressScore =
        (rival.lap - 1) * totalCps * 1000 +
        rival.checkpointIdx * 1000 -
        distToTarget;

      // Fair competitive rubber-banding so head-to-head duels stay thrilling down to the final turn
      const progressDelta = this.playerProgressScore - rival.progressScore;
      const rubberBandBoost = Math.max(-5.5, Math.min(7.0, progressDelta * 0.023));
      targetSpeed += rubberBandBoost;

      if (rival.speed < targetSpeed) {
        rival.speed = Math.min(targetSpeed, rival.speed + 27 * delta);
      } else {
        rival.speed = Math.max(targetSpeed, rival.speed - 34 * delta);
      }

      rival.x += Math.sin(rival.heading) * rival.speed * delta;
      rival.z += Math.cos(rival.heading) * rival.speed * delta;

      // Check if Player is in this Rival's Aerodynamic Slipstream Cone (5m to 28m directly behind)
      const relX = rival.x - playerState.x;
      const relZ = rival.z - playerState.z;
      const distPlayer = Math.hypot(relX, relZ);

      if (playerState.speed > 20 && distPlayer > 5.0 && distPlayer < 28.0) {
        const forwardDot = (relX * pFwdX + relZ * pFwdZ) / distPlayer;
        if (forwardDot > 0.91) {
          isDrafting = true;
          draftingTargetName = rival.profile.shortName;
        }
      }

      // Gentle side-by-side bump avoidance with player car
      if (distPlayer < 2.7 && distPlayer > 0.01) {
        const push = (2.7 - distPlayer) * 0.5;
        rival.x += (relX / distPlayer) * push;
        rival.z += (relZ / distPlayer) * push;
      }

      // Update 3D transform & visual animations
      rival.parts.rootGroup.position.set(rival.x, rival.y, rival.z);
      rival.parts.rootGroup.rotation.y = rival.heading;

      const wheelSpin = rival.speed * delta * 2.6;
      rival.parts.wheels.forEach((w) => {
        const spinner = w.children[0] || w;
        spinner.rotation.x -= wheelSpin;
      });

      const steerVisual = Math.max(-0.42, Math.min(0.42, headingDiff * 0.85));
      rival.parts.frontLeftWheel.rotation.y = steerVisual;
      rival.parts.frontRightWheel.rotation.y = steerVisual;

      const targetRoll = Math.max(-0.075, Math.min(0.075, -headingDiff * (rival.speed / 48) * 0.1));
      rival.parts.chassisRoll += (targetRoll - rival.parts.chassisRoll) * Math.min(1, delta * 10);
      rival.parts.chassisGroup.rotation.z = rival.parts.chassisRoll;

      const isBraking = rival.speed > targetSpeed + 2.5;
      const isBoosting = rival.speed > 45 && Math.abs(headingDiff) < 0.15;
      rival.parts.taillightMaterial.color.setHex(isBraking ? 0xff2a4b : 0x990018);
      rival.parts.updateAeroSpoiler(rival.speed * 3.6, isBraking, isBoosting, delta);

      rival.parts.exhaustFlames.forEach((flame) => {
        flame.visible = isBoosting;
        if (isBoosting) {
          const pulse = 0.85 + Math.random() * 0.6;
          flame.scale.set(1, 1, pulse);
        }
      });
    }

    this.lastFrameEffects = {
      isDrafting,
      draftingTargetName,
      turboPadTriggered: turboPadHit,
    };

    // 5. Compute live standings & detect Overtake / Position Swap Callouts
    const nextState = this.computeRaceState(playerState, distToGate, isDrafting, draftingTargetName);

    if (
      !this.playerFinished &&
      this.elapsedSec > 2.2 &&
      this.positionAlertCooldown <= 0 &&
      nextState.playerPosition !== this.lastPlayerPosition
    ) {
      const rivalInvolved =
        nextState.standings.find((s) => !s.isPlayer)?.shortName || 'Rival';
      callbacks.onPositionChange?.(
        nextState.playerPosition,
        this.lastPlayerPosition,
        rivalInvolved
      );
      this.positionAlertCooldown = 2.8;
    }
    this.lastPlayerPosition = nextState.playerPosition;

    // 6. Check if Player finished to conclude race
    if (!this.finished && this.playerFinished) {
      this.finished = true;
      this.currentState = this.computeRaceState(playerState, 0, false, null);
      callbacks.onRaceFinish?.(this.currentState);
      return this.currentState;
    }

    this.currentState = nextState;
    return this.currentState;
  }

  private computeRaceState(
    playerPos: { x: number; z: number },
    nextGateDistMeters = 0,
    isDrafting = false,
    draftingTargetName: string | null = null
  ): VsRaceState {
    const playerProfile = getCharacterProfile(this.playerCharId);

    const standings: VsRacerStanding[] = [
      {
        characterId: this.playerCharId,
        name: playerProfile.name,
        shortName: playerProfile.shortName,
        accentColor: playerProfile.accentColor,
        isPlayer: true,
        position: 1,
        lap: this.playerLap,
        totalLaps: this.totalLaps,
        checkpointIdx: this.playerCpIdx,
        progressScore: this.playerProgressScore,
        progressPct: this.playerProgressPct,
        gapMeters: 0,
        finished: this.playerFinished,
        finishTimeSec: this.playerFinishTimeSec,
        x: playerPos.x,
        z: playerPos.z,
      },
      ...this.rivals.map((r) => ({
        characterId: r.characterId,
        name: r.profile.name,
        shortName: r.profile.shortName,
        accentColor: r.profile.accentColor,
        isPlayer: false,
        position: 2,
        lap: r.lap,
        totalLaps: this.totalLaps,
        checkpointIdx: r.checkpointIdx,
        progressScore: r.progressScore,
        progressPct: r.progressPct,
        gapMeters: 0,
        finished: r.finished,
        finishTimeSec: r.finishTimeSec,
        x: r.x,
        z: r.z,
      })),
    ];

    standings.sort((a, b) => {
      if (a.finished && b.finished) {
        return (a.finishTimeSec ?? 9999) - (b.finishTimeSec ?? 9999);
      }
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.progressScore - a.progressScore;
    });

    const leaderScore = standings[0]?.progressScore ?? 0;
    const secondScore = standings[1]?.progressScore ?? leaderScore;

    standings.forEach((entry, idx) => {
      entry.position = idx + 1;
      if (idx === 0) {
        entry.gapMeters = Math.round(Math.max(0, (leaderScore - secondScore) * 0.22));
      } else {
        entry.gapMeters = -Math.round(Math.max(1, (leaderScore - entry.progressScore) * 0.22));
      }
    });

    const playerStanding = standings.find((s) => s.isPlayer) || standings[0];

    return {
      active: this.active,
      countdown: Math.ceil(this.countdownTimer),
      totalLaps: this.totalLaps,
      elapsedSec: this.elapsedSec,
      finished: this.finished,
      winnerId: this.winnerId,
      winnerName: this.winnerName,
      playerPosition: playerStanding.position,
      totalRacers: standings.length,
      primaryRivalId: this.primaryRivalId,
      isDrafting,
      draftingTargetName,
      nextGateDistMeters: Math.round(nextGateDistMeters),
      standings,
    };
  }

  private clearRivals(): void {
    for (const rival of this.rivals) {
      this.rivalGroup.remove(rival.parts.rootGroup);
      rival.nameplateTexture.dispose();
      (rival.nameplateSprite.material as THREE.SpriteMaterial).dispose();
      rival.parts.rootGroup.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry?.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach((m) => m.dispose());
          } else {
            child.material?.dispose();
          }
        }
      });
    }
    this.rivals = [];
  }

  public dispose(): void {
    this.stopRace();
    this.clearConfetti();
    this.gantryBannerTex?.dispose();
    this.turboPadTex?.dispose();
    this.scene.remove(this.rivalGroup);
    this.scene.remove(this.trackPropsGroup);
  }
}
