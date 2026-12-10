/**
 * Open-World Map Generator for Apex Horizon: Nepal 4K.
 * Generates an expansive 3D Himalayan Valley metropolis inspired by Kathmandu,
 * Pokhara Phewa Lake, Bhaktapur, Nagarkot Ridge, and Birgunj Dry Port—complete with
 * Boudhanath Stupa, Dharahara Tower, Tal Barahi Island Pagoda, Newari Torana Arch,
 * fluttering prayer flags, Nepal national flags, and a 360° snow-capped Himalayan skyline.
 */

import * as THREE from 'three';
import {
  CityDistrict,
  StuntRamp,
  SpeedTrap,
  OpenWorldCheckpoint,
  HoloCollectible,
  BuildingEntrance,
} from './gameTypes';
import {
  createAsphaltTexture,
  createAsphaltBumpMap,
  createSkyscraperTexture,
  createBillboardTexture,
  createBuddhaEyesTexture,
  createNepalFlagTexture,
} from './proceduralTextures';

export const MAP_SIZE = 500; // 500x500 meter playable Himalayan valley core
export const HALF_MAP = MAP_SIZE / 2;

export const DISTRICTS: CityDistrict[] = [
  {
    id: 'downtown',
    name: 'Kathmandu Durbar & Thamel',
    accentColor: '#dc143c',
    tagline: 'Newari red-brick plazas, Boudha Stupa, Dharahara Tower & prayer-flag avenues',
    bounds: { minX: -80, maxX: 80, minZ: -80, maxZ: 80 },
  },
  {
    id: 'coastal',
    name: 'Pokhara Lakeside & Phewa',
    accentColor: '#0ea5e9',
    tagline: 'Turquoise Phewa Lake, Tal Barahi island pagoda, wooden boats & lakeside promenade',
    bounds: { minX: 80, maxX: 250, minZ: -180, maxZ: 180 },
  },
  {
    id: 'industrial',
    name: 'Birgunj Dry Port & Freight',
    accentColor: '#f59e0b',
    tagline: 'Nepal freight container hub, cargo cranes & high-altitude stunt launch ramps',
    bounds: { minX: -250, maxX: -80, minZ: -180, maxZ: 180 },
  },
  {
    id: 'ridge',
    name: 'Nagarkot Ridge & Viewpoint',
    accentColor: '#10b981',
    tagline: 'Himalayan ridge overlooking Sagarmatha & Machhapuchhre with mega stunt arena',
    bounds: { minX: -180, maxX: 180, minZ: 80, maxZ: 250 },
  },
  {
    id: 'expressway',
    name: 'Prithvi Highway Drag Strip',
    accentColor: '#f43f5e',
    tagline: 'High-velocity valley expressway with calibrated Nepal Highway speed traps',
    bounds: { minX: -180, maxX: 180, minZ: -250, maxZ: -80 },
  },
];

export const STUNT_RAMPS: StuntRamp[] = [
  { id: 'ramp-docks-1', x: -140, z: 40, rotation: 0, name: 'Birgunj Freight Super Launch' },
  { id: 'ramp-docks-2', x: -180, z: -60, rotation: Math.PI / 2, name: 'Cargo Yard Gap Leap' },
  { id: 'ramp-arena-1', x: 0, z: 160, rotation: 0, name: 'Nagarkot Sky Air-Launch' },
  { id: 'ramp-arena-2', x: 60, z: 180, rotation: -Math.PI / 4, name: 'Himalayan Crest Jump' },
  { id: 'ramp-coastal', x: 130, z: -50, rotation: Math.PI, name: 'Phewa Lakeside Ramp' },
];

export const SPEED_TRAPS: SpeedTrap[] = [
  { id: 'trap-south-drag', x: 0, z: -140, targetKmh: 240, recordKmh: 275, name: 'Prithvi Highway Radar' },
  { id: 'trap-coastal-run', x: 140, z: 60, targetKmh: 220, recordKmh: 258, name: 'Pokhara Lakeside Radar' },
  { id: 'trap-uptown-speed', x: -60, z: 140, targetKmh: 230, recordKmh: 264, name: 'Nagarkot Ridge Trap' },
  { id: 'trap-west-docks', x: -120, z: -40, targetKmh: 200, recordKmh: 232, name: 'Birgunj Dry Port Radar' },
];

export const CIRCUIT_CHECKPOINTS: OpenWorldCheckpoint[] = [
  { id: 1, x: 0, z: 70, radius: 16 },
  { id: 2, x: 0, z: 140, radius: 16 },
  { id: 3, x: 140, z: 140, radius: 16 },
  { id: 4, x: 140, z: 0, radius: 16 },
  { id: 5, x: 140, z: -140, radius: 16 },
  { id: 6, x: 0, z: -140, radius: 16 },
  { id: 7, x: -140, z: -140, radius: 16 },
  { id: 8, x: -140, z: 0, radius: 16 },
  { id: 9, x: -140, z: 70, radius: 16 },
  { id: 10, x: 0, z: 0, radius: 18 },
];

export const INITIAL_CUBES: { x: number; y: number; z: number }[] = [
  { x: 35, y: 1.2, z: 58 },
  { x: -45, y: 1.2, z: 20 },
  { x: -25, y: 1.2, z: -65 },
  { x: 55, y: 1.2, z: -35 },
  { x: -160, y: 1.2, z: 80 },
  { x: -190, y: 1.2, z: -20 },
  { x: -140, y: 3.5, z: 65 },
  { x: 160, y: 1.2, z: 90 },
  { x: 190, y: 1.2, z: -80 },
  { x: 130, y: 1.2, z: -120 },
  { x: 0, y: 4.5, z: 195 },
  { x: -80, y: 1.2, z: 180 },
  { x: 80, y: 1.2, z: 190 },
  { x: 0, y: 1.2, z: -210 },
  { x: -80, y: 1.2, z: -170 },
];

export interface BuildingCollider {
  box: THREE.Box3;
  type: 'building' | 'container' | 'barrier';
}

// Helper: build a fluttering Tibetan/Nepali Lungta prayer flag line between two 3D points
function buildPrayerFlagLine(
  start: THREE.Vector3,
  end: THREE.Vector3,
  sag: number,
  flagCount: number,
  flagMaterials: THREE.MeshStandardMaterial[]
): THREE.Group {
  const group = new THREE.Group();
  const ropePoints: THREE.Vector3[] = [];
  const segments = Math.max(8, flagCount);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const pt = new THREE.Vector3().lerpVectors(start, end, t);
    pt.y -= Math.sin(t * Math.PI) * sag;
    ropePoints.push(pt);
  }

  const ropeGeo = new THREE.BufferGeometry().setFromPoints(ropePoints);
  const ropeMat = new THREE.LineBasicMaterial({ color: 0xd6d3d1 });
  group.add(new THREE.Line(ropeGeo, ropeMat));

  const dir = new THREE.Vector3().subVectors(end, start);
  const angleY = Math.atan2(dir.x, dir.z);
  const flagGeo = new THREE.PlaneGeometry(0.55, 0.72);

  for (let i = 1; i < flagCount; i++) {
    const t = i / flagCount;
    const pt = new THREE.Vector3().lerpVectors(start, end, t);
    pt.y -= Math.sin(t * Math.PI) * sag + 0.36;

    const flag = new THREE.Mesh(flagGeo, flagMaterials[i % flagMaterials.length]);
    flag.position.copy(pt);
    flag.rotation.y = angleY + Math.PI / 2;
    flag.rotation.z = Math.sin(i * 1.1) * 0.08;
    group.add(flag);
  }

  return group;
}

// Helper: build a composite Newari multi-tier Pagoda Temple (used for Tal Barahi & heritage shrines)
function buildPagodaTemple(scale = 1.0): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.88, metalness: 0.05 });
  const brickMat = new THREE.MeshStandardMaterial({ color: 0x9b3626, roughness: 0.78, metalness: 0.08 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x3b1f12, roughness: 0.72, metalness: 0.1 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.38, metalness: 0.65 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c542, roughness: 0.2, metalness: 0.92 });

  // Stepped stone plinth
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(10 * scale, 1.0 * scale, 10 * scale), stoneMat);
  base1.position.y = 0.5 * scale;
  base1.castShadow = true;
  base1.receiveShadow = true;
  group.add(base1);

  const base2 = new THREE.Mesh(new THREE.BoxGeometry(8.2 * scale, 0.9 * scale, 8.2 * scale), stoneMat);
  base2.position.y = 1.45 * scale;
  base2.castShadow = true;
  group.add(base2);

  // Lower brick sanctum
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(5.6 * scale, 4.2 * scale, 5.6 * scale), brickMat);
  lowerBody.position.y = 4.0 * scale;
  lowerBody.castShadow = true;
  group.add(lowerBody);

  // Carved wooden doorway frame
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.8 * scale, 2.8 * scale, 5.8 * scale), woodMat);
  door.position.y = 3.3 * scale;
  group.add(door);

  // Lower Pagoda Tier Roof
  const roof1 = new THREE.Mesh(new THREE.ConeGeometry(6.4 * scale, 2.2 * scale, 4), roofMat);
  roof1.rotation.y = Math.PI / 4;
  roof1.position.y = 7.0 * scale;
  roof1.castShadow = true;
  group.add(roof1);

  // Upper sanctum
  const upperBody = new THREE.Mesh(new THREE.BoxGeometry(3.8 * scale, 2.8 * scale, 3.8 * scale), brickMat);
  upperBody.position.y = 8.6 * scale;
  upperBody.castShadow = true;
  group.add(upperBody);

  // Upper Pagoda Tier Roof
  const roof2 = new THREE.Mesh(new THREE.ConeGeometry(4.6 * scale, 2.0 * scale, 4), roofMat);
  roof2.rotation.y = Math.PI / 4;
  roof2.position.y = 10.8 * scale;
  roof2.castShadow = true;
  group.add(roof2);

  // Golden Gajur Finial Spire
  const gajur = new THREE.Mesh(new THREE.ConeGeometry(0.45 * scale, 2.2 * scale, 10), goldMat);
  gajur.position.y = 12.8 * scale;
  group.add(gajur);

  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.42 * scale, 12, 12), goldMat);
  orb.position.y = 12.0 * scale;
  group.add(orb);

  return group;
}

// Helper: build Nepal Flagpole with iconic double-pennant flag
function buildNepalFlagpole(flagTexture: THREE.CanvasTexture, poleHeight = 14): THREE.Group {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.85, roughness: 0.25 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c542, metalness: 0.92, roughness: 0.2 });
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.85 });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.95, 0.9, 8), baseMat);
  plinth.position.y = 0.45;
  group.add(plinth);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, poleHeight, 10), poleMat);
  pole.position.y = poleHeight / 2;
  pole.castShadow = true;
  group.add(pole);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), goldMat);
  finial.position.y = poleHeight + 0.15;
  group.add(finial);

  const flagMat = new THREE.MeshStandardMaterial({
    map: flagTexture,
    transparent: true,
    alphaTest: 0.15,
    side: THREE.DoubleSide,
    roughness: 0.65,
    metalness: 0.05,
  });
  const flagMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4.0), flagMat);
  flagMesh.position.set(1.65, poleHeight - 2.1, 0);
  group.add(flagMesh);

  return group;
}

// Helper: build a composite Himalayan Pine / Rhododendron (Lali Gurans) tree
function buildHimalayanTree(isRhododendron: boolean): THREE.Group {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a2f1d, roughness: 0.92, metalness: 0.02 });
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x1b4332, roughness: 0.82, metalness: 0.04 });
  const pineLightMat = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.78, metalness: 0.04 });
  const blossomMat = new THREE.MeshStandardMaterial({ color: 0xdc143c, roughness: 0.65, metalness: 0.05 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 3.2, 8), trunkMat);
  trunk.position.y = 1.6;
  trunk.castShadow = true;
  group.add(trunk);

  if (isRhododendron) {
    // Broad Himalayan Lali Gurans canopy with crimson rhododendron blossom clusters
    const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(2.3, 1), pineLightMat);
    foliage.position.set(0, 4.1, 0);
    foliage.castShadow = true;
    group.add(foliage);

    const offsets = [
      [1.2, 4.8, 0.8],
      [-1.1, 4.6, 0.9],
      [0.3, 5.4, -1.0],
      [-0.8, 3.9, -1.1],
      [1.0, 3.8, -0.7],
    ];
    offsets.forEach(([ox, oy, oz]) => {
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), blossomMat);
      bloom.position.set(ox, oy, oz);
      group.add(bloom);
    });
  } else {
    // 3-tier Himalayan Deodar Pine
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.4, 3.6, 8), pineMat);
    c1.position.y = 3.8;
    c1.castShadow = true;
    group.add(c1);

    const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3.2, 8), pineLightMat);
    c2.position.y = 5.6;
    c2.castShadow = true;
    group.add(c2);

    const c3 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.5, 8), pineMat);
    c3.position.y = 7.3;
    c3.castShadow = true;
    group.add(c3);
  }

  return group;
}

export function buildOpenWorldScene(scene: THREE.Scene): {
  colliders: BuildingCollider[];
  checkpointMeshes: THREE.Group[];
  cubeMeshes: HoloCollectible[];
  rampMeshes: THREE.Group[];
  waterMesh: THREE.Mesh;
  roadMaterials: THREE.Material[];
  buildingEntrances: BuildingEntrance[];
  entranceMarkers: THREE.Object3D[];
} {
  const colliders: BuildingCollider[] = [];
  const checkpointMeshes: THREE.Group[] = [];
  const cubeMeshes: HoloCollectible[] = [];
  const rampMeshes: THREE.Group[] = [];
  const buildingEntrances: BuildingEntrance[] = [];
  const entranceMarkers: THREE.Object3D[] = [];

  // Shared materials for enterable glowing building portals & fine architectural detailing
  const portalMatGlow = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  });
  const portalDiamondMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  const portalRingGeo = new THREE.RingGeometry(0.85, 1.18, 24);
  const portalDiamondGeo = new THREE.OctahedronGeometry(0.32, 0);

  const registerBuildingEntrance = (entrance: BuildingEntrance) => {
    buildingEntrances.push(entrance);

    // Subtle glowing ground welcome ring right outside the door
    const ring = new THREE.Mesh(portalRingGeo, portalMatGlow);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(entrance.doorPos.x, 0.06, entrance.doorPos.z);
    scene.add(ring);

    // Floating golden diamond door beacon (landmarks slightly taller & brighter)
    const diamond = new THREE.Mesh(portalDiamondGeo, portalDiamondMat);
    diamond.position.set(
      entrance.doorPos.x,
      entrance.isLandmark ? 2.85 : 2.35,
      entrance.doorPos.z
    );
    if (entrance.isLandmark) {
      diamond.scale.setScalar(1.35);
    }
    scene.add(diamond);
    entranceMarkers.push(diamond);
  };

  // Shared Nepali Flag & Prayer Flag Materials (5 Lungta elements: Blue, White, Red, Green, Yellow)
  const prayerFlagColors = [0x2563eb, 0xf8fafc, 0xdc143c, 0x16a34a, 0xeab308];
  const prayerFlagMats = prayerFlagColors.map(
    (c) =>
      new THREE.MeshStandardMaterial({
        color: c,
        roughness: 0.72,
        metalness: 0.04,
        side: THREE.DoubleSide,
      })
  );
  const nepalFlagTex = createNepalFlagTexture();

  // ==========================================
  // 1. EXPANSIVE HIMALAYAN VALLEY FLOOR & URBAN TERRAIN
  // ==========================================
  // Outer natural valley floor extending far toward the mountains (prevents floating box void)
  const outerValleyGeo = new THREE.PlaneGeometry(1800, 1800, 1, 1);
  const outerValleyMat = new THREE.MeshStandardMaterial({
    color: 0x263a29, // Himalayan alpine foothill meadow
    roughness: 0.94,
    metalness: 0.02,
  });
  const outerValley = new THREE.Mesh(outerValleyGeo, outerValleyMat);
  outerValley.rotation.x = -Math.PI / 2;
  outerValley.position.y = -0.18;
  outerValley.receiveShadow = true;
  scene.add(outerValley);

  // Inner 500x500m valley plaza ground (warm Kathmandu cobblestone/earth tone)
  const groundGeo = new THREE.PlaneGeometry(MAP_SIZE, MAP_SIZE, 1, 1);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x242830,
    roughness: 0.9,
    metalness: 0.08,
  });
  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.01;
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  // ==========================================
  // 2. 360° SNOW-CAPPED HIMALAYAN MOUNTAIN RANGE SKYLINE
  // ==========================================
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x3b4252,
    roughness: 0.92,
    metalness: 0.06,
    flatShading: true,
  });
  const foothillMat = new THREE.MeshStandardMaterial({
    color: 0x233d2c,
    roughness: 0.9,
    metalness: 0.03,
    flatShading: true,
  });
  const snowCapMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8fc,
    roughness: 0.42,
    metalness: 0.08,
    flatShading: true,
  });

  // Majestic Northern Himalayan Giant Peaks (Sagarmatha / Everest, Machhapuchhre Fishtail, Annapurna, Langtang)
  const giantPeaks = [
    // North horizon (Z > 320) — towering snow-capped Himalayas!
    { x: -340, z: 420, r: 140, h: 210, snow: true },
    { x: -175, z: 400, r: 135, h: 245, snow: true }, // Annapurna I
    { x: -30, z: 390, r: 105, h: 265, snow: true, fishtail: true }, // Machhapuchhre (Fishtail)
    { x: 115, z: 425, r: 155, h: 295, snow: true }, // Mt. Sagarmatha (Everest)
    { x: 280, z: 410, r: 140, h: 235, snow: true }, // Lhotse / Ama Dablam
    { x: 430, z: 350, r: 130, h: 185, snow: true },
    // Northeast & Northwest flanking ranges
    { x: -420, z: 250, r: 135, h: 175, snow: true },
    { x: 440, z: 170, r: 120, h: 155, snow: true },
    // West & South green Mahabharat / Shivapuri / Chandragiri Hills
    { x: -420, z: 20, r: 130, h: 110, snow: false },
    { x: -410, z: -210, r: 140, h: 105, snow: false },
    { x: -210, z: -390, r: 155, h: 95, snow: false },
    { x: 20, z: -410, r: 165, h: 115, snow: false }, // Chandragiri Ridge
    { x: 240, z: -395, r: 145, h: 100, snow: false },
    { x: 440, z: -210, r: 130, h: 90, snow: false },
  ];

  giantPeaks.forEach((pk, idx) => {
    const peakGroup = new THREE.Group();
    const sides = 6 + (idx % 3);

    // Main mountain mass
    const baseMesh = new THREE.Mesh(
      new THREE.ConeGeometry(pk.r, pk.h, sides),
      pk.snow ? rockMat : foothillMat
    );
    baseMesh.position.y = pk.h / 2 - 2;
    baseMesh.rotation.y = idx * 0.7;
    peakGroup.add(baseMesh);

    if (pk.snow) {
      // Gleaming snow-capped summit glacier
      const capHeight = pk.h * 0.44;
      const capRadius = pk.r * 0.455;
      const capMesh = new THREE.Mesh(new THREE.ConeGeometry(capRadius, capHeight, sides), snowCapMat);
      capMesh.position.y = pk.h - capHeight / 2 - 1.5;
      capMesh.rotation.y = idx * 0.7;
      peakGroup.add(capMesh);

      // Iconic Machhapuchhre Twin Fishtail Secondary Spire
      if (pk.fishtail) {
        const twinBase = new THREE.Mesh(new THREE.ConeGeometry(pk.r * 0.58, pk.h * 0.9, 5), rockMat);
        twinBase.position.set(28, (pk.h * 0.9) / 2 - 2, -14);
        peakGroup.add(twinBase);

        const twinSnow = new THREE.Mesh(new THREE.ConeGeometry(pk.r * 0.27, pk.h * 0.42, 5), snowCapMat);
        twinSnow.position.set(28, pk.h * 0.9 - (pk.h * 0.42) / 2 - 1.5, -14);
        peakGroup.add(twinSnow);
      }

      // Lush green lower foothills hugging mountain skirt
      const skirt = new THREE.Mesh(new THREE.ConeGeometry(pk.r * 1.15, pk.h * 0.34, 7), foothillMat);
      skirt.position.set(0, pk.h * 0.16 - 2, -pk.r * 0.28);
      peakGroup.add(skirt);
    }

    peakGroup.position.set(pk.x, 0, pk.z);
    scene.add(peakGroup);
  });

  // ==========================================
  // 3. ROAD ASPHALT NETWORK & RING ROAD
  // ==========================================
  const asphaltTex = createAsphaltTexture();
  const asphaltBump = createAsphaltBumpMap();

  const roadMat = new THREE.MeshStandardMaterial({
    color: 0x252a34,
    roughness: 0.66,
    metalness: 0.18,
    map: asphaltTex,
    bumpMap: asphaltBump,
    bumpScale: 0.03,
  });

  const yellowLineMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const curbRedMat = new THREE.MeshStandardMaterial({ color: 0xdc143c, roughness: 0.55 });
  const curbWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });

  const ROAD_WIDTH = 14;
  const majorRoadsX = [-140, -70, 0, 70, 140];
  const majorRoadsZ = [-140, -70, 0, 70, 140];

  // North-South Avenues (Durbar Marg, Kantipath, Prithvi Link)
  majorRoadsX.forEach((rx) => {
    const roadGeo = new THREE.PlaneGeometry(ROAD_WIDTH, MAP_SIZE - 20);
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(rx, 0.02, 0);
    road.receiveShadow = true;
    scene.add(road);

    // Crimson & white Himalayan road curbs
    [-ROAD_WIDTH / 2, ROAD_WIDTH / 2].forEach((offset) => {
      for (let z = -HALF_MAP + 20; z < HALF_MAP - 20; z += 6) {
        const isRed = Math.floor(z / 6) % 2 === 0;
        const curb = new THREE.Mesh(
          new THREE.BoxGeometry(0.35, 0.12, 5.8),
          isRed ? curbRedMat : curbWhiteMat
        );
        curb.position.set(rx + offset, 0.06, z + 3);
        curb.receiveShadow = true;
        scene.add(curb);
      }
    });

    // Dashed yellow center lines
    for (let z = -HALF_MAP + 25; z < HALF_MAP - 25; z += 12) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 6.5), yellowLineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(rx, 0.04, z);
      scene.add(line);
    }
  });

  // East-West Boulevards (Araniko & Lakeside Road)
  majorRoadsZ.forEach((rz) => {
    const roadGeo = new THREE.PlaneGeometry(MAP_SIZE - 20, ROAD_WIDTH);
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.02, rz);
    road.receiveShadow = true;
    scene.add(road);

    for (let x = -HALF_MAP + 25; x < HALF_MAP - 25; x += 12) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 0.35), yellowLineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(x, 0.04, rz);
      scene.add(line);
    }
  });

  // Outer Kathmandu Ring Road Highway
  const highwayMat = new THREE.MeshStandardMaterial({
    color: 0x1e232c,
    roughness: 0.62,
    metalness: 0.2,
    map: asphaltTex,
    bumpMap: asphaltBump,
    bumpScale: 0.03,
  });
  const RING_OFFSET = 200;
  const ringRoads = [
    { x: 0, z: RING_OFFSET, w: 400, d: 18 },
    { x: 0, z: -RING_OFFSET, w: 400, d: 18 },
    { x: -RING_OFFSET, z: 0, w: 18, d: 400 },
    { x: RING_OFFSET, z: 0, w: 18, d: 400 },
  ];
  ringRoads.forEach((r) => {
    const hMesh = new THREE.Mesh(new THREE.PlaneGeometry(r.w, r.d), highwayMat);
    hMesh.rotation.x = -Math.PI / 2;
    hMesh.position.set(r.x, 0.03, r.z);
    hMesh.receiveShadow = true;
    scene.add(hMesh);
  });

  // ==========================================
  // 4. WARM KATHMANDU STREET LAMPS & OVERHEAD PRAYER FLAGS
  // ==========================================
  const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x2a2623, metalness: 0.72, roughness: 0.35 });
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xffd580 });

  const streetLampCoords = [
    { x: 8.5, z: -80 },
    { x: 8.5, z: -28 },
    { x: 8.5, z: 28 },
    { x: 8.5, z: 80 },
    { x: -8.5, z: -80 },
    { x: -8.5, z: -28 },
    { x: -8.5, z: 28 },
    { x: -8.5, z: 80 },
    { x: 78, z: -60 },
    { x: 78, z: 60 },
    { x: -78, z: -60 },
    { x: -78, z: 60 },
  ];

  streetLampCoords.forEach((slp) => {
    const lampGroup = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7.8, 10), lampPoleMat);
    pole.position.y = 3.9;
    pole.castShadow = true;
    lampGroup.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.12), lampPoleMat);
    arm.position.set(slp.x > 0 ? -1.1 : 1.1, 7.6, 0);
    lampGroup.add(arm);

    const fixture = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.16, 0.36), lampGlowMat);
    fixture.position.set(slp.x > 0 ? -2.0 : 2.0, 7.5, 0);
    lampGroup.add(fixture);

    // Warm Himalayan lantern street glow
    const pLight = new THREE.PointLight(0xffcb74, 1.5, 22, 1.6);
    pLight.position.set(slp.x > 0 ? -2.0 : 2.0, 7.1, 0);
    lampGroup.add(pLight);

    lampGroup.position.set(slp.x, 0, slp.z);
    scene.add(lampGroup);
  });

  // Overhead Prayer Flag Lines crisscrossing main Kathmandu Avenue (high clearance y=7.6m)
  [-80, -28, 28, 80].forEach((zPos) => {
    const flagLine = buildPrayerFlagLine(
      new THREE.Vector3(-8.5, 7.6, zPos),
      new THREE.Vector3(8.5, 7.6, zPos),
      0.85,
      18,
      prayerFlagMats
    );
    scene.add(flagLine);
  });

  // ==========================================
  // 5. ICONIC NEPAL LANDMARKS (CENTRAL VALLEY)
  // ==========================================

  // --- A. BOUDHANATH / SWAYAMBHUNATH GREAT STUPA (Northeast Central Square: x=36, z=36) ---
  const stupaGroup = new THREE.Group();
  const whitewashMat = new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.72, metalness: 0.04 });
  const stupaGoldMat = new THREE.MeshStandardMaterial({ color: 0xf5c542, roughness: 0.22, metalness: 0.9 });
  const stupaCrimsonMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55, metalness: 0.1 });
  const buddhaEyesTex = createBuddhaEyesTexture();
  const harmikaMat = new THREE.MeshStandardMaterial({
    map: buddhaEyesTex,
    roughness: 0.28,
    metalness: 0.72,
  });

  // 3-Tiered Mandala Plinth Base
  const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(22, 1.6, 22), whitewashMat);
  plinth1.position.y = 0.8;
  plinth1.castShadow = true;
  plinth1.receiveShadow = true;
  stupaGroup.add(plinth1);

  const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(18, 1.6, 18), whitewashMat);
  plinth2.position.y = 2.4;
  plinth2.castShadow = true;
  stupaGroup.add(plinth2);

  const plinth3 = new THREE.Mesh(new THREE.BoxGeometry(14.5, 1.4, 14.5), whitewashMat);
  plinth3.position.y = 3.9;
  plinth3.castShadow = true;
  stupaGroup.add(plinth3);

  // Great White Hemispherical Dome (Garbha)
  const domeGeo = new THREE.SphereGeometry(7.2, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2);
  const domeMesh = new THREE.Mesh(domeGeo, whitewashMat);
  domeMesh.position.y = 4.5;
  domeMesh.castShadow = true;
  domeMesh.receiveShadow = true;
  stupaGroup.add(domeMesh);

  // Saffron lotus trim band around base of dome
  const lotusBand = new THREE.Mesh(new THREE.CylinderGeometry(7.28, 7.28, 0.7, 28), stupaGoldMat);
  lotusBand.position.y = 4.85;
  stupaGroup.add(lotusBand);

  // Golden Harmika Cube with Buddha Wisdom Eyes on all 4 sides
  const harmika = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.8, 4.4), [
    harmikaMat,
    harmikaMat,
    stupaGoldMat,
    stupaGoldMat,
    harmikaMat,
    harmikaMat,
  ]);
  harmika.position.y = 12.8;
  harmika.castShadow = true;
  stupaGroup.add(harmika);

  // 13-Step Tapered Golden Spire (Chhatravali)
  for (let step = 0; step < 8; step++) {
    const r = 2.1 - step * 0.21;
    const tier = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r, 0.65, 16), stupaGoldMat);
    tier.position.y = 14.5 + step * 0.65;
    stupaGroup.add(tier);
  }

  // Crimson canopy umbrella & golden finial pinnacle
  const umbrella = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, 0.35, 16), stupaCrimsonMat);
  umbrella.position.y = 20.1;
  stupaGroup.add(umbrella);

  const pinnacle = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.4, 12), stupaGoldMat);
  pinnacle.position.y = 21.4;
  stupaGroup.add(pinnacle);

  // Radiating Prayer Flag Strings from Stupa Spire down to 8 plaza posts
  const spireAnchor = new THREE.Vector3(0, 19.6, 0);
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI * 2) / 8;
    const outerX = Math.cos(ang) * 12.2;
    const outerZ = Math.sin(ang) * 12.2;
    const flagStr = buildPrayerFlagLine(
      spireAnchor,
      new THREE.Vector3(outerX, 2.2, outerZ),
      1.6,
      14,
      prayerFlagMats
    );
    stupaGroup.add(flagStr);
  }

  stupaGroup.position.set(36, 0, 36);
  scene.add(stupaGroup);
  colliders.push({
    box: new THREE.Box3(new THREE.Vector3(24.5, 0, 24.5), new THREE.Vector3(47.5, 22, 47.5)),
    type: 'building',
  });

  // Carved Shrine Doorway Portal on Boudhanath West Plinth
  const stupaDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.2, 3.0), stupaCrimsonMat);
  stupaDoorFrame.position.set(24.7, 1.6, 36);
  scene.add(stupaDoorFrame);
  registerBuildingEntrance({
    id: 'boudhanath_stupa',
    name: 'Boudhanath Inner Sanctum',
    subtitle: 'Sacred Prayer Wheels & Golden Altar',
    district: 'Kathmandu Durbar & Thamel',
    interiorType: 'boudha_sanctum',
    doorPos: { x: 22.8, z: 36 },
    exitHeading: -Math.PI / 2,
    isLandmark: true,
  });

  // --- B. DHARAHARA (BHIMSEN TOWER) (Northwest Central Square: x=-36, z=36) ---
  const dharaharaGroup = new THREE.Group();
  const dhPedestal = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 7.2, 4.5, 8), stupaCrimsonMat);
  dhPedestal.position.y = 2.25;
  dhPedestal.castShadow = true;
  dharaharaGroup.add(dhPedestal);

  const dhShaft = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.6, 46, 20), whitewashMat);
  dhShaft.position.y = 27.5;
  dhShaft.castShadow = true;
  dharaharaGroup.add(dhShaft);

  // Decorative architectural story rings along Dharahara shaft
  [12, 22, 32, 42].forEach((ry) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.2 - ry * 0.025, 0.25, 8, 20), stupaCrimsonMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ry;
    dharaharaGroup.add(ring);
  });

  // Iconic Circular Viewing Balcony
  const balcony = new THREE.Mesh(new THREE.CylinderGeometry(4.9, 4.2, 1.4, 20), whitewashMat);
  balcony.position.y = 45.5;
  dharaharaGroup.add(balcony);

  const balconyRail = new THREE.Mesh(new THREE.TorusGeometry(4.85, 0.18, 8, 24), stupaGoldMat);
  balconyRail.rotation.x = Math.PI / 2;
  balconyRail.position.y = 46.8;
  dharaharaGroup.add(balconyRail);

  // Cupola Dome & Brass Spire
  const dhDome = new THREE.Mesh(new THREE.SphereGeometry(2.8, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), whitewashMat);
  dhDome.position.y = 50.5;
  dharaharaGroup.add(dhDome);

  const dhSpire = new THREE.Mesh(new THREE.ConeGeometry(0.4, 5.2, 12), stupaGoldMat);
  dhSpire.position.y = 55.6;
  dharaharaGroup.add(dhSpire);

  const dhBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffd166 }));
  dhBeacon.position.y = 58.3;
  dharaharaGroup.add(dhBeacon);

  dharaharaGroup.position.set(-36, 0, 36);
  scene.add(dharaharaGroup);
  colliders.push({
    box: new THREE.Box3(new THREE.Vector3(-42.5, 0, 29.5), new THREE.Vector3(-29.5, 58, 42.5)),
    type: 'building',
  });

  // Dharahara East Archway Entrance -> 9th Floor Observation Deck
  const dhDoor = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.2, 2.4), stupaGoldMat);
  dhDoor.position.set(-29.2, 1.6, 36);
  scene.add(dhDoor);
  registerBuildingEntrance({
    id: 'dharahara_tower',
    name: 'Dharahara Observation Deck',
    subtitle: '9th Floor Himalayan Telescope Gallery',
    district: 'Kathmandu Durbar & Thamel',
    interiorType: 'dharahara_deck',
    doorPos: { x: -27.5, z: 36 },
    exitHeading: Math.PI / 2,
    isLandmark: true,
  });

  // --- B2. SINGHA DURBAR (FEDERAL PALACE OF NEPAL) (Southwest Central Square: x=-36, z=-36) ---
  const singhaGroup = new THREE.Group();
  const palaceCreamMat = new THREE.MeshStandardMaterial({ color: 0xf8f6f0, roughness: 0.58, metalness: 0.06 });
  const palaceRoofMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.52, metalness: 0.35 });
  const palaceWinMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0xffe4a0,
    emissiveIntensity: 0.32,
    roughness: 0.18,
    metalness: 0.65,
  });

  // Sweeping Neoclassical Stone Plinth & Steps
  const sdPlinth = new THREE.Mesh(new THREE.BoxGeometry(28, 1.4, 20), palaceCreamMat);
  sdPlinth.position.y = 0.7;
  sdPlinth.receiveShadow = true;
  singhaGroup.add(sdPlinth);

  // Main Neoclassical 2-Story Palace Wing
  const sdBody = new THREE.Mesh(new THREE.BoxGeometry(25.5, 11.5, 16.5), palaceCreamMat);
  sdBody.position.y = 7.15;
  sdBody.castShadow = true;
  sdBody.receiveShadow = true;
  singhaGroup.add(sdBody);

  // Front Portico Cornice & Triangular Pediment (Facing +Z toward main boulevard)
  const sdPorticoRoof = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.9, 4.4), palaceCreamMat);
  sdPorticoRoof.position.set(0, 12.6, 9.5);
  singhaGroup.add(sdPorticoRoof);

  const sdPediment = new THREE.Mesh(new THREE.ConeGeometry(7.2, 3.2, 3), palaceCreamMat);
  sdPediment.rotation.y = Math.PI / 2;
  sdPediment.scale.set(0.28, 1, 1.1);
  sdPediment.position.set(0, 14.5, 10.6);
  singhaGroup.add(sdPediment);

  const sdEmblem = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.2, 16), stupaGoldMat);
  sdEmblem.rotation.x = Math.PI / 2;
  sdEmblem.position.set(0, 14.1, 11.2);
  singhaGroup.add(sdEmblem);

  // 6 Grand Corinthian Portico Columns
  [-5.2, -3.1, -1.05, 1.05, 3.1, 5.2].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 11.2, 12), palaceCreamMat);
    col.position.set(cx, 6.8, 10.8);
    col.castShadow = true;
    singhaGroup.add(col);
    const colCap = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.4, 1.0), stupaGoldMat);
    colCap.position.set(cx, 12.2, 10.8);
    singhaGroup.add(colCap);
  });

  // Grand Arched Front Doorway & Illuminated Palace Windows
  const sdDoor = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.4, 0.5), new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.6 }));
  sdDoor.position.set(0, 3.6, 8.35);
  singhaGroup.add(sdDoor);

  [-9.8, -7.2, 7.2, 9.8].forEach((wx) => {
    [4.6, 9.2].forEach((wy) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 0.25), palaceWinMat);
      win.position.set(wx, wy, 8.32);
      singhaGroup.add(win);
    });
  });

  // Mansard Roof & Central Rooftop Cupola Dome + Nepal Flag
  const sdRoof = new THREE.Mesh(new THREE.BoxGeometry(26.2, 1.2, 17.2), palaceRoofMat);
  sdRoof.position.y = 13.5;
  singhaGroup.add(sdRoof);

  const sdDome = new THREE.Mesh(new THREE.SphereGeometry(3.4, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), palaceRoofMat);
  sdDome.position.y = 14.1;
  singhaGroup.add(sdDome);

  const sdFlag = buildNepalFlagpole(nepalFlagTex, 6.5);
  sdFlag.position.set(0, 17.2, 0);
  singhaGroup.add(sdFlag);

  singhaGroup.position.set(-36, 0, -36);
  scene.add(singhaGroup);
  colliders.push({
    box: new THREE.Box3(new THREE.Vector3(-50, 0, -46), new THREE.Vector3(-22, 18, -24.5)),
    type: 'building',
  });
  registerBuildingEntrance({
    id: 'singha_durbar',
    name: 'Singha Durbar Palace',
    subtitle: 'Federal Assembly Hall & Nepali Leaders',
    district: 'Kathmandu Durbar & Thamel',
    interiorType: 'singha_durbar',
    doorPos: { x: -36, z: -22.5 },
    exitHeading: 0,
    isLandmark: true,
  });

  // --- B3. KATHMANDU DURBAR HERITAGE PALACE (55-Window Newari Palace: x=36, z=-36) ---
  const durbarGroup = new THREE.Group();
  const durbarBrickMat = new THREE.MeshStandardMaterial({ color: 0x992e1e, roughness: 0.78, metalness: 0.08 });
  const durbarWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b1c0e, roughness: 0.72, metalness: 0.1 });
  const durbarRoofMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.42, metalness: 0.48 });

  // Stepped Stone Courtyard Plinth
  const dbPlinth = new THREE.Mesh(new THREE.BoxGeometry(24, 1.2, 17), new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.88 }));
  dbPlinth.position.y = 0.6;
  durbarGroup.add(dbPlinth);

  // Main Red-Brick Newari Palace Facade
  const dbMain = new THREE.Mesh(new THREE.BoxGeometry(21, 9.6, 13.5), durbarBrickMat);
  dbMain.position.y = 6.0;
  dbMain.castShadow = true;
  dbMain.receiveShadow = true;
  durbarGroup.add(dbMain);

  // Iconic Projecting Carved Timber 55-Window Gallery (Ankhi Jhyal)
  const galleryBeam = new THREE.Mesh(new THREE.BoxGeometry(21.8, 2.8, 14.8), durbarWoodMat);
  galleryBeam.position.y = 8.4;
  galleryBeam.castShadow = true;
  durbarGroup.add(galleryBeam);

  // Warm illuminated lattice window panes along the 55-window gallery
  for (let gx = -9.2; gx <= 9.2; gx += 2.3) {
    const lattice = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.7, 0.25), palaceWinMat);
    lattice.position.set(gx, 8.4, 7.45);
    durbarGroup.add(lattice);
  }

  // Overhanging Multi-Tier Pagoda Roof & Golden Gajur Spires
  const dbRoof1 = new THREE.Mesh(new THREE.BoxGeometry(24.2, 0.9, 17.5), durbarRoofMat);
  dbRoof1.position.y = 11.2;
  dbRoof1.castShadow = true;
  durbarGroup.add(dbRoof1);

  const dbUpperTower = new THREE.Mesh(new THREE.BoxGeometry(11.5, 4.2, 8.2), durbarBrickMat);
  dbUpperTower.position.y = 13.6;
  durbarGroup.add(dbUpperTower);

  const dbRoof2 = new THREE.Mesh(new THREE.ConeGeometry(9.6, 3.6, 4), durbarRoofMat);
  dbRoof2.rotation.y = Math.PI / 4;
  dbRoof2.position.y = 17.5;
  durbarGroup.add(dbRoof2);

  const dbGajur = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.6, 10), stupaGoldMat);
  dbGajur.position.y = 20.5;
  durbarGroup.add(dbGajur);

  // Golden Gate Entrance (Lu Dhwakha) & Guardian Lion Pedestals
  const goldenGate = new THREE.Mesh(new THREE.BoxGeometry(3.8, 4.2, 0.8), stupaGoldMat);
  goldenGate.position.set(0, 3.2, 6.85);
  durbarGroup.add(goldenGate);

  [-2.8, 2.8].forEach((lx) => {
    const lionPed = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.8, 1.5), new THREE.MeshStandardMaterial({ color: 0xa8a29e, roughness: 0.8 }));
    lionPed.position.set(lx, 1.5, 8.4);
    durbarGroup.add(lionPed);
  });

  durbarGroup.position.set(36, 0, -36);
  scene.add(durbarGroup);
  colliders.push({
    box: new THREE.Box3(new THREE.Vector3(24, 0, -45), new THREE.Vector3(48, 20, -27)),
    type: 'building',
  });
  registerBuildingEntrance({
    id: 'durbar_palace',
    name: 'Durbar Heritage Palace',
    subtitle: '55-Window Museum & Royal Throne Hall',
    district: 'Kathmandu Durbar & Thamel',
    interiorType: 'durbar_palace',
    doorPos: { x: 36, z: -24.8 },
    exitHeading: 0,
    isLandmark: true,
  });

  // --- C. CENTRAL KATHMANDU NEWARI PAGODA TORANA ARCH (Overhead spanning x=0, z=0) ---
  const archGroup = new THREE.Group();
  const timberMat = new THREE.MeshStandardMaterial({ color: 0x3f1d12, roughness: 0.7, metalness: 0.12 });
  const crimsonLacquerMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42, metalness: 0.25 });
  const pagodaRoofMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.45, metalness: 0.35 });
  const stonePedMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.85 });

  // Side pillars placed wide outside street curb lines (x = -13.5 and +13.5)
  [-13.5, 13.5].forEach((px) => {
    const stoneFoot = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 4.0), stonePedMat);
    stoneFoot.position.set(px, 1.1, 0);
    stoneFoot.castShadow = true;
    archGroup.add(stoneFoot);

    const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 8.6, 2.8), crimsonLacquerMat);
    pillar.position.set(px, 6.2, 0);
    pillar.castShadow = true;
    archGroup.add(pillar);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.6, 3.05), stupaGoldMat);
    trim.position.set(px, 9.6, 0);
    archGroup.add(trim);
  });

  // Carved timber crossbeam (Height: 9.8m — clear headroom for supercars!)
  const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(29.5, 1.8, 3.6), timberMat);
  crossBeam.position.set(0, 10.2, 0);
  crossBeam.castShadow = true;
  archGroup.add(crossBeam);

  // Golden Torana relief panel
  const toranaStrip = new THREE.Mesh(new THREE.BoxGeometry(25, 0.55, 3.85), stupaGoldMat);
  toranaStrip.position.set(0, 10.2, 0);
  archGroup.add(toranaStrip);

  // Tier 1 Sloping Pagoda Eave Roof
  const archRoof1 = new THREE.Mesh(new THREE.BoxGeometry(32.5, 0.7, 6.2), pagodaRoofMat);
  archRoof1.position.set(0, 11.5, 0);
  archRoof1.castShadow = true;
  archGroup.add(archRoof1);

  // Tier 2 Upper Pagoda Crest
  const archUpperWall = new THREE.Mesh(new THREE.BoxGeometry(16, 1.6, 3.2), crimsonLacquerMat);
  archUpperWall.position.set(0, 12.6, 0);
  archGroup.add(archUpperWall);

  const archRoof2 = new THREE.Mesh(new THREE.BoxGeometry(19.5, 0.65, 4.8), pagodaRoofMat);
  archRoof2.position.set(0, 13.7, 0);
  archGroup.add(archRoof2);

  // 3 Golden Gajur Finials along Pagoda Arch Crest
  [-5.5, 0, 5.5].forEach((gx) => {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.8, 10), stupaGoldMat);
    fin.position.set(gx, 14.8, 0);
    archGroup.add(fin);
  });

  scene.add(archGroup);

  // --- D. NEPAL NATIONAL FLAGPOLES AT KEY LANDMARKS ---
  const flagLocations = [
    { x: 16, z: 18, rotY: 0.3 },
    { x: -16, z: 18, rotY: -0.3 },
    { x: 184, z: -25, rotY: 0.8 }, // Pokhara Lakeside
    { x: 14, z: 155, rotY: 0.2 },  // Nagarkot Viewpoint
  ];
  flagLocations.forEach((fl) => {
    const fp = buildNepalFlagpole(nepalFlagTex, 15);
    fp.position.set(fl.x, 0, fl.z);
    fp.rotation.y = fl.rotY;
    scene.add(fp);
  });

  // ==========================================
  // 6. POKHARA PHEWA LAKE & TAL BARAHI ISLAND PAGODA (EAST)
  // ==========================================
  const waterGeo = new THREE.PlaneGeometry(240, MAP_SIZE + 260);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x0c749c,
    roughness: 0.14,
    metalness: 0.78,
    transparent: true,
    opacity: 0.9,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(HALF_MAP + 75, -0.38, 0);
  scene.add(waterMesh);

  // Stone Lakeside Promenade Edge along Phewa Shore (x = 209)
  const promenadeMat = new THREE.MeshStandardMaterial({ color: 0x8c8275, roughness: 0.85 });
  const promenade = new THREE.Mesh(new THREE.BoxGeometry(5, 0.4, MAP_SIZE - 40), promenadeMat);
  promenade.position.set(211, 0.1, 0);
  promenade.receiveShadow = true;
  scene.add(promenade);

  // Tal Barahi Island Pagoda in the middle of Phewa Lake!
  const islandGroup = new THREE.Group();
  const islandBase = new THREE.Mesh(
    new THREE.CylinderGeometry(11.5, 13.5, 2.2, 16),
    new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.9 })
  );
  islandBase.position.y = 0.6;
  islandGroup.add(islandBase);

  const islandGrass = new THREE.Mesh(
    new THREE.CylinderGeometry(10.8, 11.2, 0.35, 16),
    new THREE.MeshStandardMaterial({ color: 0x2f6841, roughness: 0.88 })
  );
  islandGrass.position.y = 1.75;
  islandGroup.add(islandGrass);

  const talBarahiTemple = buildPagodaTemple(1.15);
  talBarahiTemple.position.y = 1.85;
  islandGroup.add(talBarahiTemple);

  // Two small trees on Tal Barahi Island
  const islTree1 = buildHimalayanTree(true);
  islTree1.scale.setScalar(0.8);
  islTree1.position.set(-6.5, 1.8, 4.5);
  islandGroup.add(islTree1);

  const islTree2 = buildHimalayanTree(false);
  islTree2.scale.setScalar(0.85);
  islTree2.position.set(6.8, 1.8, -4.0);
  islandGroup.add(islTree2);

  islandGroup.position.set(234, 0, -45);
  scene.add(islandGroup);

  // Colorful Pokhara Wooden Doonga Boats moored near Phewa Lakeside!
  const boatColors = [0x0284c7, 0xeab308, 0xdc143c, 0x16a34a, 0xf97316];
  boatColors.forEach((bCol, idx) => {
    const boat = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: bCol, roughness: 0.65, metalness: 0.1 });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 4.6), hullMat);
    hull.position.y = 0.15;
    boat.add(hull);

    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.12, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 })
    );
    bench.position.set(0, 0.42, 0);
    boat.add(bench);

    boat.position.set(218 + (idx % 2) * 3.5, -0.32, 30 + idx * 14);
    boat.rotation.y = Math.PI / 2 + (idx - 2) * 0.14;
    scene.add(boat);
  });

  // --- E. POKHARA LAKESIDE HERITAGE CAFE & HIMALAYAN SUPERCAR SHOWROOM ---
  // Pokhara Lakeside Heritage Cafe (x=176, z=12)
  const cafeGroup = new THREE.Group();
  const cafeTimberMat = new THREE.MeshStandardMaterial({ color: 0x5c341d, roughness: 0.72 });
  const cafeWallMat = new THREE.MeshStandardMaterial({ color: 0xf4e8d6, roughness: 0.76 });
  const cafeGlassMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0xffd28a,
    emissiveIntensity: 0.55,
    roughness: 0.15,
    metalness: 0.5,
  });

  const cafeDeck = new THREE.Mesh(new THREE.BoxGeometry(15, 0.7, 13), cafeTimberMat);
  cafeDeck.position.y = 0.35;
  cafeGroup.add(cafeDeck);

  const cafeBody = new THREE.Mesh(new THREE.BoxGeometry(12.5, 5.4, 10.5), cafeWallMat);
  cafeBody.position.y = 3.4;
  cafeBody.castShadow = true;
  cafeGroup.add(cafeBody);

  const cafeWindows = new THREE.Mesh(new THREE.BoxGeometry(12.8, 2.4, 7.2), cafeGlassMat);
  cafeWindows.position.y = 3.2;
  cafeGroup.add(cafeWindows);

  const cafeRoof = new THREE.Mesh(new THREE.ConeGeometry(10.8, 3.4, 4), pagodaRoofMat);
  cafeRoof.rotation.y = Math.PI / 4;
  cafeRoof.position.y = 7.7;
  cafeRoof.castShadow = true;
  cafeGroup.add(cafeRoof);

  // Hanging Lakeside Lanterns along cafe eaves
  [-4.5, 0, 4.5].forEach((lz) => {
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), lampGlowMat);
    lantern.position.set(-6.9, 5.2, lz);
    cafeGroup.add(lantern);
  });

  cafeGroup.position.set(176, 0, 12);
  scene.add(cafeGroup);
  colliders.push({
    box: new THREE.Box3(new THREE.Vector3(168.5, 0, 5.5), new THREE.Vector3(183.5, 9, 18.5)),
    type: 'building',
  });
  registerBuildingEntrance({
    id: 'pokhara_cafe',
    name: 'Pokhara Lakeside Cafe',
    subtitle: 'Phewa View Masala Chiya & Lounge',
    district: 'Pokhara Lakeside & Phewa',
    interiorType: 'pokhara_cafe',
    doorPos: { x: 166.8, z: 12 },
    exitHeading: -Math.PI / 2,
    isLandmark: true,
  });

  // Himalayan Supercar Showroom & Garage (x=176, z=-46)
  const showroomGroup = new THREE.Group();
  const showSteelMat = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.3, metalness: 0.8 });
  const showGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    emissive: 0x0284c7,
    emissiveIntensity: 0.28,
    roughness: 0.08,
    metalness: 0.65,
    transparent: true,
    opacity: 0.78,
  });

  const showBody = new THREE.Mesh(new THREE.BoxGeometry(16, 7.2, 16), showSteelMat);
  showBody.position.y = 3.6;
  showBody.castShadow = true;
  showroomGroup.add(showBody);

  const showGlassFront = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.2, 12.6), showGlassMat);
  showGlassFront.position.set(-8.02, 3.0, 0);
  showroomGroup.add(showGlassFront);

  const showTrim = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.55, 16.5), new THREE.MeshBasicMaterial({ color: 0x00e5ff }));
  showTrim.position.y = 7.3;
  showroomGroup.add(showTrim);

  showroomGroup.position.set(176, 0, -46);
  scene.add(showroomGroup);
  colliders.push({
    box: new THREE.Box3(new THREE.Vector3(168, 0, -54), new THREE.Vector3(184, 8, -38)),
    type: 'building',
  });
  registerBuildingEntrance({
    id: 'customs_showroom',
    name: 'Himalayan Supercar Showroom',
    subtitle: 'Concept Hypercar Turntable & Customs',
    district: 'Pokhara Lakeside & Phewa',
    interiorType: 'customs_showroom',
    doorPos: { x: 166.2, z: -46 },
    exitHeading: -Math.PI / 2,
    isLandmark: true,
  });

  // ==========================================
  // 7. KATHMANDU / PATAN / BHAKTAPUR DETAILED CITY BLOCKS (ALL ENTERABLE!)
  // ==========================================
  const buildingPalette = [0xffffff, 0xf5e9dc, 0xe8d5c4, 0xdbe4ee, 0xf2dfd3];
  const terracottaRoofMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.65, metalness: 0.12 });
  const corniceWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b1f12, roughness: 0.78 });
  const shopfrontGlassMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0xffd180,
    emissiveIntensity: 0.45,
    roughness: 0.2,
    metalness: 0.5,
  });
  const awningCrimsonMat = new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.65 });
  const tankMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.35 });
  const solarMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.18, metalness: 0.75 });

  const nepaliBuildingNames = [
    'Thamel Heritage Tea House',
    'Patan Craft Courtyard',
    'Bhaktapur Woodcraft Gallery',
    'Durbar Marg Residence',
    'New Road Emporium',
    'Asan Spice Bazaar House',
    'Jhamsikhel Loft & Cafe',
    'Lazimpat Garden Villa',
    'Swayambhu Art Studio',
    'Pulchowk Heritage Lodge',
    'Kirtipur Brick Mansion',
    'Boudha Silk House',
  ];

  const blockOffsetsX = [-105, -35, 35, 105];
  const blockOffsetsZ = [-105, -35, 35, 105];

  const windowTexBrick = createSkyscraperTexture('terracotta');
  const windowTexStucco = createSkyscraperTexture('stucco');
  const windowTexModern = createSkyscraperTexture('modern');
  const windowTexList = [windowTexBrick, windowTexStucco, windowTexModern];

  // Nepal Roadside Billboards
  const billboardTex1 = createBillboardTexture('VISIT NEPAL', 'HIMALAYAN SUPERCAR 4K', '#dc143c');
  const billboardTex2 = createBillboardTexture('SAGARMATHA 8848M', 'KATHMANDU VALLEY DRIFT', '#f59e0b');
  const billboardTex3 = createBillboardTexture('POKHARA LAKESIDE', 'PHEWA TURBO CIRCUIT', '#0ea5e9');
  const billboardTexList = [billboardTex1, billboardTex2, billboardTex3];

  let billboardCounter = 0;
  let cityBuildingIndex = 0;

  // Deterministic pseudo-random helper so Kathmandu's skyline looks clean and repeatable
  let seed = 8848;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  blockOffsetsX.forEach((bx) => {
    blockOffsetsZ.forEach((bz) => {
      // Keep central Durbar/Stupa/Dharahara/Singha Durbar plaza clear
      if (Math.abs(bx) < 50 && Math.abs(bz) < 50) return;

      const clusterCount = 2 + Math.floor(nextRand() * 2);
      for (let c = 0; c < clusterCount; c++) {
        const subX = bx + (nextRand() - 0.5) * 26;
        const subZ = bz + (nextRand() - 0.5) * 26;
        const width = 15 + nextRand() * 13;
        const depth = 15 + nextRand() * 13;
        // Mid-rise Kathmandu valley architecture (18m to 48m so the Himalayas soar magnificently above!)
        const height = 18 + nextRand() * 34;

        const texIdx = Math.floor(nextRand() * windowTexList.length);
        const winTex = windowTexList[texIdx];
        const bColor = buildingPalette[Math.floor(nextRand() * buildingPalette.length)];
        const isTraditional = texIdx === 0;

        const bMat = new THREE.MeshStandardMaterial({
          color: bColor,
          roughness: isTraditional ? 0.72 : 0.42,
          metalness: isTraditional ? 0.1 : 0.45,
          map: winTex,
        });

        const building = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), bMat);
        building.position.set(subX, height / 2, subZ);
        building.castShadow = true;
        building.receiveShadow = true;
        scene.add(building);

        // FINE ARCHITECTURAL DETAILING:
        // 1. Ground-floor Shopfront Arcade, Glowing Glass & Carved Awning Canopy (+Z facade)
        const shopGlass = new THREE.Mesh(
          new THREE.BoxGeometry(width * 0.72, 3.1, 0.25),
          shopfrontGlassMat
        );
        shopGlass.position.set(subX, 1.7, subZ + depth / 2 + 0.08);
        scene.add(shopGlass);

        const awning = new THREE.Mesh(
          new THREE.BoxGeometry(width * 0.86, 0.32, 1.8),
          isTraditional ? corniceWoodMat : awningCrimsonMat
        );
        awning.position.set(subX, 3.65, subZ + depth / 2 + 0.85);
        awning.rotation.x = 0.18;
        scene.add(awning);

        // Carved wooden doorway frame at street level
        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 0.35), corniceWoodMat);
        doorFrame.position.set(subX, 1.6, subZ + depth / 2 + 0.14);
        scene.add(doorFrame);

        // 2. Projecting Newari Ankhi Jhyal Carved Balconies & Timber Cornice Band
        const balconyFloorY = Math.min(height - 5, 9.5);
        const balconyDeck = new THREE.Mesh(
          new THREE.BoxGeometry(width * 0.65, 0.35, 1.45),
          corniceWoodMat
        );
        balconyDeck.position.set(subX, balconyFloorY, subZ + depth / 2 + 0.68);
        scene.add(balconyDeck);

        const balconyRailBar = new THREE.Mesh(
          new THREE.BoxGeometry(width * 0.65, 0.95, 0.16),
          corniceWoodMat
        );
        balconyRailBar.position.set(subX, balconyFloorY + 0.55, subZ + depth / 2 + 1.32);
        scene.add(balconyRailBar);

        if (isTraditional) {
          // Traditional Newari overhanging sloping terracotta roof & carved timber cornice
          const cornice = new THREE.Mesh(
            new THREE.BoxGeometry(width + 1.8, 0.75, depth + 1.8),
            corniceWoodMat
          );
          cornice.position.set(subX, height + 0.35, subZ);
          scene.add(cornice);

          const roofRadius = Math.max(width, depth) * 0.78;
          const pitchedRoof = new THREE.Mesh(
            new THREE.ConeGeometry(roofRadius, 4.4, 4),
            terracottaRoofMat
          );
          pitchedRoof.rotation.y = Math.PI / 4;
          pitchedRoof.position.set(subX, height + 2.85, subZ);
          pitchedRoof.castShadow = true;
          scene.add(pitchedRoof);
        } else {
          // Warm crimson/gold Kathmandu parapet rooftop terrace + iconic Kathmandu water tank & solar panel
          const parapet = new THREE.Mesh(
            new THREE.BoxGeometry(width + 0.6, 1.0, depth + 0.6),
            texIdx === 1 ? stupaCrimsonMat : stupaGoldMat
          );
          parapet.position.set(subX, height + 0.5, subZ);
          scene.add(parapet);

          const waterTank = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.9, 10), tankMat);
          waterTank.position.set(subX - width * 0.25, height + 1.9, subZ - depth * 0.2);
          scene.add(waterTank);

          const solarPanel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 2.0), solarMat);
          solarPanel.position.set(subX + width * 0.2, height + 1.5, subZ + depth * 0.15);
          solarPanel.rotation.x = 0.35;
          scene.add(solarPanel);
        }

        // Register EVERY city building as an enterable walk-in Thamel/Kathmandu interior!
        const bName = nepaliBuildingNames[cityBuildingIndex % nepaliBuildingNames.length];
        cityBuildingIndex++;
        registerBuildingEntrance({
          id: `city_building_${cityBuildingIndex}`,
          name: bName,
          subtitle: 'Step Inside Traditional Nepali Tea Room',
          district: subX > 80 ? 'Pokhara Lakeside & Phewa' : 'Kathmandu Durbar & Thamel',
          interiorType: 'thamel_house',
          doorPos: { x: subX, z: subZ + depth / 2 + 1.9 },
          exitHeading: 0,
          isLandmark: false,
        });

        // Nepal Roadside Billboards attached to selected facades
        if (billboardCounter < 8 && height > 22 && nextRand() > 0.5) {
          const bbTex = billboardTexList[billboardCounter % billboardTexList.length];
          const bbMat = new THREE.MeshBasicMaterial({ map: bbTex });
          const bbMesh = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), bbMat);
          bbMesh.position.set(subX, 14.5, subZ + depth / 2 + 0.25);
          scene.add(bbMesh);
          billboardCounter++;
        }

        colliders.push({ box: new THREE.Box3().setFromObject(building), type: 'building' });
      }
    });
  });

  // ==========================================
  // 8. HIMALAYAN PINE & LALI GURANS (RHODODENDRON) GROVES
  // ==========================================
  const treePositions = [
    // Phewa Lakeside Promenade trees
    { x: 185, z: -130, rhodo: true },
    { x: 185, z: -85, rhodo: false },
    { x: 185, z: -10, rhodo: true },
    { x: 185, z: 45, rhodo: false },
    { x: 185, z: 105, rhodo: true },
    { x: 185, z: 155, rhodo: false },
    // Nagarkot Ridge pine & rhododendron grove
    { x: -130, z: 222, rhodo: false },
    { x: -75, z: 222, rhodo: true },
    { x: -25, z: 224, rhodo: false },
    { x: 30, z: 224, rhodo: true },
    { x: 85, z: 222, rhodo: false },
    { x: 140, z: 222, rhodo: true },
    // Kathmandu Central Plaza accent trees
    { x: 22, z: -22, rhodo: true },
    { x: -22, z: -22, rhodo: true },
    { x: 52, z: 18, rhodo: false },
    { x: -52, z: 18, rhodo: false },
    // Prithvi Highway scenic border trees
    { x: -95, z: -222, rhodo: false },
    { x: -35, z: -222, rhodo: true },
    { x: 40, z: -222, rhodo: false },
    { x: 105, z: -222, rhodo: true },
  ];

  treePositions.forEach((tp, i) => {
    const tree = buildHimalayanTree(tp.rhodo);
    const scale = 0.9 + (i % 4) * 0.14;
    tree.scale.setScalar(scale);
    tree.position.set(tp.x, 0, tp.z);
    tree.rotation.y = i * 1.1;
    scene.add(tree);
  });

  // ==========================================
  // 9. BIRGUNJ DRY PORT & FREIGHT CONTAINERS (WEST)
  // ==========================================
  const containerColors = [0xb91c1c, 0x1d4ed8, 0xd97706, 0x15803d, 0x7c2d12];
  const containerGeo = new THREE.BoxGeometry(12, 4.5, 5);

  const containerCoords = [
    { x: -160, z: 20 },
    { x: -175, z: 20 },
    { x: -160, z: 28 },
    { x: -175, z: 28 },
    { x: -168, z: 24, stack: true },
    { x: -150, z: -70 },
    { x: -165, z: -70 },
    { x: -150, z: -78 },
    { x: -180, z: -50 },
    { x: -195, z: -50 },
    { x: -188, z: -50, stack: true },
  ];

  containerCoords.forEach((cc, idx) => {
    const cColor = containerColors[idx % containerColors.length];
    const cMat = new THREE.MeshStandardMaterial({ color: cColor, roughness: 0.6, metalness: 0.3 });
    const cMesh = new THREE.Mesh(containerGeo, cMat);
    const yPos = cc.stack ? 6.75 : 2.25;
    cMesh.position.set(cc.x, yPos, cc.z);
    cMesh.castShadow = true;
    cMesh.receiveShadow = true;
    scene.add(cMesh);

    colliders.push({ box: new THREE.Box3().setFromObject(cMesh), type: 'container' });
  });

  // Dry Port Cargo Cranes
  [-170, -190].forEach((cx, idx) => {
    const craneGroup = new THREE.Group();
    const towerMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.72, roughness: 0.3 });

    const tower = new THREE.Mesh(new THREE.BoxGeometry(4, 38, 4), towerMat);
    tower.position.y = 19;
    craneGroup.add(tower);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(30, 3, 3), towerMat);
    arm.position.set(8, 36, 0);
    craneGroup.add(arm);

    craneGroup.position.set(cx, 0, idx === 0 ? 70 : -100);
    scene.add(craneGroup);
  });

  // ==========================================
  // 10. STUNT RAMPS (HIMALAYAN GOLD & CRIMSON CHEVRONS)
  // ==========================================
  STUNT_RAMPS.forEach((rampData) => {
    const rampGroup = new THREE.Group();
    const RAMP_WIDTH = 10;
    const RAMP_LENGTH = 18;
    const RAMP_HEIGHT = 4.2;

    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(RAMP_LENGTH, 0);
    shape.lineTo(RAMP_LENGTH, RAMP_HEIGHT);
    shape.closePath();

    const rampGeo = new THREE.ExtrudeGeometry(shape, { depth: RAMP_WIDTH, bevelEnabled: false });
    rampGeo.center();

    const rampMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      metalness: 0.65,
      roughness: 0.38,
    });
    const rampMesh = new THREE.Mesh(rampGeo, rampMat);
    rampMesh.position.y = RAMP_HEIGHT / 2;
    rampMesh.castShadow = true;
    rampMesh.receiveShadow = true;
    rampGroup.add(rampMesh);

    const arrowMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    for (let a = -5; a <= 5; a += 3.5) {
      const arrow = new THREE.Mesh(new THREE.BoxGeometry(2, 0.1, 1.2), arrowMat);
      arrow.position.set(a, 1.5 + (a + 5) * 0.22, 0);
      arrow.rotation.z = Math.atan2(RAMP_HEIGHT, RAMP_LENGTH);
      rampGroup.add(arrow);
    }

    rampGroup.position.set(rampData.x, 0, rampData.z);
    rampGroup.rotation.y = rampData.rotation;
    scene.add(rampGroup);
    rampMeshes.push(rampGroup);
  });

  // ==========================================
  // 11. NEPAL HIGHWAY SPEED TRAP RADAR GANTRIES
  // ==========================================
  SPEED_TRAPS.forEach((trap) => {
    const gantry = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.55, roughness: 0.35 });
    const flashMat = new THREE.MeshBasicMaterial({ color: 0xdc143c });

    const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 8), frameMat);
    postL.position.set(-9, 4, 0);
    gantry.add(postL);

    const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 8), frameMat);
    postR.position.set(9, 4, 0);
    gantry.add(postR);

    const beam = new THREE.Mesh(new THREE.BoxGeometry(18.5, 0.85, 0.85), frameMat);
    beam.position.set(0, 7.8, 0);
    gantry.add(beam);

    const cameraBox = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.25, 1.2), flashMat);
    cameraBox.position.set(0, 7.8, 0);
    gantry.add(cameraBox);

    gantry.position.set(trap.x, 0, trap.z);
    scene.add(gantry);
  });

  // ==========================================
  // 12. GOLDEN HIMALAYAN MANDALA COLLECTIBLES
  // ==========================================
  INITIAL_CUBES.forEach((pos, idx) => {
    const cubeGroup = new THREE.Group();
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.12, 10, 24),
      new THREE.MeshStandardMaterial({
        color: 0xf5c542,
        emissive: 0xd97706,
        emissiveIntensity: 0.45,
        metalness: 0.9,
        roughness: 0.18,
      })
    );
    cubeGroup.add(outerRing);

    const innerCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.MeshBasicMaterial({ color: 0xdc143c })
    );
    cubeGroup.add(innerCore);

    cubeGroup.position.set(pos.x, pos.y + 0.8, pos.z);
    scene.add(cubeGroup);

    cubeMeshes.push({
      id: idx + 1,
      x: pos.x,
      y: pos.y + 0.8,
      z: pos.z,
      collected: false,
      mesh: cubeGroup,
    });
  });

  // ==========================================
  // 13. GRAND PRIX CIRCUIT CHECKPOINT GATES & FINISH ARCHES
  // ==========================================
  const gpPillarMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.3,
    metalness: 0.7,
  });
  const gpBannerMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.88,
  });
  const gpFinishMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.92,
  });
  const gpBeaconMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });

  CIRCUIT_CHECKPOINTS.forEach((cp, idx) => {
    const ringGroup = new THREE.Group();
    const isFinish = idx === CIRCUIT_CHECKPOINTS.length - 1;

    // Ground glowing racing ring
    const ringGeo = new THREE.TorusGeometry(cp.radius / 2, 0.38, 12, 32);
    const ringMesh = new THREE.Mesh(ringGeo, isFinish ? gpFinishMat : gpBannerMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = 0.42;
    ringGroup.add(ringMesh);

    // Tall vertical Grand Prix sky beacon cylinder so drivers spot checkpoints from far away
    const beaconMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 2.2, 26, 14, 1, true),
      gpBeaconMat
    );
    beaconMesh.position.y = 13;
    ringGroup.add(beaconMesh);

    // Overhead Grand Prix Gantry Arch straddling the road
    [-7.2, 7.2].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 6.6, 10), gpPillarMat);
      post.position.set(px, 3.3, 0);
      ringGroup.add(post);
    });
    const crossbar = new THREE.Mesh(
      new THREE.BoxGeometry(15.2, 0.95, 0.55),
      isFinish ? gpFinishMat : gpBannerMat
    );
    crossbar.position.set(0, 6.4, 0);
    ringGroup.add(crossbar);

    // Orient arch toward the next checkpoint
    const nextCp = CIRCUIT_CHECKPOINTS[(idx + 1) % CIRCUIT_CHECKPOINTS.length];
    ringGroup.rotation.y = Math.atan2(nextCp.x - cp.x, nextCp.z - cp.z);

    ringGroup.position.set(cp.x, 0, cp.z);
    scene.add(ringGroup);
    checkpointMeshes.push(ringGroup);
  });

  // ==========================================
  // 14. NATURAL VALLEY PERIMETER GUARDRAILS & PHYSICS BOUNDS
  // ==========================================
  // Subtle roadside stone parapet guardrails instead of floating wireframe box walls
  const guardrailMat = new THREE.MeshStandardMaterial({ color: 0xa8a29e, roughness: 0.85, metalness: 0.05 });
  const invisibleBarrierMat = new THREE.MeshBasicMaterial({ visible: false });
  const BARRIER_HEIGHT = 12;

  const borders = [
    { x: 0, z: HALF_MAP, w: MAP_SIZE, d: 2 },
    { x: 0, z: -HALF_MAP, w: MAP_SIZE, d: 2 },
    { x: HALF_MAP, z: 0, w: 2, d: MAP_SIZE },
    { x: -HALF_MAP, z: 0, w: 2, d: MAP_SIZE },
  ];

  borders.forEach((b) => {
    // Low natural roadside stone retaining wall
    const curbWall = new THREE.Mesh(new THREE.BoxGeometry(b.w, 1.0, b.d), guardrailMat);
    curbWall.position.set(b.x, 0.5, b.z);
    scene.add(curbWall);

    // Invisible physics boundary collider keeping vehicles inside the 500x500m valley
    const colliderWall = new THREE.Mesh(new THREE.BoxGeometry(b.w, BARRIER_HEIGHT, b.d), invisibleBarrierMat);
    colliderWall.position.set(b.x, BARRIER_HEIGHT / 2, b.z);
    scene.add(colliderWall);
    colliders.push({ box: new THREE.Box3().setFromObject(colliderWall), type: 'barrier' });
  });

  return {
    colliders,
    checkpointMeshes,
    cubeMeshes,
    rampMeshes,
    waterMesh,
    roadMaterials: [roadMat, groundMat],
    buildingEntrances,
    entranceMarkers,
  };
}
