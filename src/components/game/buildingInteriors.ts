/**
 * Walk-In 3D Building Interiors for Apex Horizon: Nepal.
 * Builds 7 richly furnished, culturally authentic 3D Nepali interiors isolated off-map
 * at y = 0 (x = 1100..1700) and toggled visible only when the player steps inside,
 * keeping exterior city FPS completely unaffected even on Low-End graphics.
 */

import * as THREE from 'three';
import {
  BuildingInteriorType,
  CharacterId,
  InteriorHotspot,
  getCharacterProfile,
} from './gameTypes';
import { buildNpcCharacterMesh } from './characterAvatar';
import { createNepalFlagTexture, createBuddhaEyesTexture } from './proceduralTextures';

export interface AnimatedNpcRig {
  mesh: THREE.Group;
  baseY: number;
  baseRotY: number;
  phase: number;
}

export interface InteriorDefinition {
  type: BuildingInteriorType;
  group: THREE.Group;
  origin: THREE.Vector3;
  spawnPos: { x: number; z: number; heading: number };
  exitMatPos: { x: number; z: number };
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  animatedProps: THREE.Object3D[];
  animatedNpcs: AnimatedNpcRig[];
  hotspots: InteriorHotspot[];
}

export interface InteriorsController {
  rootGroup: THREE.Group;
  interiors: Record<BuildingInteriorType, InteriorDefinition>;
  setActiveInterior: (type: BuildingInteriorType | null) => InteriorDefinition | null;
  update: (delta: number, elapsed: number) => void;
}

/**
 * Generates a vibrant panoramic Himalayan snow-peak & Phewa Lake sky backdrop mural
 * for interior observation deck & cafe windows.
 */
function createHimalayanVistaTexture(withLake: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Clear Himalayan sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 170);
    sky.addColorStop(0, '#0f2952');
    sky.addColorStop(0.55, '#3b82c4');
    sky.addColorStop(1, '#fde6c4');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1024, 256);

    // Distant snow-capped Himalayan jagged peaks
    ctx.beginPath();
    ctx.moveTo(0, 175);
    const peaks = [
      [80, 95], [150, 130], [240, 62], [320, 125], [420, 48], [510, 115],
      [600, 56], [690, 122], [790, 68], [890, 118], [970, 82], [1024, 140],
    ];
    peaks.forEach(([px, py]) => ctx.lineTo(px, py));
    ctx.lineTo(1024, 185);
    ctx.lineTo(0, 185);
    ctx.closePath();
    ctx.fillStyle = '#e2edf8';
    ctx.fill();

    // Shaded alpine mountain flanks
    ctx.beginPath();
    ctx.moveTo(0, 185);
    peaks.forEach(([px, py], i) => {
      ctx.lineTo(px + 12, py + 38 + (i % 2) * 14);
    });
    ctx.lineTo(1024, 195);
    ctx.lineTo(0, 195);
    ctx.closePath();
    ctx.fillStyle = '#2d4a60';
    ctx.fill();

    // Foreground valley hills or turquoise Phewa lake
    ctx.fillStyle = withLake ? '#0e7490' : '#244230';
    ctx.fillRect(0, 182, 1024, 74);

    if (withLake) {
      // Shimmering snow reflections on Phewa Lake
      ctx.fillStyle = 'rgba(248, 250, 252, 0.25)';
      for (let i = 0; i < 18; i++) {
        ctx.fillRect(40 + i * 54, 198 + (i % 3) * 14, 34, 4);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a warm patterned Nepali/Tibetan woven floor carpet texture.
 */
function createNepaliCarpetTexture(primaryHex: string, borderHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = primaryHex;
    ctx.fillRect(0, 0, 256, 256);

    // Ornate gold border frame
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, 228, 228);
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, 196, 196);

    // Central mandala medallion
    ctx.fillStyle = borderHex;
    ctx.beginPath();
    ctx.arc(128, 128, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = primaryHex;
    ctx.beginPath();
    ctx.arc(128, 128, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(128, 128, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the glowing golden-emerald Exit Doorway & Floor Mat on the south wall (+Z) of any room.
 */
function addExitDoorway(group: THREE.Group, roomDepth: number, wallHeight: number): { x: number; z: number } {
  const zDoor = roomDepth / 2 - 0.15;
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x3b1f12, roughness: 0.7 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf5c542,
    metalness: 0.85,
    roughness: 0.25,
    emissive: 0x92400e,
    emissiveIntensity: 0.25,
  });
  const exitGlowMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });

  // Double carved doorway panel
  const doorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, Math.min(3.3, wallHeight - 0.8), 0.18),
    frameMat
  );
  doorPanel.position.set(0, Math.min(3.3, wallHeight - 0.8) / 2, zDoor);
  group.add(doorPanel);

  // Brass door handles
  [-0.25, 0.25].forEach((hx) => {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.24), goldMat);
    handle.position.set(hx, 1.35, zDoor - 0.06);
    group.add(handle);
  });

  // Glowing EXIT header bar above door
  const exitSign = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.32, 0.12), exitGlowMat);
  exitSign.position.set(0, Math.min(3.3, wallHeight - 0.8) + 0.32, zDoor - 0.08);
  group.add(exitSign);

  // Glowing floor exit welcome mat
  const matMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.04, 1.4),
    new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.48 })
  );
  matMesh.position.set(0, 0.03, zDoor - 1.0);
  group.add(matMesh);

  return { x: 0, z: zDoor - 1.0 };
}

/**
 * Helper to construct a fully enclosed room shell (floor, ceiling, 4 walls, interior lights).
 */
function createRoomShell(
  group: THREE.Group,
  width: number,
  depth: number,
  height: number,
  floorMat: THREE.Material,
  wallMat: THREE.Material,
  ceilingMat: THREE.Material,
  lightColor = 0xfff1d6,
  lightIntensity = 2.6
) {
  // Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Ceiling
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = height;
  group.add(ceiling);

  // 4 Walls
  const northWall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.35), wallMat);
  northWall.position.set(0, height / 2, -depth / 2);
  group.add(northWall);

  const southWall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.35), wallMat);
  southWall.position.set(0, height / 2, depth / 2);
  group.add(southWall);

  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, height, depth), wallMat);
  westWall.position.set(-width / 2, height / 2, 0);
  group.add(westWall);

  const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, height, depth), wallMat);
  eastWall.position.set(width / 2, height / 2, 0);
  group.add(eastWall);

  // Warm interior illumination (toggled off with parent group when outside!)
  const mainLight = new THREE.PointLight(lightColor, lightIntensity, Math.max(width, depth) * 1.9, 1.15);
  mainLight.position.set(0, height - 1.0, 0);
  group.add(mainLight);

  const fillLight = new THREE.PointLight(0xffffff, lightIntensity * 0.55, Math.max(width, depth) * 1.6, 1.3);
  fillLight.position.set(0, height * 0.65, -depth * 0.25);
  group.add(fillLight);
}

export function buildBuildingInteriors(scene: THREE.Scene): InteriorsController {
  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  const nepalFlagTex = createNepalFlagTexture();
  const buddhaEyesTex = createBuddhaEyesTexture();
  const mountainVistaTex = createHimalayanVistaTexture(false);
  const lakeVistaTex = createHimalayanVistaTexture(true);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c542, metalness: 0.88, roughness: 0.22 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b1f12, roughness: 0.72, metalness: 0.08 });
  const warmWoodMat = new THREE.MeshStandardMaterial({ color: 0x6b3e24, roughness: 0.68, metalness: 0.06 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf3efe8, roughness: 0.3, metalness: 0.08 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.72, metalness: 0.05 });
  const greenBenchMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.65, metalness: 0.08 });
  const brickWallMat = new THREE.MeshStandardMaterial({ color: 0x8f3424, roughness: 0.82, metalness: 0.04 });
  const creamWallMat = new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.8, metalness: 0.04 });
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xffdf8e });

  const flagBannerMat = new THREE.MeshStandardMaterial({
    map: nepalFlagTex,
    transparent: true,
    alphaTest: 0.15,
    side: THREE.DoubleSide,
    roughness: 0.6,
  });

  const interiors = {} as Record<BuildingInteriorType, InteriorDefinition>;
  let activeType: BuildingInteriorType | null = null;

  const addHotspotRing = (group: THREE.Group, lx: number, lz: number, colorHex = 0xf5c542) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.52, 0.72, 24),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(lx, 0.035, lz);
    group.add(ring);
  };

  const registerRoom = (
    type: BuildingInteriorType,
    idx: number,
    width: number,
    depth: number,
    height: number,
    builder: (
      group: THREE.Group,
      animatedProps: THREE.Object3D[],
      animatedNpcs: AnimatedNpcRig[],
      hotspots: InteriorHotspot[],
      origin: THREE.Vector3
    ) => void
  ) => {
    const origin = new THREE.Vector3(1100 + idx * 110, 0, 0);
    const group = new THREE.Group();
    group.position.copy(origin);
    group.visible = false; // Hidden when outside city for max FPS

    const animatedProps: THREE.Object3D[] = [];
    const animatedNpcs: AnimatedNpcRig[] = [];
    const hotspots: InteriorHotspot[] = [];
    builder(group, animatedProps, animatedNpcs, hotspots, origin);
    const localExit = addExitDoorway(group, depth, height);

    rootGroup.add(group);
    interiors[type] = {
      type,
      group,
      origin,
      spawnPos: { x: origin.x, z: origin.z + depth / 2 - 3.2, heading: Math.PI }, // Facing north into room
      exitMatPos: { x: origin.x + localExit.x, z: origin.z + localExit.z },
      bounds: {
        minX: origin.x - width / 2 + 1.1,
        maxX: origin.x + width / 2 - 1.1,
        minZ: origin.z - depth / 2 + 1.1,
        maxZ: origin.z + depth / 2 - 1.0,
      },
      animatedProps,
      animatedNpcs,
      hotspots,
    };
  };

  // =========================================================================
  // 1. SINGHA DURBAR — FEDERAL ASSEMBLY HALL (All 12 Nepali Political Figures!)
  // =========================================================================
  registerRoom('singha_durbar', 0, 24, 22, 8.5, (g, anim, npcs, hotspots, origin) => {
    createRoomShell(g, 24, 22, 8.5, marbleMat, creamWallMat, creamWallMat, 0xfff5e0, 3.0);

    // Grand crimson ceremonial aisle carpet
    const carpetTex = createNepaliCarpetTexture('#881337', '#f5c542');
    const carpet = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 18.5),
      new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.82 })
    );
    carpet.rotation.x = -Math.PI / 2;
    carpet.position.set(0, 0.02, 0.5);
    g.add(carpet);

    // Neoclassical Corinthian Columns along East & West sides
    [-9.2, 9.2].forEach((cx) => {
      [-7.5, -2.5, 2.5, 7.5].forEach((cz) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 7.8, 12), marbleMat);
        col.position.set(cx, 3.9, cz);
        g.add(col);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 1.15), goldMat);
        cap.position.set(cx, 7.9, cz);
        g.add(cap);
      });
    });

    // Raised Federal Rostrum & Speaker Podium at North end
    const dais = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.65, 4.2), darkWoodMat);
    dais.position.set(0, 0.325, -8.2);
    g.add(dais);

    const podium = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.35, 0.9), warmWoodMat);
    podium.position.set(0, 1.32, -6.9);
    g.add(podium);

    const emblemDisk = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.14, 20), goldMat);
    emblemDisk.rotation.x = Math.PI / 2;
    emblemDisk.position.set(0, 4.7, -10.75);
    g.add(emblemDisk);

    // Twin Nepal National Flags flanking the rostrum
    [-3.6, 3.6].forEach((fx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 4.4, 8), goldMat);
      pole.position.set(fx, 2.85, -9.4);
      g.add(pole);

      const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.1), flagBannerMat);
      flag.position.set(fx + (fx < 0 ? 0.9 : -0.9), 3.8, -9.35);
      g.add(flag);
    });

    // Parliamentary Leather Benches & Desks (Left & Right wings)
    [-5.8, 5.8].forEach((bx) => {
      [-3.5, 0.5, 4.5].forEach((bz) => {
        const desk = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.9, 0.75), warmWoodMat);
        desk.position.set(bx, 0.45, bz);
        g.add(desk);

        const bench = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.65, 0.65), greenBenchMat);
        bench.position.set(bx, 0.325, bz + 0.95);
        g.add(bench);
      });
    });

    // Grand Brass Crystal Chandelier overhead
    const chandelier = new THREE.Group();
    const chRing = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.09, 10, 24), goldMat);
    chRing.rotation.x = Math.PI / 2;
    chandelier.add(chRing);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), lampGlowMat);
      bulb.position.set(Math.cos(a) * 2.1, 0.16, Math.sin(a) * 2.1);
      chandelier.add(bulb);
    }
    chandelier.position.set(0, 6.7, -1.0);
    g.add(chandelier);
    anim.push(chandelier);

    // Respectful Cross-Party Nepali Political Leaders standing in the Assembly Hall (All 12 Leaders!)
    const npcPlacements: {
      id: CharacterId;
      x: number;
      z: number;
      rotY: number;
      quote: string;
    }[] = [
      {
        id: 'balen_shah',
        x: -2.6,
        z: -4.8,
        rotY: 0.35,
        quote:
          'Namaste! Welcome to Singha Durbar. We are preserving Kathmandu Valley heritage, expanding clean walkways, and building modern smart-city infrastructure for every citizen.',
      },
      {
        id: 'kp_oli',
        x: 2.6,
        z: -4.8,
        rotY: -0.35,
        quote:
          'Namaste! Prosperous Nepal, Happy Nepali—from fast-track Himalayan expressways to cross-border connectivity, national development moves forward at full speed.',
      },
      {
        id: 'prachanda',
        x: -2.8,
        z: -1.8,
        rotY: 0.55,
        quote:
          'Abhivadan & Namaste! Federal inclusion, social justice, and sustainable economic progress unite the mountains, hills, and Terai into one strong republic.',
      },
      {
        id: 'sher_bahadur_deuba',
        x: 2.8,
        z: -1.8,
        rotY: -0.55,
        quote:
          'Jai Nepal & Namaste! Constitutional democracy, parliamentary dialogue, and rule of law remain the enduring foundation of our nation.',
      },
      {
        id: 'rabi_lamichhane',
        x: -2.8,
        z: 1.4,
        rotY: 0.65,
        quote:
          'Namaste! Transparent digital governance, rapid public service delivery, and accountability to citizens are driving a new era in Nepali public life.',
      },
      {
        id: 'gagan_thapa',
        x: 2.8,
        z: 1.4,
        rotY: -0.65,
        quote:
          'Namaste! Empowering Nepal’s youth with technology, entrepreneurship, quality healthcare, and domestic jobs is our highest generational mission.',
      },
      {
        id: 'harka_sampang',
        x: -2.8,
        z: 4.4,
        rotY: 0.75,
        quote:
          'Namaste! Shramdaan—hands-on community labor, planting trees across our hills, and bringing clean Himalayan water to every household builds real self-reliance!',
      },
      {
        id: 'bidya_bhandari',
        x: 0.0,
        z: -7.5,
        rotY: 0,
        quote:
          'Namaste! Upholding national unity, constitutional dignity, environmental conservation of our Himalayas, and equal representation inspires all generations of Nepal.',
      },
      {
        id: 'madhav_nepal',
        x: -7.6,
        z: -2.2,
        rotY: 1.35,
        quote:
          'Namaste! Collaborative statesmanship, balanced foreign policy, and sustainable hydropower and tourism growth strengthen Nepal’s standing in the world.',
      },
      {
        id: 'baburam_bhattarai',
        x: 7.6,
        z: -2.2,
        rotY: -1.35,
        quote:
          'Namaste! Structural economic transformation, modern urban planning, and science-led education are essential to leapfrog Nepal into a high-growth economy.',
      },
      {
        id: 'rajendra_lingden',
        x: -7.6,
        z: 2.0,
        rotY: 1.35,
        quote:
          'Namaste! Protecting Nepal’s timeless cultural identity, sacred heritage sites, and zero-tolerance integrity in public office keeps our nation proud.',
      },
      {
        id: 'upendra_yadav',
        x: 7.6,
        z: 2.0,
        rotY: -1.35,
        quote:
          'Namaste! Equal federal representation, agricultural modernization across the Terai-Madhesh, and inclusive national harmony strengthen every province.',
      },
      {
        id: 'ys_jagan',
        x: -7.6,
        z: -6.0,
        rotY: 0.95,
        quote:
          'Namaskaram & Namaste! Direct welfare delivery, grassroots education & healthcare reform, and modern infrastructure empower every household.',
      },
      {
        id: 'chandrababu_naidu',
        x: 7.6,
        z: -6.0,
        rotY: -0.95,
        quote:
          'Namaskaram & Namaste! Visionary technology corridors, world-class expressways, and innovation-driven governance create next-generation smart cities.',
      },
    ];

    npcPlacements.forEach((p, idx) => {
      const profile = getCharacterProfile(p.id);
      const npc = buildNpcCharacterMesh(profile);
      const baseY = p.id === 'bidya_bhandari' ? 0.65 : 0;
      npc.position.set(p.x, baseY, p.z);
      npc.rotation.y = p.rotY;
      g.add(npc);
      npcs.push({ mesh: npc, baseY, baseRotY: p.rotY, phase: idx * 0.85 });

      addHotspotRing(g, p.x, p.z, 0xf5c542);
      hotspots.push({
        id: `npc_${p.id}`,
        title: profile.name,
        subtitle: `${profile.role} • ${profile.attireLabel}`,
        actionLabel: `Talk to ${profile.shortName}`,
        x: origin.x + p.x,
        z: origin.z + p.z,
        radius: 2.35,
        type: 'npc_leader',
        characterId: p.id,
        dialogueQuote: p.quote,
        rewardCash: 1500,
        rewardScore: 1000,
      });
    });

    // Speaker's Rostrum Podium Hotspot
    addHotspotRing(g, 0, -5.8, 0x38bdf8);
    hotspots.push({
      id: 'singha_rostrum',
      title: 'Federal Parliament Rostrum',
      subtitle: 'Step up to the central Speaker Podium',
      actionLabel: 'Deliver Civic Address',
      x: origin.x,
      z: origin.z - 5.8,
      radius: 2.1,
      type: 'rostrum',
      dialogueQuote:
        'You step up to the Federal Assembly Rostrum and deliver an inspiring address on clean transport, heritage preservation, and youth innovation across Nepal!',
      rewardCash: 2000,
      rewardScore: 1500,
    });
  });

  // =========================================================================
  // 2. BOUDHANATH INNER SANCTUM & PRAYER WHEEL HALL
  // =========================================================================
  registerRoom('boudha_sanctum', 1, 18, 18, 7.5, (g, anim, _npcs, hotspots, origin) => {
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x5c2c16, roughness: 0.72 });
    const saffronWallMat = new THREE.MeshStandardMaterial({ color: 0x7c1d1d, roughness: 0.78 });
    createRoomShell(g, 18, 18, 7.5, floorMat, saffronWallMat, darkWoodMat, 0xffd180, 2.8);

    // Central Golden Shrine Stupa Altar
    const altarBase = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.2, 1.3, 12), crimsonMat);
    altarBase.position.set(0, 0.65, -2.5);
    g.add(altarBase);

    const innerDome = new THREE.Mesh(new THREE.SphereGeometry(2.1, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), marbleMat);
    innerDome.position.set(0, 1.3, -2.5);
    g.add(innerDome);

    const innerHarmika = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 1.1, 1.5),
      new THREE.MeshStandardMaterial({ map: buddhaEyesTex, roughness: 0.3, metalness: 0.6 })
    );
    innerHarmika.position.set(0, 3.85, -2.5);
    g.add(innerHarmika);

    const innerSpire = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.2, 12), goldMat);
    innerSpire.position.set(0, 5.5, -2.5);
    g.add(innerSpire);

    // Animated Rotating Golden Prayer Wheels along East & West Walls
    [-7.8, 7.8].forEach((wx) => {
      for (let wz = -5; wz <= 5; wz += 2.5) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.05, 12), goldMat);
        wheel.position.set(wx, 1.35, wz);
        g.add(wheel);
        anim.push(wheel);
      }
    });

    // Warm Glowing Butter Lamps (Diyo) Row
    for (let lx = -3.6; lx <= 3.6; lx += 0.9) {
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.95, 10), goldMat);
      stand.position.set(lx, 0.475, 1.2);
      g.add(stand);

      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), lampGlowMat);
      flame.position.set(lx, 1.05, 1.2);
      g.add(flame);
    }

    // Prayer cushions
    [-3.2, 0, 3.2].forEach((cx) => {
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.2, 1.1), crimsonMat);
      cushion.position.set(cx, 0.1, 4.0);
      g.add(cushion);
    });

    addHotspotRing(g, 0, 1.8, 0xf5c542);
    hotspots.push({
      id: 'boudha_blessing',
      title: 'Boudhanath Butter Lamp & Prayer Wheel Altar',
      subtitle: 'Light a sacred butter lamp (Diyo) & spin the golden prayer wheels',
      actionLabel: 'Light Butter Lamp & Spin Wheels',
      x: origin.x,
      z: origin.z + 1.8,
      radius: 3.2,
      type: 'prayer_wheel',
      dialogueQuote:
        'You light a golden butter lamp and spin the copper prayer wheels. Peaceful Himalayan chimes echo through the stupa—restoring 100% Vehicle Health, Full Nitro, and Beast Energy!',
      rewardCash: 1200,
      rewardScore: 1800,
    });
  });

  // =========================================================================
  // 3. DHARAHARA 9TH FLOOR OBSERVATION DECK (Panoramic Himalayan Vista)
  // =========================================================================
  registerRoom('dharahara_deck', 2, 16, 16, 6.2, (g, anim, _npcs, hotspots, origin) => {
    const stoneFloorMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.55 });
    const vistaWallMat = new THREE.MeshBasicMaterial({ map: mountainVistaTex });
    createRoomShell(g, 16, 16, 6.2, stoneFloorMat, creamWallMat, creamWallMat, 0xeef6ff, 2.8);

    // Panoramic Himalayan Window Murals on North, East & West walls
    const northWindow = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 3.4), vistaWallMat);
    northWindow.position.set(0, 2.8, -7.75);
    g.add(northWindow);

    const westWindow = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 3.4), vistaWallMat);
    westWindow.rotation.y = Math.PI / 2;
    westWindow.position.set(-7.75, 2.8, 0);
    g.add(westWindow);

    const eastWindow = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 3.4), vistaWallMat);
    eastWindow.rotation.y = -Math.PI / 2;
    eastWindow.position.set(7.75, 2.8, 0);
    g.add(eastWindow);

    // Central Kathmandu Valley 3D Tabletop Diorama
    const table = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.1, 0.95, 20), darkWoodMat);
    table.position.set(0, 0.475, -0.5);
    g.add(table);

    const miniPeak = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.1, 6), marbleMat);
    miniPeak.position.set(0, 1.45, -1.2);
    g.add(miniPeak);

    const miniSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.3, 12), goldMat);
    miniSpire.position.set(0.6, 1.5, -0.1);
    g.add(miniSpire);
    anim.push(miniSpire);

    // Brass Observation Telescopes facing the Himalayas
    [-4.5, 0, 4.5].forEach((tx) => {
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.35, 10), goldMat);
      stand.position.set(tx, 0.68, -6.2);
      g.add(stand);

      const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.85, 12), goldMat);
      scope.rotation.x = Math.PI / 2 - 0.18;
      scope.position.set(tx, 1.4, -6.3);
      g.add(scope);
    });

    addHotspotRing(g, 0, -5.2, 0x38bdf8);
    hotspots.push({
      id: 'dharahara_telescope',
      title: 'Himalayan Brass Observation Telescope',
      subtitle: '360° panoramic view over Kathmandu Valley to Mount Everest (8,848.86m)',
      actionLabel: 'Look Through Telescope',
      x: origin.x,
      z: origin.z - 5.2,
      radius: 3.4,
      type: 'telescope',
      dialogueQuote:
        'Through the brass observation lens from the 9th-floor balcony of Bhimsen Stambha (Dharahara), you spot Swayambhunath, Boudhanath, Patan Durbar, and the glittering snow ridge of Sagarmatha!',
      rewardCash: 1000,
      rewardScore: 2000,
    });
  });

  // =========================================================================
  // 4. KATHMANDU DURBAR HERITAGE PALACE MUSEUM
  // =========================================================================
  registerRoom('durbar_palace', 3, 20, 18, 7.2, (g, anim, _npcs, hotspots, origin) => {
    const brickFloor = new THREE.MeshStandardMaterial({ color: 0x6c2d1f, roughness: 0.78 });
    createRoomShell(g, 20, 18, 7.2, brickFloor, brickWallMat, darkWoodMat, 0xffe4b5, 2.7);

    // Carved Newari Timber Pillars
    [-6.5, 6.5].forEach((px) => {
      [-5.2, 0, 5.2].forEach((pz) => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 6.9, 0.65), darkWoodMat);
        pillar.position.set(px, 3.45, pz);
        g.add(pillar);

        const bracket = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.45, 1.3), goldMat);
        bracket.position.set(px, 6.5, pz);
        g.add(bracket);
      });
    });

    // Royal Ceremonial Golden Canopy & Historic Throne at North Wall
    const throneStep = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.6, 3.6), crimsonMat);
    throneStep.position.set(0, 0.3, -6.2);
    g.add(throneStep);

    const throneChair = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 1.4), goldMat);
    throneChair.position.set(0, 1.7, -6.6);
    g.add(throneChair);

    const royalUmbrella = new THREE.Mesh(new THREE.ConeGeometry(2.4, 0.9, 12), goldMat);
    royalUmbrella.position.set(0, 4.4, -6.5);
    g.add(royalUmbrella);

    // Glass Heritage Artifact Display Cases (Ancient Crowns, Brass Vessels & Mandala Art)
    const caseGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      roughness: 0.08,
      transparent: true,
      opacity: 0.32,
    });
    [
      { x: -3.8, z: -1.5 },
      { x: 3.8, z: -1.5 },
      { x: -3.8, z: 3.0 },
      { x: 3.8, z: 3.0 },
    ].forEach((pos) => {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1.4), darkWoodMat);
      ped.position.set(pos.x, 0.55, pos.z);
      g.add(ped);

      const relic = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), goldMat);
      relic.position.set(pos.x, 1.55, pos.z);
      g.add(relic);
      anim.push(relic);

      const glassBox = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.15, 1.3), caseGlassMat);
      glassBox.position.set(pos.x, 1.65, pos.z);
      g.add(glassBox);
    });

    addHotspotRing(g, 0, -4.0, 0xf5c542);
    hotspots.push({
      id: 'durbar_throne',
      title: 'Hanuman Dhoka & 55-Window Royal Heritage Display',
      subtitle: 'Historic Malla & Shah era gilded craftsmanship & carved Newari timber',
      actionLabel: 'Inspect Royal Heritage Relics',
      x: origin.x,
      z: origin.z - 4.0,
      radius: 3.5,
      type: 'heritage_throne',
      dialogueQuote:
        'You examine the centuries-old Newari woodcarvings, gilded royal canopy, and sacred mandala artifacts preserved inside Kathmandu Durbar Square’s historic palace wing.',
      rewardCash: 2500,
      rewardScore: 1600,
    });
  });

  // =========================================================================
  // 5. POKHARA LAKESIDE HERITAGE CAFE & LOUNGE
  // =========================================================================
  registerRoom('pokhara_cafe', 4, 18, 16, 5.5, (g, _anim, _npcs, hotspots, origin) => {
    const timberFloor = new THREE.MeshStandardMaterial({ color: 0x784828, roughness: 0.65 });
    const cafeWall = new THREE.MeshStandardMaterial({ color: 0xefe3d0, roughness: 0.78 });
    createRoomShell(g, 18, 16, 5.5, timberFloor, cafeWall, darkWoodMat, 0xffdca8, 2.5);

    // Panoramic Phewa Lake & Annapurna Window View on North Wall
    const lakeWindow = new THREE.Mesh(
      new THREE.PlaneGeometry(14.5, 3.2),
      new THREE.MeshBasicMaterial({ map: lakeVistaTex })
    );
    lakeWindow.position.set(0, 2.7, -7.75);
    g.add(lakeWindow);

    // Himalayan Masala Chiya & Espresso Bar Counter (West Wall)
    const counter = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.15, 8.2), darkWoodMat);
    counter.position.set(-6.4, 0.575, -1.2);
    g.add(counter);

    const espressoMach = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 1.2), goldMat);
    espressoMach.position.set(-6.5, 1.45, -2.4);
    g.add(espressoMach);

    // Cozy Wooden Cafe Tables, Cushions & Warm Table Lanterns
    const tableSpots = [
      { x: -1.5, z: -3.2 },
      { x: 4.0, z: -3.2 },
      { x: -1.5, z: 1.8 },
      { x: 4.0, z: 1.8 },
    ];
    tableSpots.forEach((ts) => {
      const top = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.1, 16), warmWoodMat);
      top.position.set(ts.x, 0.85, ts.z);
      g.add(top);

      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 0.85, 10), darkWoodMat);
      leg.position.set(ts.x, 0.425, ts.z);
      g.add(leg);

      // Warm table lantern
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.28, 10), lampGlowMat);
      lantern.position.set(ts.x, 1.04, ts.z);
      g.add(lantern);

      // Chairs
      [-1.35, 1.35].forEach((ox) => {
        const chair = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.65), crimsonMat);
        chair.position.set(ts.x + ox, 0.28, ts.z);
        g.add(chair);
      });
    });

    addHotspotRing(g, -4.6, -1.2, 0x10b981);
    hotspots.push({
      id: 'pokhara_chiya_bar',
      title: 'Phewa Lakeside Masala Chiya & Momo Counter',
      subtitle: 'Fresh cardamom-ginger Nepali tea & hot steamed buff/veg momos',
      actionLabel: 'Order Masala Chiya & Momos',
      x: origin.x - 4.6,
      z: origin.z - 1.2,
      radius: 3.4,
      type: 'chiya_counter',
      dialogueQuote:
        'Freshly brewed Himalayan cardamom Masala Chiya and steaming Pokhara Lakeside momos served! Full Armor, 100% Vehicle Health, and 100% Nitro Boost recharged.',
      rewardCash: 800,
      rewardScore: 1200,
    });
  });

  // =========================================================================
  // 6. HIMALAYAN SUPERCAR SHOWROOM & CUSTOMS GARAGE
  // =========================================================================
  registerRoom('customs_showroom', 5, 22, 18, 6.8, (g, anim, _npcs, hotspots, origin) => {
    const showroomFloor = new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.22, metalness: 0.55 });
    const showroomWall = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55, metalness: 0.35 });
    createRoomShell(g, 22, 18, 6.8, showroomFloor, showroomWall, showroomWall, 0xdcf4ff, 3.0);

    // Overhead LED Light Strips
    [-5.5, 0, 5.5].forEach((lx) => {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 0.12, 13.5),
        new THREE.MeshBasicMaterial({ color: 0xe0f7ff })
      );
      strip.position.set(lx, 6.65, -0.5);
      g.add(strip);
    });

    // Rotating Center Supercar Display Turntable
    const turntable = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.5, 0.32, 32), marbleMat);
    deck.position.y = 0.16;
    turntable.add(deck);

    const deckRing = new THREE.Mesh(
      new THREE.TorusGeometry(4.35, 0.08, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0x00e5ff })
    );
    deckRing.rotation.x = Math.PI / 2;
    deckRing.position.y = 0.32;
    turntable.add(deckRing);

    // Sculpted Showcase Concept Hypercar on Turntable
    const conceptPaint = new THREE.MeshPhysicalMaterial({
      color: 0xf5c542,
      metalness: 0.9,
      roughness: 0.12,
      clearcoat: 1.0,
    });
    const conceptBody = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.52, 4.2), conceptPaint);
    conceptBody.position.y = 0.78;
    turntable.add(conceptBody);

    const conceptCabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.42, 1.9),
      new THREE.MeshPhysicalMaterial({ color: 0x090d16, roughness: 0.05, clearcoat: 1.0 })
    );
    conceptCabin.position.set(0, 1.18, -0.2);
    turntable.add(conceptCabin);

    const conceptWing = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, 0.4), showroomWall);
    conceptWing.position.set(0, 1.32, -1.9);
    turntable.add(conceptWing);

    turntable.position.set(0, 0, -2.0);
    g.add(turntable);
    anim.push(turntable);

    // Alloy Wheel Display Rack along West Wall & Paint Swatch Wall on East
    for (let i = 0; i < 4; i++) {
      const wheelDisp = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.14, 10, 20), goldMat);
      wheelDisp.rotation.y = Math.PI / 2;
      wheelDisp.position.set(-10.4, 2.2, -5.0 + i * 3.2);
      g.add(wheelDisp);
    }
    const swatchColors = [0xdc143c, 0xf5c542, 0x0ea5e9, 0x10b981, 0xf8fafc];
    swatchColors.forEach((sc, i) => {
      const swatch = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 1.6, 1.4),
        new THREE.MeshPhysicalMaterial({ color: sc, metalness: 0.85, roughness: 0.12, clearcoat: 1.0 })
      );
      swatch.position.set(10.6, 2.2, -5.2 + i * 2.5);
      g.add(swatch);
    });

    addHotspotRing(g, 0, 2.6, 0x00e5ff);
    hotspots.push({
      id: 'showroom_console',
      title: 'Himalayan Supercar Studio & Dyno Console',
      subtitle: 'Repaint clearcoat finishes, tune V10 boost & repair bodywork to 0% wear',
      actionLabel: 'Open Supercar Tuning Studio',
      x: origin.x,
      z: origin.z + 2.6,
      radius: 4.2,
      type: 'showroom_turntable',
      dialogueQuote:
        'Showroom technicians detailed your Apex Hypercar clearcoat to 0% scratch damage and unlocked the live Tuning & Paint Studio!',
      rewardCash: 1000,
      rewardScore: 1000,
    });
  });

  // =========================================================================
  // 7. KATHMANDU THAMEL HERITAGE RESIDENCE & TEA HOUSE (All Regular Buildings!)
  // =========================================================================
  registerRoom('thamel_house', 6, 16, 14, 5.2, (g, _anim, _npcs, hotspots, origin) => {
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x6b3e24, roughness: 0.72 });
    const plasterMat = new THREE.MeshStandardMaterial({ color: 0xf4ece1, roughness: 0.8 });
    createRoomShell(g, 16, 14, 5.2, floorMat, plasterMat, darkWoodMat, 0xffe0ad, 2.4);

    // Woven Tibetan Rug in the Center
    const rugTex = createNepaliCarpetTexture('#991b1b', '#eab308');
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 5.2),
      new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.88 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.02, -0.8);
    g.add(rug);

    // Low Carved Nepali Tea Table & Floor Cushions
    const lowTable = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 1.6), darkWoodMat);
    lowTable.position.set(0, 0.225, -0.8);
    g.add(lowTable);

    // Brass Singing Bowl & Tea Kettle on Table
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.16, 14), goldMat);
    bowl.position.set(-0.5, 0.53, -0.8);
    g.add(bowl);

    const pot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), goldMat);
    pot.position.set(0.45, 0.56, -0.8);
    g.add(pot);

    [-2.2, 2.2].forEach((cx) => {
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 1.4), crimsonMat);
      cushion.position.set(cx, 0.11, -0.8);
      g.add(cushion);
    });

    // Carved Wooden Bookcase & Wall Tapestry on North Wall
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.6, 0.65), darkWoodMat);
    shelf.position.set(-4.2, 1.3, -6.3);
    g.add(shelf);

    const tapestry = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.1), flagBannerMat);
    tapestry.position.set(2.8, 2.6, -6.78);
    g.add(tapestry);

    // Hanging Paper Lanterns
    [-3.2, 0, 3.2].forEach((lx) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6), darkWoodMat);
      cord.position.set(lx, 4.65, -0.8);
      g.add(cord);

      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), lampGlowMat);
      globe.position.set(lx, 3.95, -0.8);
      g.add(globe);
    });

    addHotspotRing(g, 0, 1.0, 0xf5c542);
    hotspots.push({
      id: 'thamel_singing_bowl',
      title: 'Himalayan Brass Singing Bowl & Chiya Table',
      subtitle: 'Strike the hand-hammered Tibetan singing bowl to rest & clear Police Heat',
      actionLabel: 'Ring Singing Bowl & Clear Heat',
      x: origin.x,
      z: origin.z + 1.0,
      radius: 3.0,
      type: 'singing_bowl',
      dialogueQuote:
        'A warm harmonic resonance fills the heritage tea room. All Police Wanted Heat is cleared and your driver focus is refreshed!',
      rewardCash: 600,
      rewardScore: 900,
    });
  });

  const setActiveInterior = (type: BuildingInteriorType | null): InteriorDefinition | null => {
    activeType = type;
    (Object.keys(interiors) as BuildingInteriorType[]).forEach((k) => {
      interiors[k].group.visible = k === type;
    });
    return type ? interiors[type] : null;
  };

  const update = (delta: number, elapsed: number) => {
    if (!activeType) return;
    const def = interiors[activeType];
    if (!def) return;
    def.animatedProps.forEach((prop, idx) => {
      prop.rotation.y += delta * (activeType === 'customs_showroom' ? 0.45 : 0.7 + (idx % 3) * 0.15);
      if (activeType === 'durbar_palace') {
        prop.position.y = 1.55 + Math.sin(elapsed * 2.2 + idx) * 0.06;
      }
    });
    // Subtle lifelike breathing & conversational head/torso turn for Nepali political figure NPCs
    def.animatedNpcs.forEach((npc) => {
      const breath = 1 + Math.sin(elapsed * 2.1 + npc.phase) * 0.012;
      npc.mesh.scale.set(1, breath, 1);
      npc.mesh.rotation.y = npc.baseRotY + Math.sin(elapsed * 0.85 + npc.phase) * 0.14;
    });
  };

  return {
    rootGroup,
    interiors,
    setActiveInterior,
    update,
  };
}
