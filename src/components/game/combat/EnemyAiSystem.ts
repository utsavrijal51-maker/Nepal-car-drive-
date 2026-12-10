/**
 * Enemy AI Syndicate & Target Entity System for GTA-Style Open-World.
 * Features:
 * - 3D Character models with overhead billboard health bars and alert indicators
 * - Finite State Machine (IDLE -> PATROL -> ALERT -> PURSUIT -> ATTACK -> DEAD)
 * - Tactical combat AI with weapon firing, audio cues, and player damage
 * - Procedural cash and ammo crate drops upon elimination
 * - Mobile-optimized distance culling and tick throttling
 */

import * as THREE from 'three';
import { soundEngine } from '../audioEngine';

export type EnemyState = 'idle' | 'patrol' | 'alert' | 'pursuit' | 'attack' | 'dead';

export interface EnemyEntity {
  id: string;
  name: string;
  group: THREE.Group;
  bodyMesh: THREE.Mesh;
  headMesh: THREE.Mesh;
  weaponMesh: THREE.Mesh;
  healthBarGroup: THREE.Group;
  healthFillMesh: THREE.Mesh;
  alertTagMesh: THREE.Mesh;
  health: number;
  maxHealth: number;
  state: EnemyState;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  heading: number;
  patrolCenter: THREE.Vector3;
  patrolRadius: number;
  patrolTimer: number;
  currentWaypoint: THREE.Vector3;
  attackTimer: number;
  weaponType: 'pistol' | 'smg';
  isMissionTarget: boolean;
  deathTimer: number;
  cashReward: number;
}

export interface PickupDrop {
  id: string;
  type: 'cash' | 'ammo';
  mesh: THREE.Group;
  position: THREE.Vector3;
  amount: number;
  life: number;
}

export class EnemyAiManager {
  private scene: THREE.Scene;
  private enemies: EnemyEntity[] = [];
  private pickups: PickupDrop[] = [];
  private raycaster: THREE.Raycaster;
  private nextId: number = 1;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.raycaster = new THREE.Raycaster();
  }

  public getEnemies(): EnemyEntity[] {
    return this.enemies;
  }

  public getTargetObjects(): THREE.Object3D[] {
    return this.enemies.filter((e) => e.state !== 'dead').map((e) => e.group);
  }

  public getLiveCount(): number {
    return this.enemies.filter((e) => e.state !== 'dead').length;
  }

  public getLiveMissionTargetCount(): number {
    return this.enemies.filter((e) => e.state !== 'dead' && e.isMissionTarget).length;
  }

  /**
   * Spawn a 3D Enemy Syndicate Operative
   */
  public spawnEnemy(
    x: number,
    z: number,
    options: {
      name?: string;
      isMissionTarget?: boolean;
      weapon?: 'pistol' | 'smg';
      patrolRadius?: number;
      health?: number;
      cash?: number;
    } = {}
  ): EnemyEntity {
    const id = `syndicate_enemy_${this.nextId++}`;
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.userData = { enemyId: id, isEnemy: true };

    // --- 3D CHARACTER GEOMETRY ---
    // Torso / Tactical Vest
    const torsoGeo = new THREE.BoxGeometry(0.7, 0.9, 0.45);
    const torsoMat = new THREE.MeshStandardMaterial({
      color: options.isMissionTarget ? 0x991b1b : 0x1e293b, // Crimson for boss, dark slate for thugs
      roughness: 0.7,
      metalness: 0.2,
    });
    const torso = new THREE.Mesh(torsoGeo, torsoMat);
    torso.position.y = 1.05;
    torso.castShadow = true;
    torso.userData = { enemyId: id };
    group.add(torso);

    // Head with sunglasses
    const headGeo = new THREE.BoxGeometry(0.38, 0.4, 0.38);
    const headMat = new THREE.MeshStandardMaterial({
      color: 0xd97706, // Tan skin tone
      roughness: 0.8,
    });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.y = 1.72;
    head.castShadow = true;
    head.userData = { enemyId: id };
    group.add(head);

    // Sunglasses
    const glassesGeo = new THREE.BoxGeometry(0.32, 0.1, 0.15);
    const glassesMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.2, metalness: 0.9 });
    const glasses = new THREE.Mesh(glassesGeo, glassesMat);
    glasses.position.set(0, 1.74, 0.16);
    group.add(glasses);

    // Legs
    const legGeo = new THREE.BoxGeometry(0.24, 0.85, 0.3);
    const legMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
    const leftLeg = new THREE.Mesh(legGeo, legMat);
    leftLeg.position.set(-0.2, 0.42, 0);
    leftLeg.userData = { enemyId: id };
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, legMat);
    rightLeg.position.set(0.2, 0.42, 0);
    rightLeg.userData = { enemyId: id };
    group.add(rightLeg);

    // Weapon mesh in hand
    const weaponGeo = new THREE.BoxGeometry(0.12, 0.15, 0.55);
    const weaponMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.8, roughness: 0.3 });
    const weaponMesh = new THREE.Mesh(weaponGeo, weaponMat);
    weaponMesh.position.set(0.42, 1.1, 0.25);
    group.add(weaponMesh);

    // --- OVERHEAD 3D BILLBOARD HEALTH BAR ---
    const healthBarGroup = new THREE.Group();
    healthBarGroup.position.set(0, 2.25, 0);

    // Health Background Bar
    const bgGeo = new THREE.PlaneGeometry(0.9, 0.12);
    const bgMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
    const healthBg = new THREE.Mesh(bgGeo, bgMat);
    healthBarGroup.add(healthBg);

    // Health Fill Bar
    const fillGeo = new THREE.PlaneGeometry(0.86, 0.08);
    fillGeo.translate(0.43, 0, 0); // Origin at left edge for scaling
    const fillMat = new THREE.MeshBasicMaterial({
      color: options.isMissionTarget ? 0xef4444 : 0xf59e0b,
      side: THREE.DoubleSide,
    });
    const healthFill = new THREE.Mesh(fillGeo, fillMat);
    healthFill.position.x = -0.43;
    healthFill.position.z = 0.005;
    healthBarGroup.add(healthFill);

    // Alert Indicator Tag (Exclamation mark / skull)
    const alertGeo = new THREE.PlaneGeometry(0.22, 0.22);
    const alertMat = new THREE.MeshBasicMaterial({
      color: 0xff0055,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const alertTag = new THREE.Mesh(alertGeo, alertMat);
    alertTag.position.set(0, 0.25, 0);
    healthBarGroup.add(alertTag);

    group.add(healthBarGroup);
    this.scene.add(group);

    const enemy: EnemyEntity = {
      id,
      name: options.name || (options.isMissionTarget ? 'Syndicate Lieutenant' : 'Syndicate Enforcer'),
      group,
      bodyMesh: torso,
      headMesh: head,
      weaponMesh,
      healthBarGroup,
      healthFillMesh: healthFill,
      alertTagMesh: alertTag,
      health: options.health || 100,
      maxHealth: options.health || 100,
      state: 'idle',
      position: new THREE.Vector3(x, 0, z),
      velocity: new THREE.Vector3(),
      heading: Math.random() * Math.PI * 2,
      patrolCenter: new THREE.Vector3(x, 0, z),
      patrolRadius: options.patrolRadius || 18,
      patrolTimer: 2.0,
      currentWaypoint: new THREE.Vector3(x, 0, z),
      attackTimer: 0.5 + Math.random() * 0.8,
      weaponType: options.weapon || 'pistol',
      isMissionTarget: !!options.isMissionTarget,
      deathTimer: 0,
      cashReward: options.cash || (options.isMissionTarget ? 1500 : 450),
    };

    this.enemies.push(enemy);
    return enemy;
  }

  /**
   * Spawn a full gang squad in an area (e.g. for missions or open-world hotspots)
   */
  public spawnGangSquad(centerX: number, centerZ: number, count: number = 4, isMission: boolean = false) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const dist = 4 + Math.random() * 10;
      const x = centerX + Math.cos(angle) * dist;
      const z = centerZ + Math.sin(angle) * dist;
      this.spawnEnemy(x, z, {
        isMissionTarget: isMission,
        weapon: i === 0 ? 'smg' : 'pistol',
        patrolRadius: 15,
        cash: isMission ? 850 : 400,
      });
    }
  }

  /**
   * Apply weapon bullet damage to a targeted enemy
   */
  public applyDamage(
    enemyId: string,
    damage: number,
    hitPoint?: THREE.Vector3
  ): { isKilled: boolean; cash: number; position: THREE.Vector3 } {
    const enemy = this.enemies.find((e) => e.id === enemyId);
    if (!enemy || enemy.state === 'dead') {
      return { isKilled: false, cash: 0, position: new THREE.Vector3() };
    }

    enemy.health = Math.max(0, enemy.health - damage);
    enemy.state = 'pursuit'; // Instantly alert when hit

    // Update 3D Health bar scale
    const healthPercent = Math.max(0, enemy.health / enemy.maxHealth);
    enemy.healthFillMesh.scale.x = healthPercent;

    if (enemy.health <= 0) {
      enemy.state = 'dead';
      enemy.deathTimer = 4.0; // Stay on ground 4 seconds before fade
      enemy.healthBarGroup.visible = false;

      // Collapse ragdoll animation (tip over)
      enemy.group.rotation.x = Math.PI / 2;
      enemy.group.position.y = 0.25;

      soundEngine.playEnemyDown();

      // Spawn Cash & Ammo Pickups
      this.spawnPickup(enemy.position.x, enemy.position.z, 'cash', enemy.cashReward);
      if (Math.random() > 0.4) {
        this.spawnPickup(enemy.position.x + 0.8, enemy.position.z + 0.8, 'ammo', 30);
      }

      return { isKilled: true, cash: enemy.cashReward, position: enemy.position.clone() };
    } else {
      soundEngine.playEnemyHurt();
      // Brief red flash on torso
      const mat = enemy.bodyMesh.material as THREE.MeshStandardMaterial;
      const origColor = mat.color.getHex();
      mat.color.setHex(0xffffff);
      setTimeout(() => mat.color.setHex(origColor), 80);

      return { isKilled: false, cash: 0, position: enemy.position.clone() };
    }
  }

  private spawnPickup(x: number, z: number, type: 'cash' | 'ammo', amount: number) {
    const group = new THREE.Group();
    group.position.set(x, 0.45, z);

    if (type === 'cash') {
      // Rotating green money stack
      const geo = new THREE.BoxGeometry(0.4, 0.15, 0.25);
      const mat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.6,
      });
      const mesh = new THREE.Mesh(geo, mat);
      group.add(mesh);
    } else {
      // Rotating amber ammo crate
      const geo = new THREE.BoxGeometry(0.35, 0.35, 0.35);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.6,
      });
      const mesh = new THREE.Mesh(geo, mat);
      group.add(mesh);
    }

    this.scene.add(group);
    this.pickups.push({
      id: `pickup_${Date.now()}_${Math.random()}`,
      type,
      mesh: group,
      position: new THREE.Vector3(x, 0.45, z),
      amount,
      life: 25.0, // Lasts 25 seconds
    });
  }

  /**
   * Main Enemy AI update loop:
   * Handles detection, movement, tactical aiming, and attack timers
   */
  public update(
    delta: number,
    playerPos: THREE.Vector3,
    cameraPos: THREE.Vector3,
    isPlayerShooting: boolean,
    onPlayerDamaged: (dmg: number) => void
  ): { cashCollected: number; ammoCollected: number } {
    let cashCollected = 0;
    let ammoCollected = 0;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];

      // Handle Dead Enemies
      if (enemy.state === 'dead') {
        enemy.deathTimer -= delta;
        if (enemy.deathTimer <= 0) {
          this.scene.remove(enemy.group);
          this.enemies.splice(i, 1);
        }
        continue;
      }

      // Distance to player
      const toPlayer = playerPos.clone().sub(enemy.position);
      toPlayer.y = 0;
      const distToPlayer = toPlayer.length();

      // Billboard Health Bars to Camera
      enemy.healthBarGroup.quaternion.copy(
        new THREE.Quaternion().setFromRotationMatrix(
          new THREE.Matrix4().lookAt(enemy.healthBarGroup.position, cameraPos, new THREE.Vector3(0, 1, 0))
        )
      );

      // Mobile Distance Culling: Skip AI tick if enemy is very far (> 110m)
      if (distToPlayer > 110) {
        enemy.group.visible = false;
        continue;
      } else {
        enemy.group.visible = true;
      }

      // State Transitions
      const detectionRadius = isPlayerShooting ? 55 : 32;

      if (distToPlayer <= detectionRadius) {
        if (enemy.state === 'idle' || enemy.state === 'patrol') {
          enemy.state = 'alert';
          (enemy.alertTagMesh.material as THREE.MeshBasicMaterial).opacity = 1.0;
        }
      }

      if (enemy.state === 'alert' && distToPlayer <= 26) {
        enemy.state = 'pursuit';
      }

      // --- STATE LOGIC ---
      if (enemy.state === 'idle' || enemy.state === 'patrol') {
        enemy.patrolTimer -= delta;
        if (enemy.patrolTimer <= 0) {
          enemy.patrolTimer = 3.5 + Math.random() * 4.0;
          const angle = Math.random() * Math.PI * 2;
          const dist = Math.random() * enemy.patrolRadius;
          enemy.currentWaypoint.set(
            enemy.patrolCenter.x + Math.cos(angle) * dist,
            0,
            enemy.patrolCenter.z + Math.sin(angle) * dist
          );
          enemy.state = 'patrol';
        }

        if (enemy.state === 'patrol') {
          const toWp = enemy.currentWaypoint.clone().sub(enemy.position);
          toWp.y = 0;
          if (toWp.length() > 0.8) {
            toWp.normalize();
            enemy.heading = Math.atan2(toWp.x, toWp.z);
            enemy.position.addScaledVector(toWp, 2.2 * delta); // Patrol walk speed
            enemy.group.position.copy(enemy.position);
            enemy.group.rotation.y = enemy.heading;
          } else {
            enemy.state = 'idle';
          }
        }
      } else if (enemy.state === 'pursuit' || enemy.state === 'attack') {
        // Look towards player
        enemy.heading = Math.atan2(toPlayer.x, toPlayer.z);
        enemy.group.rotation.y = enemy.heading;

        // Tactical Movement: maintain distance between 8m and 22m
        if (distToPlayer > 16) {
          const moveDir = toPlayer.clone().normalize();
          enemy.position.addScaledVector(moveDir, 4.2 * delta); // Sprint speed
          enemy.group.position.copy(enemy.position);
          enemy.state = 'pursuit';
        } else if (distToPlayer < 7) {
          // Back up if player gets too close
          const backDir = toPlayer.clone().normalize().negate();
          enemy.position.addScaledVector(backDir, 2.5 * delta);
          enemy.group.position.copy(enemy.position);
        }

        // Tactical Fire Attack
        enemy.attackTimer -= delta;
        if (enemy.attackTimer <= 0 && distToPlayer <= 35) {
          enemy.attackTimer = enemy.weaponType === 'smg' ? 0.28 : 0.95;
          soundEngine.playGunshot(enemy.weaponType);

          // Raycast / line of sight hit chance (based on player distance & movement)
          const hitChance = Math.max(0.25, 0.75 - (distToPlayer / 45));
          if (Math.random() < hitChance) {
            const dmg = enemy.weaponType === 'smg' ? 8 : 16;
            onPlayerDamaged(dmg);
            soundEngine.playBulletImpact(true);
          }
        }
      }
    }

    // --- UPDATE PICKUP DROPS (Cash & Ammo) ---
    for (let p = this.pickups.length - 1; p >= 0; p--) {
      const drop = this.pickups[p];
      drop.life -= delta;

      // Animate rotation & bob
      drop.mesh.rotation.y += 2.5 * delta;
      drop.mesh.position.y = 0.45 + Math.sin(Date.now() * 0.005) * 0.12;

      // Check player proximity collection (within 2.4m)
      const dist = drop.position.distanceTo(playerPos);
      if (dist < 2.4) {
        if (drop.type === 'cash') {
          cashCollected += drop.amount;
          soundEngine.playCashRegisterChime();
        } else {
          ammoCollected += drop.amount;
          soundEngine.playCollectSound();
        }
        this.scene.remove(drop.mesh);
        this.pickups.splice(p, 1);
        continue;
      }

      if (drop.life <= 0) {
        this.scene.remove(drop.mesh);
        this.pickups.splice(p, 1);
      }
    }

    return { cashCollected, ammoCollected };
  }

  public clearAll() {
    for (const enemy of this.enemies) {
      this.scene.remove(enemy.group);
    }
    this.enemies = [];

    for (const pickup of this.pickups) {
      this.scene.remove(pickup.mesh);
    }
    this.pickups = [];
  }
}
