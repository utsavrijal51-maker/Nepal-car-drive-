/**
 * High-Performance Weapon & Combat System for GTA-Style Open-World Gameplay.
 * Supports:
 * - Weapon switching (Fists, 9mm Pistol, Micro SMG / Drive-By, Tactical Shotgun)
 * - Both on-foot and in-vehicle drive-by shooting kinematics
 * - 3D Raycasting with muzzle flashes, visual bullet tracers, hit markers & impact sounds
 * - Mobile-optimized object pooling for bullet tracer lines
 */

import * as THREE from 'three';
import { soundEngine } from '../audioEngine';

export type WeaponId = 'fists' | 'pistol' | 'smg' | 'shotgun';

export interface WeaponDef {
  id: WeaponId;
  name: string;
  category: 'melee' | 'handgun' | 'automatic' | 'shotgun';
  damage: number;
  fireRate: number; // Seconds between attacks
  range: number;
  magSize: number;
  maxReserve: number;
  reloadTime: number;
  pellets: number;
  spread: number;
  isAutomatic: boolean;
  canDriveBy: boolean;
  hudIcon: string;
}

export const WEAPON_REGISTRY: Record<WeaponId, WeaponDef> = {
  fists: {
    id: 'fists',
    name: 'Brawler Fists',
    category: 'melee',
    damage: 35,
    fireRate: 0.38,
    range: 3.2,
    magSize: Infinity,
    maxReserve: Infinity,
    reloadTime: 0,
    pellets: 1,
    spread: 0.05,
    isAutomatic: false,
    canDriveBy: false,
    hudIcon: '👊',
  },
  pistol: {
    id: 'pistol',
    name: 'Apex 9mm Tactical',
    category: 'handgun',
    damage: 48,
    fireRate: 0.24,
    range: 75,
    magSize: 15,
    maxReserve: 90,
    reloadTime: 1.4,
    pellets: 1,
    spread: 0.02,
    isAutomatic: false,
    canDriveBy: true,
    hudIcon: '🔫',
  },
  smg: {
    id: 'smg',
    name: 'Micro Uzi Drive-By',
    category: 'automatic',
    damage: 32,
    fireRate: 0.09, // 11 rounds/sec
    range: 85,
    magSize: 32,
    maxReserve: 192,
    reloadTime: 1.6,
    pellets: 1,
    spread: 0.045,
    isAutomatic: true,
    canDriveBy: true,
    hudIcon: '⚡',
  },
  shotgun: {
    id: 'shotgun',
    name: 'Street Sweeper 12G',
    category: 'shotgun',
    damage: 22, // x8 pellets = 176 max close-up damage
    fireRate: 0.75,
    range: 38,
    magSize: 8,
    maxReserve: 48,
    reloadTime: 2.2,
    pellets: 8,
    spread: 0.09,
    isAutomatic: false,
    canDriveBy: false,
    hudIcon: '💥',
  },
};

export interface WeaponInventorySlot {
  id: WeaponId;
  ammoInMag: number;
  reserveAmmo: number;
}

export interface BulletHitResult {
  hit: boolean;
  point: THREE.Vector3;
  normal?: THREE.Vector3;
  damage: number;
  targetId?: string;
  targetType?: 'enemy' | 'traffic' | 'building' | 'ground';
  isKill?: boolean;
}

interface BulletTracer {
  start: THREE.Vector3;
  end: THREE.Vector3;
  progress: number;
  life: number;
  mesh: THREE.Line;
}

export class CombatSystem {
  private scene: THREE.Scene;
  private inventory: WeaponInventorySlot[];
  private activeSlotIndex: number = 1; // Default to 9mm pistol
  private fireTimer: number = 0;
  private isReloading: boolean = false;
  private reloadTimer: number = 0;

  // Aiming & Drive-By state
  private isAiming: boolean = false;
  private isFiringHeld: boolean = false;
  private hitMarkerActive: boolean = false;
  private hitMarkerTimer: number = 0;
  private lastHitHeadshot: boolean = false;

  // 3D Visual Effects: Bullet Tracers & Muzzle Flash Light
  private tracerPool: BulletTracer[] = [];
  private muzzleFlashLight: THREE.PointLight;
  private muzzleFlashTimer: number = 0;
  private raycaster: THREE.Raycaster;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.raycaster = new THREE.Raycaster();

    this.inventory = [
      { id: 'fists', ammoInMag: Infinity, reserveAmmo: Infinity },
      { id: 'pistol', ammoInMag: 15, reserveAmmo: 90 },
      { id: 'smg', ammoInMag: 32, reserveAmmo: 160 },
      { id: 'shotgun', ammoInMag: 8, reserveAmmo: 32 },
    ];

    // Dynamic Muzzle Flash PointLight
    this.muzzleFlashLight = new THREE.PointLight(0xffaa33, 0, 8);
    this.scene.add(this.muzzleFlashLight);

    // Pre-allocate Tracer Lines in pool for mobile 60 FPS
    for (let i = 0; i < 20; i++) {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 0, -2),
      ]);
      const mat = new THREE.LineBasicMaterial({
        color: 0xffe066,
        transparent: true,
        opacity: 0.85,
        linewidth: 2,
      });
      const line = new THREE.Line(geo, mat);
      line.visible = false;
      this.scene.add(line);
      this.tracerPool.push({
        start: new THREE.Vector3(),
        end: new THREE.Vector3(),
        progress: 0,
        life: 0,
        mesh: line,
      });
    }
  }

  public getActiveWeapon(): WeaponDef {
    const slot = this.inventory[this.activeSlotIndex] || this.inventory[0];
    return WEAPON_REGISTRY[slot.id];
  }

  public getActiveSlot(): WeaponInventorySlot {
    return this.inventory[this.activeSlotIndex] || this.inventory[0];
  }

  public getInventory(): WeaponInventorySlot[] {
    return this.inventory;
  }

  public getIsAiming(): boolean {
    return this.isAiming;
  }

  public setIsAiming(aiming: boolean) {
    this.isAiming = aiming;
  }

  public getHitMarkerActive(): boolean {
    return this.hitMarkerActive;
  }

  public isHeadshot(): boolean {
    return this.lastHitHeadshot;
  }

  /**
   * Quick cycle to next weapon slot (or specific slot index)
   */
  public cycleWeapon(direction: 1 | -1 = 1) {
    if (this.isReloading) return;
    this.activeSlotIndex = (this.activeSlotIndex + direction + this.inventory.length) % this.inventory.length;
    soundEngine.playWeaponSwitch();
  }

  public selectWeapon(id: WeaponId) {
    const idx = this.inventory.findIndex((w) => w.id === id);
    if (idx !== -1 && idx !== this.activeSlotIndex) {
      this.activeSlotIndex = idx;
      soundEngine.playWeaponSwitch();
    }
  }

  /**
   * Reload weapon magazine from reserve pool
   */
  public startReload() {
    const slot = this.getActiveSlot();
    const def = this.getActiveWeapon();
    if (def.category === 'melee') return;
    if (slot.ammoInMag >= def.magSize) return;
    if (slot.reserveAmmo <= 0) return;
    if (this.isReloading) return;

    this.isReloading = true;
    this.reloadTimer = def.reloadTime;
    soundEngine.playReloadSound();
  }

  /**
   * Trigger attack / shoot action
   */
  public fire(
    origin: THREE.Vector3,
    direction: THREE.Vector3,
    targets: THREE.Object3D[],
    isInsideCar: boolean
  ): BulletHitResult[] {
    const slot = this.getActiveSlot();
    const def = this.getActiveWeapon();

    // Check if weapon can shoot from inside a vehicle
    if (isInsideCar && !def.canDriveBy && def.category !== 'melee') {
      return [];
    }

    if (this.fireTimer > 0) return [];

    // Check Ammo
    if (def.category !== 'melee') {
      if (slot.ammoInMag <= 0) {
        this.startReload();
        return [];
      }
      slot.ammoInMag--;
    }

    this.fireTimer = def.fireRate;

    // Trigger Audio & Muzzle Flash Light
    if (def.category === 'melee') {
      soundEngine.playPunchWhoosh();
    } else {
      soundEngine.playGunshot(def.id === 'shotgun' ? 'shotgun' : def.id === 'smg' ? 'smg' : 'pistol');
      this.spawnMuzzleFlash(origin);
    }

    const hitResults: BulletHitResult[] = [];

    // Fire pellets (1 for pistol/smg, 8 for shotgun)
    for (let p = 0; p < def.pellets; p++) {
      const spreadDir = direction.clone();
      if (def.spread > 0) {
        spreadDir.x += (Math.random() - 0.5) * def.spread;
        spreadDir.y += (Math.random() - 0.5) * def.spread;
        spreadDir.z += (Math.random() - 0.5) * def.spread;
        spreadDir.normalize();
      }

      this.raycaster.set(origin, spreadDir);
      this.raycaster.far = def.range;

      const intersects = this.raycaster.intersectObjects(targets, true);

      if (intersects.length > 0) {
        const hit = intersects[0];
        const hitPoint = hit.point;

        // Trace visual bullet trajectory line
        if (def.category !== 'melee') {
          this.spawnTracer(origin, hitPoint);
        }

        // Determine target entity
        let targetType: 'enemy' | 'traffic' | 'building' | 'ground' = 'ground';
        let targetId: string | undefined = undefined;

        let currObj: THREE.Object3D | null = hit.object;
        while (currObj) {
          if (currObj.userData?.enemyId) {
            targetType = 'enemy';
            targetId = currObj.userData.enemyId;
            break;
          }
          if (currObj.userData?.isTrafficCar) {
            targetType = 'traffic';
            targetId = currObj.userData.trafficId;
            break;
          }
          if (currObj.userData?.isBuilding) {
            targetType = 'building';
            break;
          }
          currObj = currObj.parent;
        }

        // Trigger Impact Audio & Hit Marker
        const isFlesh = targetType === 'enemy';
        soundEngine.playBulletImpact(isFlesh);

        if (isFlesh || targetType === 'traffic') {
          this.triggerHitMarker(false);
        }

        hitResults.push({
          hit: true,
          point: hitPoint,
          normal: hit.face?.normal,
          damage: def.damage,
          targetId,
          targetType,
        });
      } else {
        // Missed shot: trace bullet off into distance
        if (def.category !== 'melee') {
          const farPoint = origin.clone().add(spreadDir.clone().multiplyScalar(def.range));
          this.spawnTracer(origin, farPoint);
        }
      }
    }

    return hitResults;
  }

  private triggerHitMarker(headshot: boolean) {
    this.hitMarkerActive = true;
    this.lastHitHeadshot = headshot;
    this.hitMarkerTimer = 0.16; // 160ms flash
  }

  private spawnMuzzleFlash(pos: THREE.Vector3) {
    this.muzzleFlashLight.position.copy(pos);
    this.muzzleFlashLight.intensity = 4.5;
    this.muzzleFlashTimer = 0.05; // 50ms pulse
  }

  private spawnTracer(start: THREE.Vector3, end: THREE.Vector3) {
    // Find available tracer in pool
    const tracer = this.tracerPool.find((t) => t.life <= 0);
    if (!tracer) return;

    tracer.start.copy(start);
    tracer.end.copy(end);
    tracer.progress = 0;
    tracer.life = 0.12; // 120ms lifetime
    tracer.mesh.visible = true;

    const positions = tracer.mesh.geometry.attributes.position as THREE.BufferAttribute;
    positions.setXYZ(0, start.x, start.y, start.z);
    positions.setXYZ(1, end.x, end.y, end.z);
    positions.needsUpdate = true;
  }

  /**
   * Replenish weapon ammunition from pickup crate or shop
   */
  public addAmmo(weaponId: WeaponId, amount: number) {
    const slot = this.inventory.find((w) => w.id === weaponId);
    const def = WEAPON_REGISTRY[weaponId];
    if (slot && def && def.maxReserve !== Infinity) {
      slot.reserveAmmo = Math.min(slot.reserveAmmo + amount, def.maxReserve);
      soundEngine.playCollectSound();
    }
  }

  /**
   * Update combat timers, tracers, and reload sequences
   */
  public update(delta: number) {
    if (this.fireTimer > 0) {
      this.fireTimer = Math.max(0, this.fireTimer - delta);
    }

    if (this.hitMarkerTimer > 0) {
      this.hitMarkerTimer -= delta;
      if (this.hitMarkerTimer <= 0) {
        this.hitMarkerActive = false;
      }
    }

    // Muzzle flash decay
    if (this.muzzleFlashTimer > 0) {
      this.muzzleFlashTimer -= delta;
      if (this.muzzleFlashTimer <= 0) {
        this.muzzleFlashLight.intensity = 0;
      }
    }

    // Magazine Reload logic
    if (this.isReloading) {
      this.reloadTimer -= delta;
      if (this.reloadTimer <= 0) {
        this.isReloading = false;
        const slot = this.getActiveSlot();
        const def = this.getActiveWeapon();
        const needed = def.magSize - slot.ammoInMag;
        const toLoad = Math.min(needed, slot.reserveAmmo);
        slot.ammoInMag += toLoad;
        slot.reserveAmmo -= toLoad;
      }
    }

    // Update tracers
    for (const tracer of this.tracerPool) {
      if (tracer.life > 0) {
        tracer.life -= delta;
        const mat = tracer.mesh.material as THREE.LineBasicMaterial;
        mat.opacity = Math.max(0, tracer.life / 0.12);
        if (tracer.life <= 0) {
          tracer.mesh.visible = false;
        }
      }
    }
  }
}
