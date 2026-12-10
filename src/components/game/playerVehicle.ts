/**
 * High-Graphics Photorealistic Sculpted Supercar for Apex Horizon: Nepal.
 * Features:
 * - Sculpted aerodynamic supercar body via beveled ExtrudeGeometry & widebody fender arches
 * - PBR clearcoat automotive paint (MeshPhysicalMaterial with clearcoat 1.0)
 * - Transparent louvered rear engine bay showcasing a detailed twin-turbo V10 engine
 * - Quad DRL signature LED projector headlights & full-width sculpted taillight bar
 * - Forged 10-spoke concave alloy rims with wider rear tires & incandescent Brembo rotors
 * - Functional racing cockpit with animated steering wheel, live telemetry screen & Nepali driver
 * - Animated dihedral butterfly doors, active hydraulic GT aero spoiler & Nepali license plate
 */

import * as THREE from 'three';
import { CarColorPreset, CharacterProfile, NEPALI_CHARACTERS } from './gameTypes';
import { buildSeatedDriverFigure } from './characterAvatar';
import {
  createCarbonFiberTexture,
  createContactShadowTexture,
  createNepaliLicensePlateTexture,
} from './proceduralTextures';

export interface VehicleParts {
  rootGroup: THREE.Group;
  chassisGroup: THREE.Group; // Roll and pitch are applied to this group
  bodyMaterial: THREE.MeshStandardMaterial;
  brakeRotorMaterials: THREE.MeshStandardMaterial[];
  taillightMaterial: THREE.MeshBasicMaterial;
  headlights: THREE.SpotLight[];
  exhaustFlames: THREE.Mesh[];
  steeringWheel: THREE.Group | null;
  digitalDashText: THREE.Mesh | null;
  digitalDashCanvas: HTMLCanvasElement | null;
  digitalDashTexture: THREE.CanvasTexture | null;
  wheels: THREE.Group[];
  frontLeftWheel: THREE.Group;
  frontRightWheel: THREE.Group;
  rearLeftWheel: THREE.Group;
  rearRightWheel: THREE.Group;
  contactShadowMesh: THREE.Mesh;
  underglowLight: THREE.PointLight;
  underglowMesh: THREE.Mesh;
  // Kinetic state tracking
  brakeHeat: number;
  chassisRoll: number;
  chassisPitch: number;
  // Animated Doors & Driver
  leftDoor: THREE.Group;
  rightDoor: THREE.Group;
  driverFigure: THREE.Group;
  setDriverCharacter: (profile: CharacterProfile) => void;
  doorOpenProgress: number;
  setDoorOpen: (progress: number) => void;
  setScratchDamage: (percent: number) => void;
  // Active Aerodynamics & Beast Transformation
  activeSpoilerGroup: THREE.Group;
  updateAeroSpoiler: (speedKmh: number, isBraking: boolean, isBeast: boolean, delta: number) => void;
  setBeastMode: (active: boolean) => void;
  applyDeformation: (impactPoint: THREE.Vector3, impactForce: number) => void;
  repairDeformation: () => void;
}

/**
 * Generates a high-contrast hexagonal grille / intake mesh canvas texture.
 */
function createGrilleMeshTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#07090d';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#252b36';
    ctx.lineWidth = 2.2;
    const step = 16;
    for (let y = 0; y < 128 + step; y += step) {
      for (let x = 0; x < 128 + step; x += step) {
        const ox = (Math.floor(y / step) % 2) * (step / 2);
        ctx.beginPath();
        ctx.moveTo(x + ox, y - 6);
        ctx.lineTo(x + ox + 6, y);
        ctx.lineTo(x + ox, y + 6);
        ctx.lineTo(x + ox - 6, y);
        ctx.closePath();
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1.5);
  return tex;
}

/**
 * Generates a subtle sidewall tire tread & branding ring texture.
 */
function createTireTreadTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#14161b';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = '#090b0f';
    ctx.lineWidth = 4;
    // Directional V-grooves
    for (let x = 0; x < 256; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 12, 64);
      ctx.lineTo(x, 128);
      ctx.stroke();
    }
    // Center rain channels
    ctx.fillStyle = '#07080b';
    ctx.fillRect(0, 38, 256, 7);
    ctx.fillRect(0, 82, 256, 7);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  return tex;
}

export function buildHighGraphicsPlayerCar(
  preset: CarColorPreset,
  initialCharacter: CharacterProfile = NEPALI_CHARACTERS[0]
): VehicleParts {
  const root = new THREE.Group();
  const chassis = new THREE.Group();
  root.add(chassis);

  // Common Procedural Textures
  const carbonTexture = createCarbonFiberTexture();
  const contactShadowTex = createContactShadowTexture();
  const grilleTexture = createGrilleMeshTexture();
  const tireTreadTex = createTireTreadTexture();

  // ==========================================
  // MATERIALS: PBR CLEARCOAT AUTOMOTIVE SHADERS
  // ==========================================
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(preset.bodyColor),
    metalness: preset.metalness ?? 0.86,
    roughness: preset.roughness ?? 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    reflectivity: 1.0,
  });

  const carbonMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a1e26,
    metalness: 0.5,
    roughness: 0.28,
    clearcoat: 0.75,
    clearcoatRoughness: 0.14,
    map: carbonTexture,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x070c14,
    metalness: 0.15,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.68,
  });

  const engineGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0c1420,
    metalness: 0.1,
    roughness: 0.05,
    transparent: true,
    opacity: 0.34,
  });

  const grilleMat = new THREE.MeshStandardMaterial({
    color: 0x161a22,
    map: grilleTexture,
    roughness: 0.65,
    metalness: 0.4,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    metalness: 0.96,
    roughness: 0.09,
  });

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x8ea2c8,
    metalness: 0.94,
    roughness: 0.18,
  });

  const forgedAlloyMat = new THREE.MeshStandardMaterial({
    color: 0xdbe3ee,
    metalness: 0.92,
    roughness: 0.16,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1c202a,
    metalness: 0.88,
    roughness: 0.24,
  });

  const caliperMat = new THREE.MeshStandardMaterial({
    color: 0xe61c24, // Brembo Red
    metalness: 0.65,
    roughness: 0.22,
  });

  const engineBlockMat = new THREE.MeshStandardMaterial({
    color: 0xbec6d2,
    metalness: 0.9,
    roughness: 0.26,
  });

  const valveCoverMat = new THREE.MeshStandardMaterial({
    color: 0xc81428, // Ferrari/Apex crimson cam covers
    metalness: 0.55,
    roughness: 0.3,
  });

  const goldFoilMat = new THREE.MeshStandardMaterial({
    color: 0xd4a638,
    metalness: 0.92,
    roughness: 0.28,
  });

  // Ceramic Brake Rotor with Dynamic Incandescent Glow support
  const rotorMaterials: THREE.MeshStandardMaterial[] = [];
  const createRotorMaterial = () => {
    const mat = new THREE.MeshStandardMaterial({
      color: 0x555b66,
      metalness: 0.88,
      roughness: 0.28,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    });
    rotorMaterials.push(mat);
    return mat;
  };

  const headlightDrlMat = new THREE.MeshBasicMaterial({ color: 0xe8fbff });
  const headlightAmberMat = new THREE.MeshBasicMaterial({ color: 0xffaa22 });
  const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff1633 });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x181b21,
    map: tireTreadTex,
    roughness: 0.86,
    metalness: 0.08,
  });

  // ==========================================
  // 1. SCULPTED AERODYNAMIC SUPERCAR BODY (ExtrudeGeometry)
  // ==========================================
  // Side-profile contour in (z, y) coordinates; rotated -90° around Y so +shapeX -> +Z (front)
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.12, 0.27); // Rear diffuser lip
  bodyShape.lineTo(-2.18, 0.62); // Rear fascia vertical edge
  bodyShape.quadraticCurveTo(-2.14, 0.80, -1.86, 0.82); // Rear ducktail deck
  bodyShape.lineTo(-0.92, 0.84); // Rear engine deck crest
  bodyShape.quadraticCurveTo(-0.55, 0.82, -0.35, 0.72); // Beltline behind cabin
  bodyShape.lineTo(0.85, 0.70); // Base of windshield / cowl
  bodyShape.quadraticCurveTo(1.52, 0.68, 2.02, 0.49); // Low aerodynamic nose slope
  bodyShape.quadraticCurveTo(2.24, 0.40, 2.22, 0.26); // Front nose apex
  bodyShape.lineTo(1.88, 0.23); // Front undertray
  bodyShape.lineTo(-1.82, 0.23); // Flat floor pan
  bodyShape.closePath();

  const bodyExtrudeGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.66,
    bevelEnabled: true,
    bevelThickness: 0.11,
    bevelSize: 0.065,
    bevelSegments: 4,
    curveSegments: 14,
  });
  bodyExtrudeGeo.translate(0, 0, -0.83);
  bodyExtrudeGeo.rotateY(-Math.PI / 2);
  bodyExtrudeGeo.computeVertexNormals();

  const tubMesh = new THREE.Mesh(bodyExtrudeGeo, bodyMat);
  tubMesh.castShadow = true;
  tubMesh.receiveShadow = true;
  chassis.add(tubMesh);

  // Sculpted Front Hood Center Ridge & Vent Cowl
  const hoodGeo = new THREE.BoxGeometry(1.42, 0.11, 1.28);
  const hoodMesh = new THREE.Mesh(hoodGeo, bodyMat);
  hoodMesh.position.set(0, 0.64, 1.38);
  hoodMesh.rotation.x = 0.13;
  hoodMesh.castShadow = true;
  chassis.add(hoodMesh);

  // Twin Sculpted Hood Heat-Extractor Ducts
  [-0.38, 0.38].forEach((vx) => {
    const hoodVent = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.46), grilleMat);
    hoodVent.position.set(vx, 0.695, 1.32);
    hoodVent.rotation.x = 0.13;
    chassis.add(hoodVent);
  });

  // Widebody Sculpted Fender Haunches (Front & Rear wheel arches)
  const archShape = new THREE.Shape();
  archShape.absarc(0, 0, 0.46, 0, Math.PI, false);
  archShape.absarc(0, 0, 0.37, Math.PI, 0, true);
  archShape.closePath();

  const archGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: 0.15,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 18,
  });
  archGeo.translate(0, 0, -0.075);
  archGeo.rotateY(-Math.PI / 2);

  [
    { x: 0.91, z: 1.32 },
    { x: -0.91, z: 1.32 },
    { x: 0.93, z: -1.32 },
    { x: -0.93, z: -1.32 },
  ].forEach((pos) => {
    const fenderFlare = new THREE.Mesh(archGeo, bodyMat);
    fenderFlare.position.set(pos.x, 0.36, pos.z);
    fenderFlare.castShadow = true;
    chassis.add(fenderFlare);

    // Inner dark wheel-well liner
    const liner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.41, 0.41, 0.36, 16, 1, false, 0, Math.PI),
      darkMetalMat
    );
    liner.rotation.z = Math.PI / 2;
    liner.rotation.x = -Math.PI / 2;
    liner.position.set(pos.x * 0.92, 0.36, pos.z);
    chassis.add(liner);
  });

  // Recessed Carbon Side Air-Intake Scoops (Mid-engine cooling ducts behind doors)
  [-0.93, 0.93].forEach((sx) => {
    const scoopFrame = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.36, 0.72), carbonMat);
    scoopFrame.position.set(sx, 0.56, -0.58);
    scoopFrame.rotation.y = sx > 0 ? 0.08 : -0.08;
    chassis.add(scoopFrame);

    const scoopMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.56), grilleMat);
    scoopMesh.position.set(sx * 0.98, 0.56, -0.52);
    chassis.add(scoopMesh);

    // Aero strake blade inside scoop
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.62), bodyMat);
    blade.position.set(sx, 0.57, -0.58);
    chassis.add(blade);
  });

  // ==========================================
  // 2. VISIBLE MID-MOUNTED TWIN-TURBO V10 ENGINE BAY
  // ==========================================
  const engineBayGroup = new THREE.Group();
  engineBayGroup.position.set(0, 0.68, -1.24);

  // Recessed engine bay floor with gold heat-shield foil
  const bayFloor = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.04, 1.15), goldFoilMat);
  bayFloor.position.y = -0.04;
  engineBayGroup.add(bayFloor);

  // V10 Aluminum Engine Block & Twin Intake Plenums
  const blockCore = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.86), engineBlockMat);
  blockCore.position.y = 0.06;
  engineBayGroup.add(blockCore);

  [-0.22, 0.22].forEach((bx) => {
    // Angled Crimson Valve Covers
    const camCover = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.82), valveCoverMat);
    camCover.position.set(bx, 0.15, 0);
    camCover.rotation.z = bx > 0 ? -0.35 : 0.35;
    engineBayGroup.add(camCover);

    // Individual velocity stack intake runners (5 per bank = V10!)
    for (let r = 0; r < 5; r++) {
      const runner = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.14, 8), chromeMat);
      runner.position.set(bx * 0.55, 0.21, -0.32 + r * 0.16);
      runner.rotation.z = bx > 0 ? 0.45 : -0.45;
      engineBayGroup.add(runner);
    }

    // Twin Turbo Snail Housings at rear of block
    const turbo = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.032, 8, 14), titaniumMat);
    turbo.position.set(bx * 1.1, 0.14, -0.46);
    turbo.rotation.y = Math.PI / 2;
    engineBayGroup.add(turbo);
  });

  // Carbon X-Brace strut bar over engine
  const brace1 = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.025, 1.08), carbonMat);
  brace1.position.set(0, 0.24, 0);
  brace1.rotation.y = 0.58;
  engineBayGroup.add(brace1);
  const brace2 = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.025, 1.08), carbonMat);
  brace2.position.set(0, 0.24, 0);
  brace2.rotation.y = -0.58;
  engineBayGroup.add(brace2);

  // Transparent Louvered Glass Rear Engine Cover
  const engineGlass = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.03, 1.18), engineGlassMat);
  engineGlass.position.set(0, 0.26, 0.02);
  engineGlass.rotation.x = -0.08;
  engineBayGroup.add(engineGlass);

  // Carbon glass slats / louvers
  for (let l = 0; l < 4; l++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.022, 0.055), carbonMat);
    slat.position.set(0, 0.29 - l * 0.015, 0.34 - l * 0.24);
    slat.rotation.x = 0.24;
    engineBayGroup.add(slat);
  }

  chassis.add(engineBayGroup);

  // ==========================================
  // 3. FRONT FASCIA, SPLITTER, GRILLE & QUAD EXHAUST
  // ==========================================
  // Front Lower Honeycomb Intake Grille
  const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.22, 0.08), grilleMat);
  frontGrille.position.set(0, 0.32, 2.21);
  chassis.add(frontGrille);

  // Nose Emblem Badge (Gold Apex Crest)
  const noseBadge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, 0.14), goldFoilMat);
  noseBadge.position.set(0, 0.51, 2.02);
  noseBadge.rotation.x = 0.25;
  chassis.add(noseBadge);

  // Aggressive Front Carbon Splitter & Dive Canards
  const splitterGeo = new THREE.BoxGeometry(2.0, 0.055, 0.72);
  const splitterMesh = new THREE.Mesh(splitterGeo, carbonMat);
  splitterMesh.position.set(0, 0.19, 2.16);
  splitterMesh.castShadow = true;
  chassis.add(splitterMesh);

  // Splitter Side Endplates & Vertical Aero Fins
  [-0.99, 0.99].forEach((x) => {
    const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.17, 0.52), carbonMat);
    endplate.position.set(x, 0.26, 2.14);
    chassis.add(endplate);
  });

  // Carbon Side Skirts with Rear Winglet
  [-0.96, 0.96].forEach((x) => {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.055, 2.35), carbonMat);
    skirt.position.set(x, 0.19, 0.02);
    chassis.add(skirt);

    const sideWinglet = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.28), carbonMat);
    sideWinglet.position.set(x * 1.03, 0.25, -0.88);
    chassis.add(sideWinglet);
  });

  // Rear Upper Mesh Exhaust Grille Panel
  const rearGrille = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.26, 0.06), grilleMat);
  rearGrille.position.set(0, 0.52, -2.18);
  chassis.add(rearGrille);

  // Rear Carbon Diffuser with 6 Vertical Venturi Strakes
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 0.62), carbonMat);
  diffuser.position.set(0, 0.21, -2.15);
  diffuser.rotation.x = 0.14;
  chassis.add(diffuser);

  [-0.72, -0.44, -0.15, 0.15, 0.44, 0.72].forEach((x) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.19, 0.54), carbonMat);
    fin.position.set(x, 0.22, -2.16);
    fin.rotation.x = 0.14;
    chassis.add(fin);
  });

  // Quad Titanium Exhaust Pipes (Burnt-blue titanium tips + dark inner bore)
  const exhaustInnerMat = new THREE.MeshBasicMaterial({ color: 0x06070a });
  [-0.36, -0.17, 0.17, 0.36].forEach((ex) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.26, 16), titaniumMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, 0.35, -2.17);
    chassis.add(pipe);

    const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.06, 14), exhaustInnerMat);
    bore.rotation.x = Math.PI / 2;
    bore.position.set(ex, 0.35, -2.28);
    chassis.add(bore);
  });

  // Authentic Nepali Bagmati License Plate (BA 01 PA 8848) on rear fascia
  const plateTex = createNepaliLicensePlateTexture('BA 01 PA 8848');
  const plateMat = new THREE.MeshStandardMaterial({
    map: plateTex,
    roughness: 0.32,
    metalness: 0.22,
  });
  const plateMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.2), plateMat);
  plateMesh.position.set(0, 0.51, -2.215);
  plateMesh.rotation.y = Math.PI;
  chassis.add(plateMesh);

  // Nitro Flames (Quad-aligned twin plumes)
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0 });
  const flameGeo = new THREE.ConeGeometry(0.11, 0.75, 12);
  flameGeo.rotateX(-Math.PI / 2);

  const nitroL = new THREE.Mesh(flameGeo, flameMat);
  nitroL.position.set(0.26, 0.35, -2.6);
  chassis.add(nitroL);

  const nitroR = new THREE.Mesh(flameGeo, flameMat);
  nitroR.position.set(-0.26, 0.35, -2.6);
  chassis.add(nitroR);

  // ==========================================
  // 4. ACTIVE AERODYNAMIC HYDRAULIC GT REAR SPOILER
  // ==========================================
  const activeSpoilerGroup = new THREE.Group();
  activeSpoilerGroup.position.set(0, 0.82, -1.96);

  const strutL = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.38, 12), chromeMat);
  strutL.position.set(-0.54, 0.19, 0);
  activeSpoilerGroup.add(strutL);

  const strutR = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.38, 12), chromeMat);
  strutR.position.set(0.54, 0.19, 0);
  activeSpoilerGroup.add(strutR);

  // Sculpted Dual-Plane Carbon Wing Airfoil
  const wingFoil = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.042, 0.44), carbonMat);
  wingFoil.position.set(0, 0.38, 0);
  wingFoil.castShadow = true;
  activeSpoilerGroup.add(wingFoil);

  const beastAeroGlowMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.3 });
  [-1.04, 1.04].forEach((x) => {
    const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.24, 0.5), carbonMat);
    endplate.position.set(x, 0.38, 0);
    activeSpoilerGroup.add(endplate);

    const vortexLight = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.035, 0.46), beastAeroGlowMat);
    vortexLight.position.set(x, 0.48, 0);
    activeSpoilerGroup.add(vortexLight);
  });

  chassis.add(activeSpoilerGroup);

  // Front Dive-Plane Canards
  const canardMat = carbonMat;
  [
    { x: -0.94, y: 0.28, z: 2.15, rotZ: 0.2 },
    { x: 0.94, y: 0.28, z: 2.15, rotZ: -0.2 },
    { x: -0.92, y: 0.41, z: 2.04, rotZ: 0.24 },
    { x: 0.92, y: 0.41, z: 2.04, rotZ: -0.24 },
  ].forEach((c) => {
    const canard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.32), canardMat);
    canard.position.set(c.x, c.y, c.z);
    canard.rotation.z = c.rotZ;
    canard.rotation.y = Math.sign(c.x) * 0.3;
    chassis.add(canard);
  });

  // Beast Mode Underhood Plasma Core Light
  const beastCoreLight = new THREE.PointLight(0xff0044, 0, 8);
  beastCoreLight.position.set(0, 0.85, -1.1);
  chassis.add(beastCoreLight);

  let currentSpoilerHeight = 0;
  let currentSpoilerTilt = 0;

  const updateAeroSpoiler = (speedKmh: number, isBraking: boolean, isBeast: boolean, delta: number) => {
    let targetHeight = 0;
    let targetTilt = 0;

    if (isBeast) {
      targetHeight = 0.42;
      targetTilt = isBraking ? 0.72 : -0.14;
    } else if (isBraking && speedKmh > 65) {
      targetHeight = 0.36;
      targetTilt = 0.65;
    } else if (speedKmh > 120) {
      const speedNorm = Math.min(1, (speedKmh - 120) / 180);
      targetHeight = 0.14 + speedNorm * 0.22;
      targetTilt = -0.06 - speedNorm * 0.08;
    } else if (speedKmh > 50) {
      targetHeight = 0.06;
      targetTilt = -0.04;
    }

    currentSpoilerHeight = THREE.MathUtils.lerp(currentSpoilerHeight, targetHeight, delta * 7.5);
    currentSpoilerTilt = THREE.MathUtils.lerp(currentSpoilerTilt, targetTilt, delta * 8.5);

    activeSpoilerGroup.position.y = 0.82 + currentSpoilerHeight;
    activeSpoilerGroup.rotation.x = currentSpoilerTilt;

    const strutScaleY = 1 + currentSpoilerHeight * 1.8;
    strutL.scale.set(1, strutScaleY, 1);
    strutR.scale.set(1, strutScaleY, 1);
  };

  const setBeastMode = (active: boolean) => {
    beastCoreLight.intensity = active ? 6.5 : 0;
    beastCoreLight.color.setHex(active ? 0xff2200 : 0x00f0ff);
    beastAeroGlowMat.color.setHex(active ? 0xff0033 : 0x00f0ff);
    beastAeroGlowMat.opacity = active ? 0.95 : 0.25;
  };

  // ==========================================
  // 5. AERODYNAMIC TEARDROP GREENHOUSE CANOPY & COCKPIT
  // ==========================================
  // Sculpted fastback cabin profile via ExtrudeGeometry
  const canopyShape = new THREE.Shape();
  canopyShape.moveTo(-1.05, 0.76); // Rear fastback base
  canopyShape.quadraticCurveTo(-0.62, 1.15, -0.08, 1.18); // Roofline crown
  canopyShape.quadraticCurveTo(0.45, 1.15, 0.96, 0.69); // Steep raked windshield
  canopyShape.lineTo(-1.05, 0.69);
  canopyShape.closePath();

  const canopyGeo = new THREE.ExtrudeGeometry(canopyShape, {
    depth: 1.24,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.045,
    bevelSegments: 3,
    curveSegments: 14,
  });
  canopyGeo.translate(0, 0, -0.62);
  canopyGeo.rotateY(-Math.PI / 2);
  canopyGeo.computeVertexNormals();

  const cabinMesh = new THREE.Mesh(canopyGeo, glassMat);
  cabinMesh.castShadow = true;
  chassis.add(cabinMesh);

  // Painted Roof Panel & Carbon Roof Air Scoop
  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.055, 0.88), bodyMat);
  roofCap.position.set(0, 1.21, -0.18);
  roofCap.castShadow = true;
  chassis.add(roofCap);

  const roofScoop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.075, 0.56), carbonMat);
  roofScoop.position.set(0, 1.25, -0.34);
  chassis.add(roofScoop);

  // Sculpted Painted A-Pillars & Rear Buttresses (Flying Buttress supercar styling)
  [-0.62, 0.62].forEach((px) => {
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.05), bodyMat);
    aPillar.position.set(px, 0.96, 0.48);
    aPillar.rotation.x = 0.49;
    chassis.add(aPillar);

    const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 1.02), bodyMat);
    buttress.position.set(px * 1.08, 0.98, -0.92);
    buttress.rotation.x = -0.34;
    chassis.add(buttress);
  });

  // Cockpit Dashboard (Inside Cabin)
  const dashGroup = new THREE.Group();
  const dashMat = new THREE.MeshStandardMaterial({ color: 0x14171f, roughness: 0.65 });
  const dashMesh = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.24, 0.55), dashMat);
  dashMesh.position.set(0, 0.72, 0.52);
  dashGroup.add(dashMesh);

  // Racing Carbon Bucket Seats (Driver & Passenger)
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x181a22, roughness: 0.58 });
  const seatStitchMat = new THREE.MeshStandardMaterial({ color: 0xdc143c, roughness: 0.4 });
  [-0.32, 0.32].forEach((x) => {
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.48), seatMat);
    seatBase.position.set(x, 0.48, -0.2);
    dashGroup.add(seatBase);

    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.11), seatMat);
    seatBack.position.set(x, 0.73, -0.42);
    seatBack.rotation.x = -0.14;
    dashGroup.add(seatBack);

    const shoulderBolster = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.12), seatStitchMat);
    shoulderBolster.position.set(x, 0.92, -0.43);
    dashGroup.add(shoulderBolster);
  });

  // Flat-Bottom GT Steering Wheel (Rotates with input)
  const steeringWheelGroup = new THREE.Group();
  const wheelRimMat = new THREE.MeshStandardMaterial({ color: 0x20242e, roughness: 0.42 });
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.024, 12, 24), wheelRimMat);
  wheelRim.rotation.x = 0.25;
  steeringWheelGroup.add(wheelRim);

  // Red 12-o'clock center marker on steering wheel
  const topMarker = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.032, 0.032), seatStitchMat);
  topMarker.position.set(0, 0.15, 0.035);
  steeringWheelGroup.add(topMarker);

  const wheelCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 16), chromeMat);
  wheelCenter.rotation.x = Math.PI / 2 + 0.25;
  steeringWheelGroup.add(wheelCenter);

  const steeringColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 12), darkMetalMat);
  steeringColumn.position.set(0, -0.05, 0.1);
  steeringColumn.rotation.x = 0.25;
  steeringWheelGroup.add(steeringColumn);

  steeringWheelGroup.position.set(-0.32, 0.76, 0.32);
  dashGroup.add(steeringWheelGroup);

  // Live Digital Dash Screen Texture & Mesh
  const dashCanvas = document.createElement('canvas');
  dashCanvas.width = 256;
  dashCanvas.height = 128;
  const dashCtx = dashCanvas.getContext('2d');
  let dashTexture: THREE.CanvasTexture | null = null;
  let dashScreenMesh: THREE.Mesh | null = null;

  if (dashCtx) {
    dashCtx.fillStyle = '#060a12';
    dashCtx.fillRect(0, 0, 256, 128);
    dashCtx.strokeStyle = '#00f0ff';
    dashCtx.lineWidth = 3;
    dashCtx.strokeRect(4, 4, 248, 120);

    dashCtx.fillStyle = '#00f0ff';
    dashCtx.font = 'bold 36px monospace';
    dashCtx.fillText('0 KM/H', 35, 60);

    dashCtx.font = 'bold 22px monospace';
    dashCtx.fillStyle = '#ffaa00';
    dashCtx.fillText('GEAR 1', 35, 95);

    dashTexture = new THREE.CanvasTexture(dashCanvas);
    const dashScreenMat = new THREE.MeshBasicMaterial({ map: dashTexture });
    dashScreenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.16), dashScreenMat);
    dashScreenMesh.position.set(-0.32, 0.79, 0.52);
    dashScreenMesh.rotation.x = -0.25;
    dashGroup.add(dashScreenMesh);
  }

  chassis.add(dashGroup);

  // ==========================================
  // 6. DRIVER SEATED FIGURE (Matches Selected Nepali Character)
  // ==========================================
  const driverFigure = new THREE.Group();
  let currentSeatedDriver = buildSeatedDriverFigure(initialCharacter);
  driverFigure.add(currentSeatedDriver);
  chassis.add(driverFigure);

  const setDriverCharacter = (profile: CharacterProfile) => {
    driverFigure.remove(currentSeatedDriver);
    currentSeatedDriver.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const m = child as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
        else if (m.material) m.material.dispose();
      }
    });
    currentSeatedDriver = buildSeatedDriverFigure(profile);
    driverFigure.add(currentSeatedDriver);
  };

  // ==========================================
  // 7. ANIMATED DIHEDRAL BUTTERFLY DOORS & AERO MIRRORS
  // ==========================================
  const buildDoor = (sideSign: 1 | -1) => {
    const door = new THREE.Group();
    door.position.set(0.92 * sideSign, 0.52, 0.62);

    const doorSkin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 1.24), bodyMat);
    doorSkin.position.set(0, 0, -0.6);
    doorSkin.castShadow = true;
    door.add(doorSkin);

    // Sculpted Carbon Door Accent Blade
    const doorBlade = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.06, 1.02), carbonMat);
    doorBlade.position.set(0.008 * sideSign, -0.06, -0.62);
    door.add(doorBlade);

    // Frameless Side Window
    const doorWindow = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.3, 0.9), glassMat);
    doorWindow.position.set(-0.08 * sideSign, 0.31, -0.56);
    doorWindow.rotation.z = sideSign * 0.24;
    door.add(doorWindow);

    // Stalk + Carbon Aero Wing Mirror
    const mirrorStalk = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.05), carbonMat);
    mirrorStalk.position.set(0.08 * sideSign, 0.2, -0.06);
    door.add(mirrorStalk);

    const mirrorPod = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.075, 0.11), bodyMat);
    mirrorPod.position.set(0.16 * sideSign, 0.22, -0.08);
    door.add(mirrorPod);

    chassis.add(door);
    return door;
  };

  const leftDoor = buildDoor(1);
  const rightDoor = buildDoor(-1);

  const setDoorOpen = (progress: number) => {
    const p = Math.max(0, Math.min(1, progress));
    leftDoor.rotation.x = -p * 0.78;
    leftDoor.rotation.z = p * 0.42;
    leftDoor.rotation.y = -p * 0.35;
  };

  const setScratchDamage = (percent: number) => {
    const p = Math.max(0, Math.min(100, percent));
    const factor = p / 100;
    bodyMat.roughness = Math.min(0.75, (preset.roughness ?? 0.14) + factor * 0.5);
    bodyMat.metalness = Math.max(0.35, (preset.metalness ?? 0.86) - factor * 0.4);
    bodyMat.clearcoat = Math.max(0.15, 1.0 - factor * 0.85);
    if (factor > 0.5) {
      bodyMat.color.set(preset.bodyColor).multiplyScalar(1 - factor * 0.25);
    } else {
      bodyMat.color.set(preset.bodyColor);
    }
  };

  // ==========================================
  // 8. LIGHTING: SIGNATURE DRL LED PROJECTORS & TAIL BLADE
  // ==========================================
  [-0.66, 0.66].forEach((x) => {
    const sign = Math.sign(x);
    // Dark smoked headlight housing
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.24), darkMetalMat);
    housing.position.set(x, 0.48, 2.08);
    housing.rotation.y = sign * -0.18;
    housing.rotation.x = 0.14;
    chassis.add(housing);

    // Sharp L-shaped crystalline DRL blade
    const drlBar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.028, 0.06), headlightDrlMat);
    drlBar.position.set(x, 0.455, 2.18);
    drlBar.rotation.y = sign * -0.18;
    chassis.add(drlBar);

    // Dual Bi-LED Projector Eyes inside each housing
    [-0.08, 0.08].forEach((ox) => {
      const proj = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.05, 12), headlightDrlMat);
      proj.rotation.x = Math.PI / 2;
      proj.position.set(x + ox, 0.50, 2.16);
      chassis.add(proj);
    });

    // Side amber marker
    const amber = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.025, 0.08), headlightAmberMat);
    amber.position.set(x + sign * 0.22, 0.46, 2.02);
    chassis.add(amber);
  });

  // Real Projector SpotLight Cones
  const beamL = new THREE.SpotLight(0xc2f2ff, 6.5, 65, Math.PI / 5, 0.35, 1.2);
  beamL.position.set(0.64, 0.5, 2.2);
  beamL.target.position.set(0.64, 0, 26);
  beamL.castShadow = true;
  beamL.shadow.mapSize.width = 512;
  beamL.shadow.mapSize.height = 512;
  chassis.add(beamL);
  chassis.add(beamL.target);

  const beamR = new THREE.SpotLight(0xc2f2ff, 6.5, 65, Math.PI / 5, 0.35, 1.2);
  beamR.position.set(-0.64, 0.5, 2.2);
  beamR.target.position.set(-0.64, 0, 26);
  beamR.castShadow = true;
  beamR.shadow.mapSize.width = 512;
  beamR.shadow.mapSize.height = 512;
  chassis.add(beamR);
  chassis.add(beamR.target);

  // Full-Width Sculpted Taillight Bar + Outer Wing Accents
  const taillightMesh = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.065, 0.07), taillightMat);
  taillightMesh.position.set(0, 0.65, -2.18);
  chassis.add(taillightMesh);

  [-0.82, 0.82].forEach((tx) => {
    const tailDrop = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.14, 0.07), taillightMat);
    tailDrop.position.set(tx, 0.59, -2.18);
    chassis.add(tailDrop);
  });

  // ==========================================
  // 9. FORGED 10-SPOKE CONCAVE ALLOY WHEELS & BREMBO BRAKES
  // ==========================================
  const allWheels: THREE.Group[] = [];

  const createWheelAssembly = (isFront: boolean, isLeft: boolean): THREE.Group => {
    const wheelAssembly = new THREE.Group();
    const spinner = new THREE.Group();
    wheelAssembly.add(spinner);

    const tireWidth = isFront ? 0.27 : 0.33;
    const outerSign = isLeft ? 1 : -1;

    // Low-profile Performance Tire with rounded shoulder rings
    const tireGeo = new THREE.CylinderGeometry(0.355, 0.355, tireWidth, 28);
    tireGeo.rotateZ(Math.PI / 2);
    const tireMesh = new THREE.Mesh(tireGeo, tireMat);
    tireMesh.castShadow = true;
    spinner.add(tireMesh);

    // Outer metallic barrel lip
    const rimLip = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.022, 10, 28),
      forgedAlloyMat
    );
    rimLip.rotation.y = Math.PI / 2;
    rimLip.position.x = outerSign * (tireWidth * 0.48);
    spinner.add(rimLip);

    // Inner dark barrel
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.255, 0.255, tireWidth * 0.92, 24),
      darkMetalMat
    );
    barrel.rotateZ(Math.PI / 2);
    spinner.add(barrel);

    // Center-lock Racing Hub Nut (Gold anodized)
    const centerHub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.076, 0.06, 16),
      darkMetalMat
    );
    centerHub.rotateZ(Math.PI / 2);
    centerHub.position.x = outerSign * (tireWidth * 0.34);
    spinner.add(centerHub);

    const centerLockNut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.08, 6),
      goldFoilMat
    );
    centerLockNut.rotateZ(Math.PI / 2);
    centerLockNut.position.x = outerSign * (tireWidth * 0.36);
    spinner.add(centerLockNut);

    // 10 Forged Y-Spokes (5 paired concave spokes)
    for (let i = 0; i < 5; i++) {
      const baseAngle = (i * Math.PI * 2) / 5;
      [-0.14, 0.14].forEach((offset) => {
        const spoke = new THREE.Mesh(
          new THREE.BoxGeometry(0.024, 0.23, 0.026),
          forgedAlloyMat
        );
        const angle = baseAngle + offset;
        spoke.position.set(
          outerSign * (tireWidth * 0.37),
          Math.cos(angle) * 0.13,
          Math.sin(angle) * 0.13
        );
        spoke.rotation.x = angle;
        spoke.rotation.z = outerSign * -0.18; // Concave dish angle
        spinner.add(spoke);
      });
    }

    // Perforated Ceramic Brake Rotor (stationary inside hub)
    const rotorMat = createRotorMaterial();
    const rotorGeo = new THREE.CylinderGeometry(0.235, 0.235, 0.028, 24);
    rotorGeo.rotateZ(Math.PI / 2);
    const rotorMesh = new THREE.Mesh(rotorGeo, rotorMat);
    rotorMesh.position.x = outerSign * 0.02;
    wheelAssembly.add(rotorMesh);

    // 6-Piston Brembo Red Caliper
    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.17), caliperMat);
    caliper.position.set(outerSign * 0.03, 0.14, isFront ? -0.09 : 0.09);
    wheelAssembly.add(caliper);

    return wheelAssembly;
  };

  const flWheel = createWheelAssembly(true, true);
  flWheel.position.set(0.95, 0.355, 1.32);
  chassis.add(flWheel);
  allWheels.push(flWheel);

  const frWheel = createWheelAssembly(true, false);
  frWheel.position.set(-0.95, 0.355, 1.32);
  chassis.add(frWheel);
  allWheels.push(frWheel);

  const rlWheel = createWheelAssembly(false, true);
  rlWheel.position.set(0.97, 0.355, -1.32);
  chassis.add(rlWheel);
  allWheels.push(rlWheel);

  const rrWheel = createWheelAssembly(false, false);
  rrWheel.position.set(-0.97, 0.355, -1.32);
  chassis.add(rrWheel);
  allWheels.push(rrWheel);

  // ==========================================
  // 10. AMBIENT OCCLUSION GROUND SHADOW & UNDERGLOW
  // ==========================================
  const shadowGeo = new THREE.PlaneGeometry(2.4, 4.95);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  const contactShadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadowMesh.rotation.x = -Math.PI / 2;
  contactShadowMesh.position.y = 0.03;
  root.add(contactShadowMesh);

  const underglowGeo = new THREE.PlaneGeometry(1.65, 3.85);
  const underglowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(preset.underglowColor),
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const underglowMesh = new THREE.Mesh(underglowGeo, underglowMat);
  underglowMesh.rotation.x = Math.PI / 2;
  underglowMesh.position.y = 0.06;
  root.add(underglowMesh);

  const underglowLight = new THREE.PointLight(new THREE.Color(preset.underglowColor), 3.2, 6);
  underglowLight.position.y = 0.2;
  root.add(underglowLight);

  // Store pristine copy of vertex buffers for dynamic crash deformation & repair
  const deformableMeshes = [tubMesh, hoodMesh, splitterMesh];
  const originalVertices = deformableMeshes.map((m) => {
    const pos = m.geometry.attributes.position;
    return new Float32Array(pos.array);
  });

  const applyDeformation = (impactPoint: THREE.Vector3, impactForce: number) => {
    const clampedForce = Math.min(impactForce, 45);
    const deformRadius = 1.35;

    deformableMeshes.forEach((mesh) => {
      const pos = mesh.geometry.attributes.position;
      const localImpact = mesh.worldToLocal(impactPoint.clone());

      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        const vPos = new THREE.Vector3(vx, vy, vz);
        const dist = vPos.distanceTo(localImpact);

        if (dist < deformRadius) {
          const factor = (1 - dist / deformRadius) * (clampedForce / 60);
          const pushDir = new THREE.Vector3(0, 0, 0).sub(vPos).normalize();
          pos.setXYZ(
            i,
            vx + pushDir.x * factor * 0.32,
            vy + (Math.random() - 0.5) * factor * 0.16,
            vz + pushDir.z * factor * 0.32
          );
        }
      }
      pos.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
    });
  };

  const repairDeformation = () => {
    deformableMeshes.forEach((mesh, idx) => {
      const pos = mesh.geometry.attributes.position;
      const orig = originalVertices[idx];
      pos.array.set(orig);
      pos.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
    });
  };

  return {
    rootGroup: root,
    chassisGroup: chassis,
    bodyMaterial: bodyMat,
    brakeRotorMaterials: rotorMaterials,
    taillightMaterial: taillightMat,
    headlights: [beamL, beamR],
    exhaustFlames: [nitroL, nitroR],
    steeringWheel: steeringWheelGroup,
    digitalDashText: dashScreenMesh,
    digitalDashCanvas: dashCanvas,
    digitalDashTexture: dashTexture,
    wheels: allWheels,
    frontLeftWheel: flWheel,
    frontRightWheel: frWheel,
    rearLeftWheel: rlWheel,
    rearRightWheel: rrWheel,
    contactShadowMesh,
    underglowLight,
    underglowMesh,
    brakeHeat: 0,
    chassisRoll: 0,
    chassisPitch: 0,
    leftDoor,
    rightDoor,
    driverFigure,
    setDriverCharacter,
    doorOpenProgress: 0,
    setDoorOpen,
    setScratchDamage,
    activeSpoilerGroup,
    updateAeroSpoiler,
    setBeastMode,
    applyDeformation,
    repairDeformation,
  };
}
