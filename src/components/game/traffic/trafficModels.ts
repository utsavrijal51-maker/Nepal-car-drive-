import * as THREE from 'three';

export type TrafficVehicleType =
  | 'sedan'
  | 'taxi'
  | 'suv'
  | 'sports'
  | 'van'
  | 'cop'
  | 'ambulance'
  | 'sajha_bus'
  | 'safa_tempo'
  | 'nepal_truck';

export interface VehicleModelRigs {
  group: THREE.Group;
  bodyMat: THREE.MeshStandardMaterial;
  headlightMat: THREE.MeshBasicMaterial;
  taillightMat: THREE.MeshBasicMaterial;
  leftIndicatorMat: THREE.MeshBasicMaterial;
  rightIndicatorMat: THREE.MeshBasicMaterial;
  sirenRedMat?: THREE.MeshBasicMaterial;
  sirenBlueMat?: THREE.MeshBasicMaterial;
  frontWheelGroups: THREE.Group[];
  allWheelMeshes: THREE.Mesh[];
  cabinMesh?: THREE.Mesh;
  length: number;
  width: number;
  height: number;
}

// Procedural texture cache to avoid memory overhead
let taxiSignTexture: THREE.CanvasTexture | null = null;
let policeDoorTexture: THREE.CanvasTexture | null = null;
let vanDeliveryTexture: THREE.CanvasTexture | null = null;
let sajhaBusTexture: THREE.CanvasTexture | null = null;
let safaTempoTexture: THREE.CanvasTexture | null = null;
let nepalTruckTexture: THREE.CanvasTexture | null = null;

function getTaxiSignTexture(): THREE.CanvasTexture {
  if (taxiSignTexture) return taxiSignTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = '#dc143c';
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, 250, 58);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KTM TAXI', 128, 33);
  }
  taxiSignTexture = new THREE.CanvasTexture(canvas);
  taxiSignTexture.colorSpace = THREE.SRGBColorSpace;
  return taxiSignTexture;
}

function getPoliceDoorTexture(): THREE.CanvasTexture {
  if (policeDoorTexture) return policeDoorTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 128);
    // Nepal Police blue & crimson stripes
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, 256, 18);
    ctx.fillStyle = '#dc143c';
    ctx.fillRect(0, 110, 256, 18);
    ctx.fillStyle = '#1e3a8a';
    ctx.font = '900 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NEPAL POLICE', 128, 56);
    ctx.fillStyle = '#dc143c';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('EMERGENCY 100', 128, 88);
  }
  policeDoorTexture = new THREE.CanvasTexture(canvas);
  policeDoorTexture.colorSpace = THREE.SRGBColorSpace;
  return policeDoorTexture;
}

function getVanDeliveryTexture(): THREE.CanvasTexture {
  if (vanDeliveryTexture) return vanDeliveryTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 128);
    // Nepal crimson & navy transport stripes
    ctx.fillStyle = '#dc143c';
    ctx.fillRect(0, 0, 512, 22);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 22, 512, 12);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 38px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIMALAYAN EXPRESS', 256, 80);
    ctx.fillStyle = '#dc143c';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('KATHMANDU • POKHARA • BIRGUNJ', 256, 108);
  }
  vanDeliveryTexture = new THREE.CanvasTexture(canvas);
  vanDeliveryTexture.colorSpace = THREE.SRGBColorSpace;
  return vanDeliveryTexture;
}

function getSajhaBusTexture(): THREE.CanvasTexture {
  if (sajhaBusTexture) return sajhaBusTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 10, 512, 24);
    ctx.fillStyle = '#f5c542';
    ctx.fillRect(0, 96, 512, 10);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SAJHA YATAYAT • साझा यातायात', 256, 72);
    ctx.fillStyle = '#15803d';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('RATNAPARK • PATAN • SWAYAMBHU • BOUDHA', 256, 27);
  }
  sajhaBusTexture = new THREE.CanvasTexture(canvas);
  sajhaBusTexture.colorSpace = THREE.SRGBColorSpace;
  return sajhaBusTexture;
}

function getSafaTempoTexture(): THREE.CanvasTexture {
  if (safaTempoTexture) return safaTempoTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 96);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, 256, 24);
    ctx.fillRect(0, 74, 256, 22);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SAFA TEMPO • सफा टेम्पो', 128, 55);
  }
  safaTempoTexture = new THREE.CanvasTexture(canvas);
  safaTempoTexture.colorSpace = THREE.SRGBColorSpace;
  return safaTempoTexture;
}

function getNepalTruckTexture(): THREE.CanvasTexture {
  if (nepalTruckTexture) return nepalTruckTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#dc143c';
    ctx.fillRect(0, 0, 512, 26);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 102, 512, 26);
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NAMASTE NEPAL • HORN PLEASE', 256, 72);
  }
  nepalTruckTexture = new THREE.CanvasTexture(canvas);
  nepalTruckTexture.colorSpace = THREE.SRGBColorSpace;
  return nepalTruckTexture;
}

// Reusable Wheel Geometries & Materials
const wheelTireMat = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.9, metalness: 0.1 });
const wheelRimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.85 });
const darkGlassMat = new THREE.MeshStandardMaterial({ color: 0x070c18, roughness: 0.1, metalness: 0.92 });
const blackPlasticMat = new THREE.MeshStandardMaterial({ color: 0x181e28, roughness: 0.7, metalness: 0.3 });
const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.1, metalness: 0.95 });

export function buildProceduralVehicleMesh(type: TrafficVehicleType, colorHex: number): VehicleModelRigs {
  const root = new THREE.Group();

  // Dimensions per vehicle archetype
  let width = 1.82;
  let length = 4.2;
  let height = 0.52;
  let rideHeight = 0.28;
  let wheelRadius = 0.32;
  let wheelWidth = 0.22;

  if (type === 'suv') {
    width = 2.05;
    length = 4.65;
    height = 0.65;
    rideHeight = 0.38;
    wheelRadius = 0.38;
    wheelWidth = 0.26;
  } else if (type === 'van' || type === 'ambulance') {
    width = 2.15;
    length = 5.1;
    height = 1.15;
    rideHeight = 0.34;
    wheelRadius = 0.36;
    wheelWidth = 0.25;
  } else if (type === 'sports') {
    width = 1.94;
    length = 4.35;
    height = 0.42;
    rideHeight = 0.22;
    wheelRadius = 0.33;
    wheelWidth = 0.26;
  } else if (type === 'taxi') {
    width = 1.85;
    length = 4.25;
    height = 0.54;
    rideHeight = 0.28;
  } else if (type === 'cop') {
    width = 1.9;
    length = 4.45;
    height = 0.54;
    rideHeight = 0.29;
  } else if (type === 'sajha_bus') {
    width = 2.38;
    length = 6.8;
    height = 1.32;
    rideHeight = 0.36;
    wheelRadius = 0.42;
    wheelWidth = 0.28;
  } else if (type === 'safa_tempo') {
    width = 1.48;
    length = 3.15;
    height = 0.88;
    rideHeight = 0.24;
    wheelRadius = 0.25;
    wheelWidth = 0.18;
  } else if (type === 'nepal_truck') {
    width = 2.28;
    length = 5.95;
    height = 1.18;
    rideHeight = 0.38;
    wheelRadius = 0.4;
    wheelWidth = 0.28;
  }

  // Materials
  const resolvedColor =
    type === 'taxi'
      ? 0x14161b // Classic Kathmandu black lower body with yellow roof
      : type === 'cop'
      ? 0x090c12
      : type === 'ambulance' || type === 'safa_tempo'
      ? 0xf8fafc
      : type === 'sajha_bus'
      ? 0x15803d
      : type === 'nepal_truck'
      ? 0xd97706
      : colorHex;

  const bodyMat = new THREE.MeshStandardMaterial({
    color: resolvedColor,
    roughness: type === 'sports' ? 0.18 : 0.28,
    metalness: type === 'sports' ? 0.8 : 0.55,
  });

  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const taillightMat = new THREE.MeshBasicMaterial({ color: 0x660808 }); // Dim driving red by default
  const leftIndicatorMat = new THREE.MeshBasicMaterial({ color: 0x332200 }); // Amber off
  const rightIndicatorMat = new THREE.MeshBasicMaterial({ color: 0x332200 }); // Amber off
  let sirenRedMat: THREE.MeshBasicMaterial | undefined;
  let sirenBlueMat: THREE.MeshBasicMaterial | undefined;

  // 1. Lower Chassis & Main Body Shell
  const bodyGeo = new THREE.BoxGeometry(width, height, length);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = rideHeight + height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);

  // 2. Cabin / Glass Greenhouse
  let cabinMesh: THREE.Mesh | undefined;
  const cabinWidth = width * 0.9;
  const cabinHeight =
    type === 'sajha_bus'
      ? 0.86
      : type === 'safa_tempo'
      ? 0.68
      : type === 'van' || type === 'ambulance' || type === 'nepal_truck'
      ? 0.74
      : type === 'suv'
      ? 0.58
      : 0.46;
  const cabinLength =
    type === 'sajha_bus'
      ? length * 0.92
      : type === 'safa_tempo'
      ? length * 0.84
      : type === 'nepal_truck'
      ? length * 0.34
      : type === 'van' || type === 'ambulance'
      ? length * 0.78
      : length * 0.56;
  const cabinZOffset =
    type === 'sajha_bus'
      ? 0
      : type === 'nepal_truck'
      ? length * 0.28
      : type === 'van' || type === 'ambulance'
      ? 0.35
      : -0.15;

  const cabinGeo = new THREE.BoxGeometry(cabinWidth, cabinHeight, cabinLength);
  cabinMesh = new THREE.Mesh(cabinGeo, darkGlassMat);
  cabinMesh.position.set(0, body.position.y + height / 2 + cabinHeight / 2 - 0.02, cabinZOffset);
  cabinMesh.castShadow = true;
  root.add(cabinMesh);

  // Roof cap for realistic silhouette
  if (type !== 'van' && type !== 'ambulance') {
    const roofMat =
      type === 'taxi'
        ? new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25 })
        : type === 'sajha_bus'
        ? new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
        : type === 'safa_tempo'
        ? new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 })
        : bodyMat;
    const roofGeo = new THREE.BoxGeometry(cabinWidth * 0.96, 0.07, cabinLength * 0.88);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(0, cabinMesh.position.y + cabinHeight / 2 + 0.03, cabinZOffset);
    roof.castShadow = true;
    root.add(roof);
  }

  // 3. Archetype-Specific Rigging
  // --- TAXI ---
  if (type === 'taxi') {
    // Checkerboard side stripes
    const checkerMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    [-width / 2 - 0.01, width / 2 + 0.01].forEach((xSide) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.08, length * 0.85), checkerMat);
      stripe.position.set(xSide, body.position.y + 0.05, 0);
      root.add(stripe);
    });

    // Illuminated Taxi Roof Sign
    const signMat = new THREE.MeshBasicMaterial({ map: getTaxiSignTexture() });
    const signMesh = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.2, 0.26), signMat);
    signMesh.position.set(0, cabinMesh.position.y + cabinHeight / 2 + 0.12, cabinZOffset);
    root.add(signMesh);
  }

  // --- POLICE INTERCEPTOR ---
  if (type === 'cop') {
    const whiteDoorMat = new THREE.MeshStandardMaterial({
      map: getPoliceDoorTexture(),
      roughness: 0.3,
      metalness: 0.2,
    });

    // Dual White Police Doors with Badge
    [-1, 1].forEach((side) => {
      const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.04, height * 0.95, length * 0.44), whiteDoorMat);
      doorMesh.position.set(side * (width / 2 + 0.015), body.position.y, 0.05);
      doorMesh.rotation.y = side === 1 ? 0 : Math.PI;
      root.add(doorMesh);
    });

    // Front Push Bull-Bar Bumper
    const pushBar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.75, 0.35, 0.15), blackPlasticMat);
    pushBar.position.set(0, body.position.y - 0.05, length / 2 + 0.1);
    root.add(pushBar);

    // Strobe Roof Lightbar
    sirenRedMat = new THREE.MeshBasicMaterial({ color: 0xff0022 });
    sirenBlueMat = new THREE.MeshBasicMaterial({ color: 0x0066ff });

    const barFrame = new THREE.Mesh(new THREE.BoxGeometry(width * 0.7, 0.06, 0.24), blackPlasticMat);
    barFrame.position.set(0, cabinMesh.position.y + cabinHeight / 2 + 0.04, cabinZOffset);
    root.add(barFrame);

    const redBeacon = new THREE.Mesh(new THREE.BoxGeometry(width * 0.3, 0.12, 0.2), sirenRedMat);
    redBeacon.position.set(-width * 0.18, barFrame.position.y + 0.07, cabinZOffset);
    root.add(redBeacon);

    const blueBeacon = new THREE.Mesh(new THREE.BoxGeometry(width * 0.3, 0.12, 0.2), sirenBlueMat);
    blueBeacon.position.set(width * 0.18, barFrame.position.y + 0.07, cabinZOffset);
    root.add(blueBeacon);
  }

  // --- AMBULANCE ---
  if (type === 'ambulance') {
    const redStripeMat = new THREE.MeshBasicMaterial({ color: 0xdd1122 });
    [-1, 1].forEach((side) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, length * 0.9), redStripeMat);
      stripe.position.set(side * (width / 2 + 0.015), body.position.y + 0.15, 0);
      root.add(stripe);
    });

    sirenRedMat = new THREE.MeshBasicMaterial({ color: 0xff0022 });
    sirenBlueMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const beaconL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.25), sirenRedMat);
    beaconL.position.set(-width * 0.3, cabinMesh.position.y + cabinHeight / 2 + 0.08, 0.8);
    root.add(beaconL);

    const beaconR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.25), sirenRedMat);
    beaconR.position.set(width * 0.3, cabinMesh.position.y + cabinHeight / 2 + 0.08, 0.8);
    root.add(beaconR);
  }

  // --- DELIVERY VAN ---
  if (type === 'van') {
    const vanDecalMat = new THREE.MeshStandardMaterial({
      map: getVanDeliveryTexture(),
      roughness: 0.3,
      metalness: 0.1,
    });
    [-1, 1].forEach((side) => {
      const decal = new THREE.Mesh(new THREE.BoxGeometry(0.02, height * 0.75, length * 0.65), vanDecalMat);
      decal.position.set(side * (width / 2 + 0.015), body.position.y + 0.1, -0.2);
      decal.rotation.y = side === 1 ? 0 : Math.PI;
      root.add(decal);
    });
  }

  // --- SAJHA YATAYAT GREEN NEPAL CITY BUS ---
  if (type === 'sajha_bus') {
    const busDecalMat = new THREE.MeshStandardMaterial({
      map: getSajhaBusTexture(),
      roughness: 0.35,
    });
    [-1, 1].forEach((side) => {
      const decal = new THREE.Mesh(new THREE.BoxGeometry(0.03, height * 0.82, length * 0.88), busDecalMat);
      decal.position.set(side * (width / 2 + 0.015), body.position.y + 0.05, 0);
      decal.rotation.y = side === 1 ? 0 : Math.PI;
      root.add(decal);
    });
    // Destination LED Board at front brow
    const destBoard = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.74, 0.24, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    destBoard.position.set(0, cabinMesh.position.y + cabinHeight * 0.38, length * 0.46 + 0.02);
    root.add(destBoard);
  }

  // --- KATHMANDU SAFA TEMPO 3-WHEELER ---
  if (type === 'safa_tempo') {
    const tempoDecalMat = new THREE.MeshStandardMaterial({
      map: getSafaTempoTexture(),
      roughness: 0.3,
    });
    [-1, 1].forEach((side) => {
      const decal = new THREE.Mesh(new THREE.BoxGeometry(0.025, height * 0.75, length * 0.78), tempoDecalMat);
      decal.position.set(side * (width / 2 + 0.015), body.position.y + 0.02, -0.1);
      decal.rotation.y = side === 1 ? 0 : Math.PI;
      root.add(decal);
    });
  }

  // --- COLORFUL NEPAL HIMALAYAN HIGHWAY TRUCK ---
  if (type === 'nepal_truck') {
    const truckDecalMat = new THREE.MeshStandardMaterial({
      map: getNepalTruckTexture(),
      roughness: 0.4,
    });
    const cargoBed = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.96, 0.95, length * 0.58),
      truckDecalMat
    );
    cargoBed.position.set(0, body.position.y + height / 2 + 0.45, -length * 0.18);
    cargoBed.castShadow = true;
    root.add(cargoBed);

    // Ornate Nepali Truck Crown Header Board above Cab
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(cabinWidth * 0.95, 0.42, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xdc143c, roughness: 0.4 })
    );
    crown.position.set(0, cabinMesh.position.y + cabinHeight / 2 + 0.24, cabinZOffset + 0.35);
    root.add(crown);
  }

  // --- SUV ROOF RAILS ---
  if (type === 'suv') {
    [-cabinWidth * 0.46, cabinWidth * 0.46].forEach((xSide) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, cabinLength * 0.9), blackPlasticMat);
      rail.position.set(xSide, cabinMesh!.position.y + cabinHeight / 2 + 0.05, cabinZOffset);
      root.add(rail);
    });
  }

  // --- SPORTS CAR CHIN SPLITTER & WING ---
  if (type === 'sports') {
    // Front Chin Splitter
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(width * 1.02, 0.04, 0.35), blackPlasticMat);
    splitter.position.set(0, rideHeight + 0.05, length / 2 + 0.1);
    root.add(splitter);

    // Rear Aero Wing
    const wingFoil = new THREE.Mesh(new THREE.BoxGeometry(width * 0.95, 0.04, 0.32), blackPlasticMat);
    wingFoil.position.set(0, body.position.y + height / 2 + 0.32, -length / 2 + 0.15);
    root.add(wingFoil);

    [-width * 0.35, width * 0.35].forEach((wX) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.32, 0.08), blackPlasticMat);
      strut.position.set(wX, body.position.y + height / 2 + 0.16, -length / 2 + 0.15);
      root.add(strut);
    });
  }

  // 4. Front Headlights & Turn Signals
  const hlWidth = 0.28;
  const hlHeight = 0.12;
  const hlDepth = 0.08;
  const hlY = body.position.y + 0.04;
  const hlZ = length / 2 + 0.02;

  // Left Headlight
  const hlL = new THREE.Mesh(new THREE.BoxGeometry(hlWidth, hlHeight, hlDepth), headlightMat);
  hlL.position.set(width * 0.35, hlY, hlZ);
  root.add(hlL);

  // Right Headlight
  const hlR = new THREE.Mesh(new THREE.BoxGeometry(hlWidth, hlHeight, hlDepth), headlightMat);
  hlR.position.set(-width * 0.35, hlY, hlZ);
  root.add(hlR);

  // Left Amber Turn Signal
  const indL = new THREE.Mesh(new THREE.BoxGeometry(0.12, hlHeight, hlDepth), leftIndicatorMat);
  indL.position.set(width * 0.35 + hlWidth / 2 + 0.07, hlY, hlZ);
  root.add(indL);

  // Right Amber Turn Signal
  const indR = new THREE.Mesh(new THREE.BoxGeometry(0.12, hlHeight, hlDepth), rightIndicatorMat);
  indR.position.set(-width * 0.35 - hlWidth / 2 - 0.07, hlY, hlZ);
  root.add(indR);

  // 5. Rear Taillights & Signals
  const tlZ = -length / 2 - 0.02;

  const tlL = new THREE.Mesh(new THREE.BoxGeometry(hlWidth, hlHeight, hlDepth), taillightMat);
  tlL.position.set(width * 0.35, hlY, tlZ);
  root.add(tlL);

  const tlR = new THREE.Mesh(new THREE.BoxGeometry(hlWidth, hlHeight, hlDepth), taillightMat);
  tlR.position.set(-width * 0.35, hlY, tlZ);
  root.add(tlR);

  const rearIndL = new THREE.Mesh(new THREE.BoxGeometry(0.12, hlHeight, hlDepth), leftIndicatorMat);
  rearIndL.position.set(width * 0.35 + hlWidth / 2 + 0.07, hlY, tlZ);
  root.add(rearIndL);

  const rearIndR = new THREE.Mesh(new THREE.BoxGeometry(0.12, hlHeight, hlDepth), rightIndicatorMat);
  rearIndR.position.set(-width * 0.35 - hlWidth / 2 - 0.07, hlY, tlZ);
  root.add(rearIndR);

  // Dual Exhausts at rear
  [-width * 0.28, width * 0.28].forEach((exX) => {
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 8), chromeMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(exX, rideHeight + 0.08, tlZ);
    root.add(tip);
  });

  // 6. Wheels & Articulated Front Steering Knuckles
  const frontWheelGroups: THREE.Group[] = [];
  const allWheelMeshes: THREE.Mesh[] = [];

  const wheelGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, wheelWidth, 14);
  wheelGeo.rotateZ(Math.PI / 2);

  const rimGeo = new THREE.CylinderGeometry(wheelRadius * 0.62, wheelRadius * 0.62, wheelWidth + 0.01, 10);
  rimGeo.rotateZ(Math.PI / 2);

  const zWheelOffsets = [length * 0.31, -length * 0.31]; // Front, Rear

  zWheelOffsets.forEach((zOffset, zIdx) => {
    const isFront = zIdx === 0;

    // Safa Tempo has a single centered front wheel (3-wheeler auto-rickshaw!)
    if (type === 'safa_tempo' && isFront) {
      const tireMesh = new THREE.Mesh(wheelGeo, wheelTireMat);
      const rimMesh = new THREE.Mesh(rimGeo, wheelRimMat);
      tireMesh.add(rimMesh);
      tireMesh.castShadow = true;
      allWheelMeshes.push(tireMesh);

      const steerGroup = new THREE.Group();
      steerGroup.position.set(0, wheelRadius, length * 0.38);
      steerGroup.add(tireMesh);
      root.add(steerGroup);
      frontWheelGroups.push(steerGroup);
      return;
    }

    [-1, 1].forEach((side) => {
      const posX = side * (width / 2 + wheelWidth / 2 - 0.02);

      const tireMesh = new THREE.Mesh(wheelGeo, wheelTireMat);
      const rimMesh = new THREE.Mesh(rimGeo, wheelRimMat);
      tireMesh.add(rimMesh);
      tireMesh.castShadow = true;

      allWheelMeshes.push(tireMesh);

      if (isFront) {
        // Front steering pivot assembly
        const steerGroup = new THREE.Group();
        steerGroup.position.set(posX, wheelRadius, zOffset);
        steerGroup.add(tireMesh);
        root.add(steerGroup);
        frontWheelGroups.push(steerGroup);
      } else {
        // Rigid rear wheel
        tireMesh.position.set(posX, wheelRadius, zOffset);
        root.add(tireMesh);
      }
    });
  });

  return {
    group: root,
    bodyMat,
    headlightMat,
    taillightMat,
    leftIndicatorMat,
    rightIndicatorMat,
    sirenRedMat,
    sirenBlueMat,
    frontWheelGroups,
    allWheelMeshes,
    cabinMesh,
    length,
    width,
    height: rideHeight + height + cabinHeight,
  };
}
