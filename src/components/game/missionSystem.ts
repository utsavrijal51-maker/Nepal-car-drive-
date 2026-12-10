/**
 * GTA-Style Mission System & 3D Waypoint Beacons for Apex Horizon 4K.
 */

import * as THREE from 'three';
import { MissionData } from './gameTypes';

export const CITY_MISSIONS: Omit<MissionData, 'status' | 'progress' | 'timeRemainingSec'>[] = [
  {
    id: 'neon_heist',
    title: 'Thamel Express Courier',
    tagline: 'High-Value Valley Run',
    description: 'Pick up the sealed diplomatic dispatch from Kathmandu Durbar & Thamel and rush it to the Birgunj Dry Port depot before Ring Road lockdown!',
    district: 'Birgunj Dry Port & Freight',
    targetPos: { x: -95, z: 125, name: 'Birgunj Dry Port Freight Depot' },
    rewardCash: 3500,
    rewardScore: 7500,
    timeLimitSec: 85,
    objectiveType: 'delivery',
    targetProgress: 1,
  },
  {
    id: 'radar_blitz',
    title: 'Prithvi Highway Radar Blitz',
    tagline: 'Nepal Expressway Gauntlet',
    description: 'Trip 3 calibrated Nepal Highway speed trap radar gantries across the valley at 180+ km/h within 90 seconds!',
    district: 'Prithvi Highway Drag Strip',
    targetPos: { x: 0, z: -140, name: 'Prithvi Highway Speed Radar' },
    rewardCash: 4500,
    rewardScore: 9000,
    timeLimitSec: 90,
    objectiveType: 'speed_trap',
    targetProgress: 3,
  },
  {
    id: 'stunt_airborne',
    title: 'Nagarkot Sky Airtime',
    tagline: 'Himalayan Ramp Launch',
    description: 'Hit the stunt launch ramps at Nagarkot Ridge or Birgunj Dry Port and accumulate at least 4.0 seconds of mid-air Himalayan flight!',
    district: 'Nagarkot Ridge & Viewpoint',
    targetPos: { x: 0, z: 160, name: 'Nagarkot Sky Launch Ramp' },
    rewardCash: 5000,
    rewardScore: 10000,
    timeLimitSec: 100,
    objectiveType: 'airtime',
    targetProgress: 4.0,
  },
  {
    id: 'most_wanted',
    title: 'Ring Road Pursuit Evade',
    tagline: 'High-Heat Nepal Police Chase',
    description: 'Evade Nepal Police interceptors at 3-Star Wanted Level across Kathmandu Valley for 60 seconds without getting totaled or busted!',
    district: 'Kathmandu Durbar & Thamel',
    targetPos: { x: 0, z: 0, name: 'Kathmandu Durbar Gate' },
    rewardCash: 7500,
    rewardScore: 15000,
    timeLimitSec: 60,
    objectiveType: 'evade_police',
    targetProgress: 60,
  },
  {
    id: 'syndicate_takeout',
    title: 'Birgunj Depot Takedown',
    tagline: 'Hostile Gang Elimination',
    description: 'Smugglers have seized the Birgunj Dry Port freight yard. Infiltrate the perimeter on foot or by supercar and neutralize 4 hostile targets!',
    district: 'Birgunj Dry Port & Freight',
    targetPos: { x: -110, z: 90, name: 'Birgunj Dry Port Compound' },
    rewardCash: 8500,
    rewardScore: 18000,
    timeLimitSec: 120,
    objectiveType: 'eliminate_targets',
    targetProgress: 4,
  },
  {
    id: 'driveby_express',
    title: 'Kalanki Overpass Ambush',
    tagline: 'High-Speed Mobile Combat',
    description: 'Use your SMG or 9mm sidearm while driving through Kathmandu avenues to stop the rival convoy before they reach the highway!',
    district: 'Kathmandu Durbar & Thamel',
    targetPos: { x: 45, z: 20, name: 'Boudha – Kalanki Link Road' },
    rewardCash: 9500,
    rewardScore: 22000,
    timeLimitSec: 110,
    objectiveType: 'driveby_hit',
    targetProgress: 3,
  },
];

export const REPAIR_SHOP_LOCATION = {
  x: 25,
  z: -45,
  name: "Kathmandu Customs • Ring Road Auto Garage",
  radius: 9,
};

export class MissionBeaconVisual {
  public mesh: THREE.Group;
  private ring1: THREE.Mesh;
  private ring2: THREE.Mesh;
  private beam: THREE.Mesh;
  private arrow: THREE.Mesh;

  constructor() {
    this.mesh = new THREE.Group();

    // 1. Vertical Skybeam (Holographic column)
    const beamGeo = new THREE.CylinderGeometry(0.3, 1.4, 45, 16, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.beam = new THREE.Mesh(beamGeo, beamMat);
    this.beam.position.y = 22.5;
    this.mesh.add(this.beam);

    // 2. Rotating Ground Rings
    const ringGeo1 = new THREE.RingGeometry(2.2, 2.6, 32);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0xff0055,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
    });
    this.ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    this.ring1.rotation.x = -Math.PI / 2;
    this.ring1.position.y = 0.15;
    this.mesh.add(this.ring1);

    const ringGeo2 = new THREE.RingGeometry(3.5, 3.8, 32);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
    });
    this.ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    this.ring2.rotation.x = -Math.PI / 2;
    this.ring2.position.y = 0.18;
    this.mesh.add(this.ring2);

    // 3. Floating Downward Arrow
    const arrowGeo = new THREE.ConeGeometry(0.8, 1.6, 4);
    const arrowMat = new THREE.MeshBasicMaterial({
      color: 0xffe600,
    });
    this.arrow = new THREE.Mesh(arrowGeo, arrowMat);
    this.arrow.rotation.x = Math.PI;
    this.arrow.position.y = 3.5;
    this.mesh.add(this.arrow);

    this.mesh.visible = false;
  }

  public setLocation(x: number, z: number, colorHex: number = 0x00e5ff) {
    this.mesh.position.set(x, 0, z);
    (this.beam.material as THREE.MeshBasicMaterial).color.setHex(colorHex);
    this.mesh.visible = true;
  }

  public hide() {
    this.mesh.visible = false;
  }

  public update(delta: number, time: number) {
    if (!this.mesh.visible) return;

    this.ring1.rotation.z += delta * 1.8;
    this.ring2.rotation.z -= delta * 1.2;
    this.arrow.rotation.y += delta * 2.5;
    this.arrow.position.y = 3.5 + Math.sin(time * 0.005) * 0.45;
    this.beam.rotation.y += delta * 0.5;
  }
}
