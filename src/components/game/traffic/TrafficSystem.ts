import * as THREE from 'three';
import { soundEngine } from '../audioEngine';
import {
  TrafficVehicleType,
  VehicleModelRigs,
  buildProceduralVehicleMesh,
} from './trafficModels';
import { BuildingCollider } from '../openWorldMap';

export interface TrafficVehicle {
  id: string;
  type: TrafficVehicleType;
  mesh: THREE.Group;
  rigs: VehicleModelRigs;

  // Kinematic parameters
  speed: number;
  maxSpeed: number;
  direction: 1 | -1; // 1 = positive along axis, -1 = negative
  axis: 'x' | 'z';
  roadCoord: number; // Primary avenue coordinate (e.g. x = 0 or z = 70)
  laneOffset: number; // Target lateral lane offset (+3.5, -3.5, +5.2, -5.2)
  currentLateralOffset: number; // Actual lateral offset (interpolated for smooth swerves/lane changes)
  minCoord: number;
  maxCoord: number;

  // Obstacle avoidance & AI state
  isBraking: boolean;
  blockedTimer: number;
  isSwerving: boolean;
  swerveTargetOffset: number;
  lastHonkTime: number;
  steerAngle: number;

  // Intersection Turning state
  isTurning: boolean;
  turnProgress: number; // 0 to 1
  turnStartPos: THREE.Vector3;
  turnEndPos: THREE.Vector3;
  turnStartAngle: number;
  turnEndAngle: number;
  turnTargetAxis: 'x' | 'z';
  turnTargetDir: 1 | -1;
  turnTargetRoadCoord: number;
  turnTargetLaneOffset: number;
  turnBlinkerSide: 'left' | 'right' | 'none';
  lastIntersectionTurnTime: number;

  // Visual materials & state
  taillightMat: THREE.MeshBasicMaterial;
  headlightMat: THREE.MeshBasicMaterial;
  bodyMat: THREE.MeshStandardMaterial;
  leftIndicatorMat: THREE.MeshBasicMaterial;
  rightIndicatorMat: THREE.MeshBasicMaterial;
  sirenRedMat?: THREE.MeshBasicMaterial;
  sirenBlueMat?: THREE.MeshBasicMaterial;

  // Scoring & bounding
  nearMissed: boolean;
  boundingBox: THREE.Box3;
  length: number;
  width: number;
}

// City Road Network Grid Coordinates
export const GRID_AVENUES_X = [-140, -70, 0, 70, 140];
export const GRID_BOULEVARDS_Z = [-140, -70, 0, 70, 140];
export const ROAD_HALF_SPAN = 225; // Length of avenues

// Palette of realistic automotive paint finishes
const VEHICLE_COLORS = [
  0x1e293b, // Slate Metallic
  0xdc2626, // Crimson Red
  0x2563eb, // Sapphire Blue
  0x059669, // British Racing Green
  0xf59e0b, // Amber Gold
  0x7c3aed, // Synthwave Violet
  0x06b6d4, // Cyber Cyan
  0xe2e8f0, // Pearl Alpine White
  0x0f172a, // Obsidian Black
  0xe11d48, // Rose Metallic
  0x64748b, // Silver Metallic
];

export class TrafficSystem {
  private scene: THREE.Scene;
  private vehicles: TrafficVehicle[] = [];
  private trafficGroup: THREE.Group;
  private colliders: BuildingCollider[] = [];
  private lastGlobalHonkTime = 0;
  private vehicleCounter = 0;

  // Dynamic fleet parameters (scaled by Low-End / High-End graphics presets)
  private targetFleetCount = 26;
  private despawnDistance = 220;
  private lodVisibilityDistance = 185;
  private readonly minSpawnDistance = 65;
  private readonly maxSpawnDistance = 160;

  constructor(scene: THREE.Scene, colliders?: BuildingCollider[]) {
    this.scene = scene;
    this.trafficGroup = new THREE.Group();
    scene.add(this.trafficGroup);

    if (colliders) {
      this.colliders = colliders;
    }

    this.spawnInitialFleet();
  }

  public setColliders(colliders: BuildingCollider[]) {
    this.colliders = colliders;
  }

  /**
   * Scales AI traffic density and visibility culling radius for Low-End vs High-End graphics.
   */
  public setGraphicsTier(maxVehicles: number, lodDistance: number) {
    this.targetFleetCount = Math.max(4, Math.min(26, maxVehicles));
    this.lodVisibilityDistance = Math.max(60, lodDistance);
    this.despawnDistance = Math.max(140, lodDistance + 45);

    // Trim excess vehicles immediately when switching down to Low-End
    while (this.vehicles.length > this.targetFleetCount) {
      const v = this.vehicles.pop();
      if (!v) break;
      this.trafficGroup.remove(v.mesh);
      v.bodyMat.dispose();
      v.headlightMat.dispose();
      v.taillightMat.dispose();
      v.leftIndicatorMat.dispose();
      v.rightIndicatorMat.dispose();
    }
  }

  /**
   * Populate initial distributed fleet across city avenues & intersections
   */
  private spawnInitialFleet() {
    // 1. Central Grand Avenue (North-South, x = 0)
    this.addVehicleOnLane('z', 0, 3.8, 1, 'sajha_bus');
    this.addVehicleOnLane('z', 0, 3.8, 1, 'taxi');
    this.addVehicleOnLane('z', 0, -3.8, -1, 'safa_tempo');
    this.addVehicleOnLane('z', 0, -3.8, -1, 'sports');

    // 2. Metropolis Boulevard (East-West, z = 0)
    this.addVehicleOnLane('x', 0, 3.8, 1, 'taxi');
    this.addVehicleOnLane('x', 0, 3.8, 1, 'sajha_bus');
    this.addVehicleOnLane('x', 0, -3.8, -1, 'safa_tempo');
    this.addVehicleOnLane('x', 0, -3.8, -1, 'cop');

    // 3. East Coastal Strip (x = 70 & x = 140)
    this.addVehicleOnLane('z', 70, 3.8, 1, 'sports');
    this.addVehicleOnLane('z', 70, -3.8, -1, 'sajha_bus');
    this.addVehicleOnLane('z', 140, 3.8, 1, 'taxi');
    this.addVehicleOnLane('z', 140, -3.8, -1, 'safa_tempo');

    // 4. West Industrial Docks (x = -70 & x = -140)
    this.addVehicleOnLane('z', -70, 3.8, 1, 'nepal_truck');
    this.addVehicleOnLane('z', -70, -3.8, -1, 'suv');
    this.addVehicleOnLane('z', -140, 3.8, 1, 'cop');
    this.addVehicleOnLane('z', -140, -3.8, -1, 'nepal_truck');

    // 5. North & South Boulevards (z = 70, z = 140, z = -70, z = -140)
    this.addVehicleOnLane('x', 70, 3.8, 1, 'safa_tempo');
    this.addVehicleOnLane('x', 70, -3.8, -1, 'ambulance');
    this.addVehicleOnLane('x', 140, 3.8, 1, 'sajha_bus');
    this.addVehicleOnLane('x', -70, -3.8, -1, 'taxi');
    this.addVehicleOnLane('x', -140, 3.8, 1, 'sports');
    this.addVehicleOnLane('x', -140, -3.8, -1, 'nepal_truck');

    // 6. Police Interceptor Patrols
    this.addVehicleOnLane('z', 0, -3.8, -1, 'cop');
    this.addVehicleOnLane('x', 70, -3.8, -1, 'cop');
  }

  /**
   * Helper to spawn a vehicle cleanly along a designated avenue lane
   */
  private addVehicleOnLane(
    axis: 'x' | 'z',
    roadCoord: number,
    laneOffset: number,
    direction: 1 | -1,
    preferredType?: TrafficVehicleType,
    customStartCoord?: number
  ): TrafficVehicle | null {
    this.vehicleCounter++;
    const id = `traffic_${this.vehicleCounter}`;

    const type = preferredType || this.getRandomVehicleType();
    const color = VEHICLE_COLORS[Math.floor(Math.random() * VEHICLE_COLORS.length)];

    const rigs = buildProceduralVehicleMesh(type, color);
    const car = rigs.group;

    // Speeds in m/s based on vehicle archetype
    let cruisingSpeed = 15; // ~54 km/h
    if (type === 'sports') cruisingSpeed = 19 + Math.random() * 5; // 70-86 km/h
    else if (type === 'taxi') cruisingSpeed = 16 + Math.random() * 3;
    else if (type === 'suv') cruisingSpeed = 14 + Math.random() * 3;
    else if (type === 'safa_tempo') cruisingSpeed = 11.5 + Math.random() * 2.5;
    else if (type === 'sajha_bus' || type === 'nepal_truck') cruisingSpeed = 11 + Math.random() * 2.5;
    else if (type === 'van' || type === 'ambulance') cruisingSpeed = 12 + Math.random() * 2.5;
    else if (type === 'cop') cruisingSpeed = 17 + Math.random() * 4;

    const minCoord = -ROAD_HALF_SPAN;
    const maxCoord = ROAD_HALF_SPAN;

    // Compute spawn position
    let initialCoord = customStartCoord;
    if (initialCoord === undefined) {
      initialCoord = (Math.random() - 0.5) * (maxCoord - minCoord) * 0.85;
    }

    // Check separation from existing vehicles on the same road
    const minSeparation = 16;
    for (const existing of this.vehicles) {
      if (existing.axis === axis && Math.abs(existing.roadCoord - roadCoord) < 4) {
        const existingCoord = axis === 'z' ? existing.mesh.position.z : existing.mesh.position.x;
        if (Math.abs(existingCoord - initialCoord) < minSeparation) {
          // Reject spawn to avoid overlapping cars
          return null;
        }
      }
    }

    if (axis === 'z') {
      car.position.set(roadCoord + laneOffset, 0, initialCoord);
      car.rotation.y = direction === 1 ? 0 : Math.PI;
    } else {
      car.position.set(initialCoord, 0, roadCoord + laneOffset);
      car.rotation.y = direction === 1 ? Math.PI / 2 : -Math.PI / 2;
    }

    this.trafficGroup.add(car);

    const vehicle: TrafficVehicle = {
      id,
      type,
      mesh: car,
      rigs,
      speed: cruisingSpeed * 0.7, // starts rolling
      maxSpeed: cruisingSpeed,
      direction,
      axis,
      roadCoord,
      laneOffset,
      currentLateralOffset: laneOffset,
      minCoord,
      maxCoord,
      isBraking: false,
      blockedTimer: 0,
      isSwerving: false,
      swerveTargetOffset: laneOffset,
      lastHonkTime: 0,
      steerAngle: 0,
      isTurning: false,
      turnProgress: 0,
      turnStartPos: new THREE.Vector3(),
      turnEndPos: new THREE.Vector3(),
      turnStartAngle: 0,
      turnEndAngle: 0,
      turnTargetAxis: 'x',
      turnTargetDir: 1,
      turnTargetRoadCoord: 0,
      turnTargetLaneOffset: 0,
      turnBlinkerSide: 'none',
      lastIntersectionTurnTime: performance.now(),
      taillightMat: rigs.taillightMat,
      headlightMat: rigs.headlightMat,
      bodyMat: rigs.bodyMat,
      leftIndicatorMat: rigs.leftIndicatorMat,
      rightIndicatorMat: rigs.rightIndicatorMat,
      sirenRedMat: rigs.sirenRedMat,
      sirenBlueMat: rigs.sirenBlueMat,
      nearMissed: false,
      boundingBox: new THREE.Box3().setFromObject(car),
      length: rigs.length,
      width: rigs.width,
    };

    this.vehicles.push(vehicle);
    return vehicle;
  }

  private getRandomVehicleType(): TrafficVehicleType {
    const r = Math.random();
    if (r < 0.22) return 'sedan';
    if (r < 0.40) return 'taxi';
    if (r < 0.54) return 'safa_tempo';
    if (r < 0.67) return 'sajha_bus';
    if (r < 0.77) return 'suv';
    if (r < 0.85) return 'nepal_truck';
    if (r < 0.92) return 'sports';
    if (r < 0.96) return 'van';
    if (r < 0.99) return 'cop';
    return 'ambulance';
  }

  /**
   * Main per-frame update loop with AI obstacle avoidance, randomized dynamic spawning,
   * intersection turns, and player interaction
   */
  public update(
    delta: number,
    playerPos: { x: number; y: number; z: number; speed: number; heading: number },
    onNearMiss: (dist: number) => void,
    onCrash: (hitPos: THREE.Vector3) => void,
    wantedLevel: number = 0
  ) {
    const now = performance.now();
    const playerSpeedKmh = Math.abs(playerPos.speed) * 3.6;
    const blinkerOn = Math.sin(now * 0.012) > 0;

    // 1. Dynamic Fleet Maintenance around Player Vicinity
    this.manageDynamicFleet(playerPos, wantedLevel);

    // 2. Process each AI vehicle
    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];

      // Update Bounding Box
      v.boundingBox.setFromObject(v.mesh);

      // Distance to Player
      const distToPlayer = Math.hypot(v.mesh.position.x - playerPos.x, v.mesh.position.z - playerPos.z);

      // Police Strobe & Pursuit AI
      if ((v.type === 'cop' || v.type === 'ambulance') && v.sirenRedMat && v.sirenBlueMat) {
        const isPursuing = v.type === 'cop' ? wantedLevel > 0 : true;
        const strobeRate = isPursuing ? 70 : 220;
        const phase = Math.floor(now / strobeRate) % 2;

        v.sirenRedMat.color.setHex(phase === 0 ? 0xff0022 : 0x220005);
        v.sirenBlueMat.color.setHex(
          phase === 1 ? (v.type === 'cop' ? 0x0066ff : 0xffffff) : 0x000c22
        );

        if (v.type === 'cop' && wantedLevel > 0) {
          // Accelerate police cruiser in pursuit of suspect
          const pursuitTargetSpeed = 24 + wantedLevel * 2.0;
          v.speed = THREE.MathUtils.lerp(v.speed, pursuitTargetSpeed, delta * 2.8);

          // If on same avenue or boulevard as player, navigate towards player
          if (!v.isTurning) {
            if (v.axis === 'z' && Math.abs(v.mesh.position.x - playerPos.x) < 14) {
              const desiredDir: 1 | -1 = playerPos.z > v.mesh.position.z ? 1 : -1;
              if (v.direction !== desiredDir && Math.abs(playerPos.z - v.mesh.position.z) > 18) {
                v.direction = desiredDir;
                v.mesh.rotation.y = desiredDir === 1 ? 0 : Math.PI;
              }
            } else if (v.axis === 'x' && Math.abs(v.mesh.position.z - playerPos.z) < 14) {
              const desiredDir: 1 | -1 = playerPos.x > v.mesh.position.x ? 1 : -1;
              if (v.direction !== desiredDir && Math.abs(playerPos.x - v.mesh.position.x) > 18) {
                v.direction = desiredDir;
                v.mesh.rotation.y = desiredDir === 1 ? Math.PI / 2 : -Math.PI / 2;
              }
            }
          }
        }
      }

      // Handle Active Intersection Turning Animation
      if (v.isTurning) {
        this.processIntersectionTurn(v, delta);
      } else {
        // Normal Straight Driving & Obstacle Avoidance Behavior
        this.processObstacleAvoidanceAndMotion(v, delta, playerPos, now);

        // Check for possible Intersection Turn Decisions
        if (now - v.lastIntersectionTurnTime > 8000 && Math.random() < 0.28) {
          this.checkIntersectionTurnTrigger(v, now);
        }
      }

      // Update Turn Signal Blinker Lights
      this.updateTurnIndicators(v, blinkerOn);

      // Animate 3D Wheels & Steer Angles
      this.animateWheelsAndSuspension(v, delta);

      // Collision Detection with Player
      if (distToPlayer < 2.85 && Math.abs(playerPos.y) < 2.2) {
        const hitX = (v.mesh.position.x + playerPos.x) / 2;
        const hitZ = (v.mesh.position.z + playerPos.z) / 2;
        onCrash(new THREE.Vector3(hitX, 0.45, hitZ));

        // Physical impulse recoil on AI vehicle
        const pushDirX = v.mesh.position.x - playerPos.x;
        const pushDirZ = v.mesh.position.z - playerPos.z;
        const pushDist = Math.hypot(pushDirX, pushDirZ) || 1;
        v.mesh.position.x += (pushDirX / pushDist) * 1.8;
        v.mesh.position.z += (pushDirZ / pushDist) * 1.8;
        v.speed = Math.max(1, v.speed * 0.2);

        // Honk horn in alarm on collision
        if (now - v.lastHonkTime > 2500) {
          v.lastHonkTime = now;
          soundEngine.playTrafficHorn();
        }
        continue;
      }

      // Near-Miss Detection (close shave at high speed without crashing)
      if (distToPlayer < 4.2 && distToPlayer >= 2.85 && playerSpeedKmh > 105 && !v.nearMissed) {
        v.nearMissed = true;
        soundEngine.playNearMiss();
        onNearMiss(distToPlayer);
      }
    }
  }

  /**
   * Basic & Advanced Sensory Obstacle Avoidance and Kinematics
   */
  private processObstacleAvoidanceAndMotion(
    v: TrafficVehicle,
    delta: number,
    playerPos: { x: number; y: number; z: number; speed: number; heading: number },
    now: number
  ) {
    // 1. Forward Sensory Cone: Detect leading obstacles (other traffic, player, barriers)
    let minObstacleDist = 999;
    let obstacleSpeed = v.maxSpeed;
    let isBlockedByPlayer = false;

    const vPosX = v.mesh.position.x;
    const vPosZ = v.mesh.position.z;
    const lookAheadMax = Math.max(22, v.speed * 1.3);

    // Check Distance to Player ahead in the same lane
    const distPlayer = Math.hypot(playerPos.x - vPosX, playerPos.z - vPosZ);
    if (distPlayer < lookAheadMax) {
      let isAhead = false;
      let lateralDist = 0;

      if (v.axis === 'z') {
        const dZ = (playerPos.z - vPosZ) * v.direction;
        lateralDist = Math.abs(playerPos.x - vPosX);
        if (dZ > 0 && dZ < lookAheadMax && lateralDist < 2.5) {
          isAhead = true;
          if (dZ < minObstacleDist) {
            minObstacleDist = dZ;
            obstacleSpeed = Math.abs(playerPos.speed);
            isBlockedByPlayer = true;
          }
        }
      } else {
        const dX = (playerPos.x - vPosX) * v.direction;
        lateralDist = Math.abs(playerPos.z - vPosZ);
        if (dX > 0 && dX < lookAheadMax && lateralDist < 2.5) {
          isAhead = true;
          if (dX < minObstacleDist) {
            minObstacleDist = dX;
            obstacleSpeed = Math.abs(playerPos.speed);
            isBlockedByPlayer = true;
          }
        }
      }

      // Reactive Swerve: If player is charging head-on at high speed, dodge to the right shoulder!
      if (isAhead && Math.abs(playerPos.speed) > 28 && distPlayer < 35 && !v.isSwerving) {
        v.isSwerving = true;
        v.swerveTargetOffset = v.laneOffset + (v.direction === 1 ? 2.8 : -2.8);
      }
    }

    // Check Distance to Other AI Vehicles Ahead in Same Lane
    for (const other of this.vehicles) {
      if (other.id === v.id || other.axis !== v.axis) continue;

      if (v.axis === 'z') {
        const dZ = (other.mesh.position.z - vPosZ) * v.direction;
        const latDist = Math.abs(other.mesh.position.x - vPosX);
        if (dZ > 0 && dZ < lookAheadMax && latDist < 2.2) {
          if (dZ < minObstacleDist) {
            minObstacleDist = dZ;
            obstacleSpeed = other.speed;
          }
        }
      } else {
        const dX = (other.mesh.position.x - vPosX) * v.direction;
        const latDist = Math.abs(other.mesh.position.z - vPosZ);
        if (dX > 0 && dX < lookAheadMax && latDist < 2.2) {
          if (dX < minObstacleDist) {
            minObstacleDist = dX;
            obstacleSpeed = other.speed;
          }
        }
      }
    }

    // Check Building Colliders on the Road Ahead (Obstacle Avoidance)
    if (this.colliders.length > 0 && minObstacleDist > 25) {
      const probeDist = Math.min(24, v.speed * 1.1);
      const probeX = v.axis === 'x' ? vPosX + v.direction * probeDist : vPosX;
      const probeZ = v.axis === 'z' ? vPosZ + v.direction * probeDist : vPosZ;

      for (const c of this.colliders) {
        if (
          probeX > c.box.min.x &&
          probeX < c.box.max.x &&
          probeZ > c.box.min.z &&
          probeZ < c.box.max.z
        ) {
          minObstacleDist = Math.min(minObstacleDist, 14);
          obstacleSpeed = 0;
          break;
        }
      }
    }

    // 2. Adaptive Speed & Braking Response
    if (minObstacleDist <= 7.0) {
      // DANGER ZONE: Emergency braking to full stop
      v.isBraking = true;
      v.speed = Math.max(0, v.speed - delta * 28);
      v.taillightMat.color.setHex(0xff0020); // Bright stop lamp glow
      v.blockedTimer += delta;

      // Honk horn if blocked by player or obstacle
      if (v.blockedTimer > 1.2 && now - v.lastHonkTime > 3800 && now - this.lastGlobalHonkTime > 2000) {
        v.lastHonkTime = now;
        this.lastGlobalHonkTime = now;
        soundEngine.playTrafficHorn();
      }

      // Swerve Obstacle Avoidance: If blocked for > 0.8s, attempt lateral lane shift around blockage
      if (v.blockedTimer > 0.8 && !v.isSwerving) {
        // Shift lateral offset into passing lane or shoulder (+2.4m or -2.4m)
        const swerveDir = v.laneOffset > 0 ? 1 : -1;
        v.isSwerving = true;
        v.swerveTargetOffset = v.laneOffset + (isBlockedByPlayer ? swerveDir * 2.6 : -swerveDir * 2.6);
        v.turnBlinkerSide = v.swerveTargetOffset > v.laneOffset ? 'right' : 'left';
      }
    } else if (minObstacleDist <= 20.0) {
      // CAUTION ZONE: Match leading obstacle speed or decelerate smoothly
      v.isBraking = true;
      const targetFollowSpeed = Math.min(obstacleSpeed * 0.85, v.maxSpeed * 0.5);
      v.speed = THREE.MathUtils.lerp(v.speed, Math.max(2, targetFollowSpeed), delta * 4.0);
      v.taillightMat.color.setHex(0xff1122);
      v.blockedTimer = 0;
    } else {
      // CLEAR ZONE: Accelerate smoothly back to cruising speed
      v.isBraking = false;
      v.blockedTimer = 0;
      v.speed = THREE.MathUtils.lerp(v.speed, v.maxSpeed, delta * 1.8);
      v.taillightMat.color.setHex(0x660808); // Normal dim ruby taillight

      // Re-center back to standard lane offset once clear
      if (v.isSwerving) {
        v.isSwerving = false;
        v.swerveTargetOffset = v.laneOffset;
        v.turnBlinkerSide = 'none';
      }
    }

    // 3. Smooth Lateral Swerve Steering Interpolation
    v.currentLateralOffset = THREE.MathUtils.lerp(
      v.currentLateralOffset,
      v.swerveTargetOffset,
      delta * 2.5
    );

    // Compute steer angle based on lateral shift rate
    const lateralShift = v.swerveTargetOffset - v.currentLateralOffset;
    v.steerAngle = THREE.MathUtils.clamp(-lateralShift * 0.25, -0.35, 0.35);

    // 4. Longitudinal Motion along Primary Axis
    if (v.axis === 'z') {
      v.mesh.position.z += v.direction * v.speed * delta;
      v.mesh.position.x = v.roadCoord + v.currentLateralOffset;

      // Wrap around road bounds
      if (v.direction === 1 && v.mesh.position.z > v.maxCoord) {
        v.mesh.position.z = v.minCoord;
        v.nearMissed = false;
      } else if (v.direction === -1 && v.mesh.position.z < v.minCoord) {
        v.mesh.position.z = v.maxCoord;
        v.nearMissed = false;
      }
    } else {
      v.mesh.position.x += v.direction * v.speed * delta;
      v.mesh.position.z = v.roadCoord + v.currentLateralOffset;

      if (v.direction === 1 && v.mesh.position.x > v.maxCoord) {
        v.mesh.position.x = v.minCoord;
        v.nearMissed = false;
      } else if (v.direction === -1 && v.mesh.position.x < v.minCoord) {
        v.mesh.position.x = v.maxCoord;
        v.nearMissed = false;
      }
    }
  }

  /**
   * Check if vehicle is approaching an intersection and decide whether to initiate a turn
   */
  private checkIntersectionTurnTrigger(v: TrafficVehicle, now: number) {
    if (v.isTurning || v.isSwerving) return;

    const crossAvenues = v.axis === 'z' ? GRID_BOULEVARDS_Z : GRID_AVENUES_X;
    const currentCoord = v.axis === 'z' ? v.mesh.position.z : v.mesh.position.x;

    for (const crossCoord of crossAvenues) {
      const distToIntersection = (crossCoord - currentCoord) * v.direction;

      // Approaching intersection within 5m to 12m
      if (distToIntersection > 5 && distToIntersection < 12) {
        // Initiate Turn Decision
        const turnRight = Math.random() < 0.5;
        const targetAxis = v.axis === 'z' ? 'x' : 'z';

        let targetDir: 1 | -1;
        let targetLaneOffset = 3.8;

        if (v.axis === 'z') {
          // Coming from Z: Turning right heads West (-X) or East (+X)
          targetDir = v.direction === 1 ? (turnRight ? -1 : 1) : turnRight ? 1 : -1;
        } else {
          // Coming from X: Turning right heads South (+Z) or North (-Z)
          targetDir = v.direction === 1 ? (turnRight ? 1 : -1) : turnRight ? -1 : 1;
        }

        v.isTurning = true;
        v.turnProgress = 0;
        v.turnStartPos.copy(v.mesh.position);
        v.turnStartAngle = v.mesh.rotation.y;
        v.turnTargetAxis = targetAxis;
        v.turnTargetDir = targetDir;
        v.turnTargetRoadCoord = crossCoord;
        v.turnTargetLaneOffset = targetLaneOffset;
        v.turnBlinkerSide = turnRight ? 'right' : 'left';
        v.lastIntersectionTurnTime = now;

        // Compute Target End Angle & Position
        if (targetAxis === 'x') {
          v.turnEndAngle = targetDir === 1 ? Math.PI / 2 : -Math.PI / 2;
          v.turnEndPos.set(
            v.mesh.position.x + targetDir * 12,
            0,
            crossCoord + targetLaneOffset * (targetDir === 1 ? -1 : 1)
          );
        } else {
          v.turnEndAngle = targetDir === 1 ? 0 : Math.PI;
          v.turnEndPos.set(
            crossCoord + targetLaneOffset * (targetDir === 1 ? 1 : -1),
            0,
            v.mesh.position.z + targetDir * 12
          );
        }
        break;
      }
    }
  }

  /**
   * Process smooth 90-degree curved turn at an intersection
   */
  private processIntersectionTurn(v: TrafficVehicle, delta: number) {
    // Turning speed is controlled (~7 m/s, ~25 km/h)
    v.speed = THREE.MathUtils.lerp(v.speed, 7.5, delta * 3.5);
    v.taillightMat.color.setHex(0xff1122); // Brake/turn light

    v.turnProgress += (v.speed / 12.0) * delta;

    if (v.turnProgress >= 1.0) {
      // Turn Completed: Snap to new avenue road grid parameters
      v.isTurning = false;
      v.turnProgress = 0;
      v.axis = v.turnTargetAxis;
      v.direction = v.turnTargetDir;
      v.roadCoord = v.turnTargetRoadCoord;
      v.laneOffset = v.turnTargetLaneOffset;
      v.currentLateralOffset = v.laneOffset;
      v.swerveTargetOffset = v.laneOffset;
      v.turnBlinkerSide = 'none';
      v.mesh.rotation.y = v.turnEndAngle;
      v.steerAngle = 0;
      return;
    }

    // Smooth Bezier / Hermite arc interpolation between turnStartPos and turnEndPos
    const t = v.turnProgress;
    const smoothT = t * t * (3 - 2 * t);

    v.mesh.position.lerpVectors(v.turnStartPos, v.turnEndPos, smoothT);

    // Smooth heading rotation interpolation
    let angleDiff = v.turnEndAngle - v.turnStartAngle;
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    v.mesh.rotation.y = v.turnStartAngle + angleDiff * smoothT;

    // Front steering wheels angle towards turn
    v.steerAngle = (v.turnBlinkerSide === 'right' ? -1 : 1) * 0.38;
  }

  /**
   * Blinks left or right amber turn signals when turning or changing lanes
   */
  private updateTurnIndicators(v: TrafficVehicle, blinkerOn: boolean) {
    const amberOn = 0xffaa00;
    const amberOff = 0x332200;

    if (v.turnBlinkerSide === 'left') {
      v.leftIndicatorMat.color.setHex(blinkerOn ? amberOn : amberOff);
      v.rightIndicatorMat.color.setHex(amberOff);
    } else if (v.turnBlinkerSide === 'right') {
      v.rightIndicatorMat.color.setHex(blinkerOn ? amberOn : amberOff);
      v.leftIndicatorMat.color.setHex(amberOff);
    } else {
      v.leftIndicatorMat.color.setHex(amberOff);
      v.rightIndicatorMat.color.setHex(amberOff);
    }
  }

  /**
   * Animate wheels spin and steering knuckles
   */
  private animateWheelsAndSuspension(v: TrafficVehicle, delta: number) {
    const wheelRadius = 0.34;
    const rollAngle = (v.speed / wheelRadius) * delta * v.direction;

    // Roll all 4 wheels
    for (const wMesh of v.rigs.allWheelMeshes) {
      wMesh.rotation.x += rollAngle;
    }

    // Steer front wheels
    for (const fGroup of v.rigs.frontWheelGroups) {
      fGroup.rotation.y = THREE.MathUtils.lerp(fGroup.rotation.y, v.steerAngle, delta * 8.0);
    }

    // Subtle chassis pitch during hard braking (nose-dive)
    if (v.isBraking && v.speed > 5) {
      v.mesh.rotation.x = THREE.MathUtils.lerp(v.mesh.rotation.x, -0.025, delta * 6.0);
    } else {
      v.mesh.rotation.x = THREE.MathUtils.lerp(v.mesh.rotation.x, 0, delta * 4.0);
    }
  }

  /**
   * Dynamic Fleet Lifecycle Manager: Despawns distant vehicles and spawns
   * new randomized vehicles on valid city lanes in front of or around the player
   */
  private manageDynamicFleet(
    playerPos: { x: number; y: number; z: number; speed: number; heading: number },
    wantedLevel: number
  ) {
    // 1. Despawn vehicles that are too far away from the player
    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];
      const dist = Math.hypot(v.mesh.position.x - playerPos.x, v.mesh.position.z - playerPos.z);

      v.mesh.visible = dist <= this.lodVisibilityDistance;

      if (dist > this.despawnDistance || Math.abs(v.mesh.position.x) > 245 || Math.abs(v.mesh.position.z) > 245) {
        this.trafficGroup.remove(v.mesh);
        v.bodyMat.dispose();
        v.headlightMat.dispose();
        v.taillightMat.dispose();
        v.leftIndicatorMat.dispose();
        v.rightIndicatorMat.dispose();
        this.vehicles.splice(i, 1);
      }
    }

    // 2. Spawn new randomized vehicles if below fleet target
    if (this.vehicles.length < this.targetFleetCount) {
      // Pick a random grid avenue or boulevard within reasonable proximity to player
      const chooseAvenue = Math.random() < 0.5;
      const targetAxis: 'x' | 'z' = chooseAvenue ? 'z' : 'x';

      // Find closest road coordinates to player
      const avenues = targetAxis === 'z' ? GRID_AVENUES_X : GRID_BOULEVARDS_Z;
      const validAvenues = avenues.filter((coord) => {
        const distToRoad = Math.abs(
          (targetAxis === 'z' ? playerPos.x : playerPos.z) - coord
        );
        return distToRoad < 150;
      });

      if (validAvenues.length > 0) {
        const roadCoord = validAvenues[Math.floor(Math.random() * validAvenues.length)];
        const direction: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
        const laneOffset = direction === 1 ? 3.8 : -3.8;

        // Position spawn coordinate 75m to 140m away from player along the road
        const playerAlongRoad = targetAxis === 'z' ? playerPos.z : playerPos.x;
        const spawnDistance =
          (Math.random() < 0.6 ? 1 : -1) *
          (this.minSpawnDistance + Math.random() * (this.maxSpawnDistance - this.minSpawnDistance));
        const spawnCoord = playerAlongRoad + spawnDistance;

        // Verify within city road limits
        if (Math.abs(spawnCoord) < ROAD_HALF_SPAN - 15) {
          // If wanted level is high, bias spawn towards police interceptors
          let type: TrafficVehicleType | undefined;
          if (wantedLevel >= 2 && Math.random() < 0.45) {
            type = 'cop';
          }
          this.addVehicleOnLane(targetAxis, roadCoord, laneOffset, direction, type, spawnCoord);
        }
      }
    }
  }

  /**
   * Find nearest vehicle to player on foot for GTA vehicle interaction
   */
  public getNearestVehicle(pos: { x: number; z: number }, maxDistance: number = 4.5): TrafficVehicle | null {
    let nearest: TrafficVehicle | null = null;
    let minD = maxDistance;

    for (const v of this.vehicles) {
      const d = Math.hypot(v.mesh.position.x - pos.x, v.mesh.position.z - pos.z);
      if (d < minD) {
        minD = d;
        nearest = v;
      }
    }

    return nearest;
  }

  public getVehicleCount(): number {
    return this.vehicles.length;
  }

  public getAllVehicles(): TrafficVehicle[] {
    return this.vehicles;
  }

  public dispose() {
    this.trafficGroup.clear();
    this.vehicles.forEach((v) => {
      v.bodyMat.dispose();
      v.headlightMat.dispose();
      v.taillightMat.dispose();
      v.leftIndicatorMat.dispose();
      v.rightIndicatorMat.dispose();
    });
    this.vehicles = [];
  }
}
