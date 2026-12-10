/**
 * 3D Humanoid Player Character Avatar for Apex Horizon: Nepal.
 * Supports stylized Nepali political figures and custom drivers with:
 * - Authentic procedural Palpali Dhaka Topi & Bhadgaunle Topi geometry/textures
 * - Tailored Nepali Coat, Daura Suruwal hem, V-lapels, scarves & racing suits
 * - Expressive facial accessories (dark shades, clear-frame glasses, beard/mustache)
 * - Articulated walk, sprint, jump, punch, and idle breathing animations
 * - Clean GPU resource disposal on live character swap
 */

import * as THREE from 'three';
import { CharacterProfile, NEPALI_CHARACTERS } from './gameTypes';
import { drawPoliticianPortrait, getPoliticianFaceTexture } from './politicianPortraits';

export interface CharacterParts {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  shadowMesh: THREE.Mesh;
}

let cachedDhakaTexture: THREE.CanvasTexture | null = null;
let cachedShadowTexture: THREE.CanvasTexture | null = null;

/**
 * Generates an authentic woven Palpali Dhaka Topi diamond/chevron pattern texture.
 */
function getDhakaTopiTexture(): THREE.CanvasTexture {
  if (cachedDhakaTexture) return cachedDhakaTexture;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Deep crimson Dhaka base fabric
    ctx.fillStyle = '#9f1239';
    ctx.fillRect(0, 0, 256, 128);

    // Woven horizontal stripes
    const bandColors = ['#dc2626', '#f59e0b', '#0f172a', '#f8fafc', '#15803d', '#dc2626'];
    for (let y = 0; y < 128; y += 16) {
      ctx.fillStyle = bandColors[(y / 16) % bandColors.length];
      ctx.globalAlpha = 0.35;
      ctx.fillRect(0, y, 256, 6);
    }
    ctx.globalAlpha = 1;

    // Iconic geometric Dhaka diamonds
    for (let row = 0; row < 4; row++) {
      const cy = row * 32 + 16;
      for (let col = 0; col < 8; col++) {
        const cx = col * 32 + (row % 2 === 0 ? 16 : 0);

        // Outer gold diamond
        ctx.beginPath();
        ctx.moveTo(cx, cy - 12);
        ctx.lineTo(cx + 12, cy);
        ctx.lineTo(cx, cy + 12);
        ctx.lineTo(cx - 12, cy);
        ctx.closePath();
        ctx.fillStyle = row % 2 === 0 ? '#facc15' : '#f8fafc';
        ctx.fill();

        // Inner crimson / midnight diamond
        ctx.beginPath();
        ctx.moveTo(cx, cy - 7);
        ctx.lineTo(cx + 7, cy);
        ctx.lineTo(cx, cy + 7);
        ctx.lineTo(cx - 7, cy);
        ctx.closePath();
        ctx.fillStyle = col % 2 === 0 ? '#0f172a' : '#dc143c';
        ctx.fill();

        // Center white dot
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx - 2, cy - 2, 4, 4);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  cachedDhakaTexture = tex;
  return tex;
}

function getContactShadowTexture(): THREE.CanvasTexture {
  if (cachedShadowTexture) return cachedShadowTexture;

  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d');
  if (sCtx) {
    const grad = sCtx.createRadialGradient(64, 64, 10, 64, 64, 60);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(shadowCanvas);
  cachedShadowTexture = tex;
  return tex;
}

/**
 * Shared helper that builds an anatomically sculpted 3D head mapped with the politician's
 * high-resolution portrait face texture + 3D relief nose, ears, hair, eyewear, and Nepali headwear.
 */
function populateHeadDetails(headGroup: THREE.Group, profile: CharacterProfile, scale = 1.0) {
  const skinMat = new THREE.MeshStandardMaterial({
    color: profile.skinColor,
    roughness: 0.62,
    metalness: 0.04,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: profile.hairColor,
    roughness: 0.82,
    metalness: 0.05,
  });

  // 1. Anatomical Neck Cylinder
  const neckMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056 * scale, 0.066 * scale, 0.12 * scale, 14),
    skinMat
  );
  neckMesh.position.set(0, -0.145 * scale, -0.01 * scale);
  headGroup.add(neckMesh);

  // 2. Sculpted Rounded Cranium & Contoured Jawline (replaces blocky box head)
  const craniumGeo = new THREE.SphereGeometry(0.132 * scale, 22, 18);
  craniumGeo.scale(0.95, 1.12, 0.96);
  const headMesh = new THREE.Mesh(craniumGeo, skinMat);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Sculpted Chin & Jawline Taper
  const jawMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.114 * scale, 0.082 * scale, 0.11 * scale, 16),
    skinMat
  );
  jawMesh.position.set(0, -0.068 * scale, 0.008 * scale);
  headGroup.add(jawMesh);

  // 3. Curved High-Resolution Politician Face Portrait Surface on Front of 3D Head
  const faceGeo = new THREE.PlaneGeometry(0.22 * scale, 0.23 * scale, 14, 10);
  const posAttr = faceGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const px = posAttr.getX(i);
    const py = posAttr.getY(i);
    // Curve the plane smoothly around the front facial contour of the cranium
    const curveZ = Math.cos((px / (0.125 * scale)) * 0.82) * 0.034 * scale - 0.01 * Math.abs(py);
    posAttr.setZ(i, curveZ);
  }
  faceGeo.computeVertexNormals();

  const faceMat = new THREE.MeshStandardMaterial({
    map: getPoliticianFaceTexture(profile),
    roughness: 0.55,
    metalness: 0.02,
  });
  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.position.set(0, -0.005 * scale, 0.101 * scale);
  headGroup.add(faceMesh);

  // 4. Sculpted 3D Ears on Left & Right Sides
  [-0.126, 0.126].forEach((ex) => {
    const earGeo = new THREE.SphereGeometry(0.028 * scale, 10, 10);
    earGeo.scale(0.45, 1.15, 0.75);
    const ear = new THREE.Mesh(earGeo, skinMat);
    ear.position.set(ex * scale, -0.005 * scale, 0);
    headGroup.add(ear);
  });

  // 5. 3D Sculpted Nose Bridge & Tip protruding from face texture
  const noseMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.022 * scale, 0.058 * scale, 8),
    skinMat
  );
  noseMesh.rotation.x = 0.22;
  noseMesh.position.set(0, -0.008 * scale, 0.138 * scale);
  headGroup.add(noseMesh);

  // 6. Sculpted 3D Hair Crown, Back & Side Temples
  const hairCrownGeo = new THREE.SphereGeometry(0.138 * scale, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58);
  hairCrownGeo.scale(0.97, 1.08, 1.0);
  const hairTop = new THREE.Mesh(hairCrownGeo, hairMat);
  hairTop.position.set(0, 0.018 * scale, -0.008 * scale);
  hairTop.rotation.x = -0.18;
  headGroup.add(hairTop);

  // Sideburn temples
  [-0.122, 0.122].forEach((sx) => {
    const sideHair = new THREE.Mesh(
      new THREE.BoxGeometry(0.022 * scale, 0.11 * scale, 0.13 * scale),
      hairMat
    );
    sideHair.position.set(sx * scale, 0.038 * scale, -0.015 * scale);
    headGroup.add(sideHair);
  });

  // Traditional hair bun & subtle tika for Nepali Sari profile
  if (profile.isSari) {
    const hairBun = new THREE.Mesh(
      new THREE.SphereGeometry(0.082 * scale, 12, 12),
      hairMat
    );
    hairBun.position.set(0, -0.01 * scale, -0.155 * scale);
    headGroup.add(hairBun);
  }

  // Facial Hair
  if (profile.facialHair === 'full_beard') {
    const jawBeard = new THREE.Mesh(
      new THREE.BoxGeometry(0.252 * scale, 0.105 * scale, 0.17 * scale),
      hairMat
    );
    jawBeard.position.set(0, -0.095 * scale, 0.048 * scale);
    headGroup.add(jawBeard);

    const stache = new THREE.Mesh(
      new THREE.BoxGeometry(0.11 * scale, 0.026 * scale, 0.03 * scale),
      hairMat
    );
    stache.position.set(0, -0.048 * scale, 0.124 * scale);
    headGroup.add(stache);
  } else if (profile.facialHair === 'mustache') {
    const stache = new THREE.Mesh(
      new THREE.BoxGeometry(0.115 * scale, 0.028 * scale, 0.032 * scale),
      hairMat
    );
    stache.position.set(0, -0.048 * scale, 0.124 * scale);
    headGroup.add(stache);
  } else if (profile.facialHair === 'stubble') {
    const stubbleMat = new THREE.MeshStandardMaterial({
      color: profile.hairColor,
      roughness: 0.9,
      transparent: true,
      opacity: 0.35,
    });
    const stubble = new THREE.Mesh(
      new THREE.BoxGeometry(0.246 * scale, 0.08 * scale, 0.14 * scale),
      stubbleMat
    );
    stubble.position.set(0, -0.092 * scale, 0.055 * scale);
    headGroup.add(stubble);
  }

  // Eyewear / Sunglasses / Cyber Visor
  if (profile.glassesStyle === 'dark_shades') {
    const shadeMat = new THREE.MeshStandardMaterial({
      color: 0x050608,
      roughness: 0.08,
      metalness: 0.85,
    });
    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(0.262 * scale, 0.02 * scale, 0.04 * scale),
      shadeMat
    );
    bridge.position.set(0, 0.038 * scale, 0.124 * scale);
    headGroup.add(bridge);

    [-0.062, 0.062].forEach((gx) => {
      const lens = new THREE.Mesh(
        new THREE.BoxGeometry(0.095 * scale, 0.056 * scale, 0.032 * scale),
        shadeMat
      );
      lens.position.set(gx * scale, 0.028 * scale, 0.128 * scale);
      headGroup.add(lens);
    });
  } else if (profile.glassesStyle === 'clear_frames') {
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.25,
      metalness: 0.85,
    });
    const clearLensMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.06,
      metalness: 0.2,
      transparent: true,
      opacity: 0.42,
    });
    [-0.06, 0.06].forEach((gx) => {
      const lens = new THREE.Mesh(
        new THREE.BoxGeometry(0.082 * scale, 0.048 * scale, 0.02 * scale),
        clearLensMat
      );
      lens.position.set(gx * scale, 0.03 * scale, 0.128 * scale);
      headGroup.add(lens);

      const topRim = new THREE.Mesh(
        new THREE.BoxGeometry(0.09 * scale, 0.011 * scale, 0.026 * scale),
        frameMat
      );
      topRim.position.set(gx * scale, 0.055 * scale, 0.128 * scale);
      headGroup.add(topRim);
    });
    const noseBridge = new THREE.Mesh(
      new THREE.BoxGeometry(0.04 * scale, 0.01 * scale, 0.024 * scale),
      frameMat
    );
    noseBridge.position.set(0, 0.04 * scale, 0.128 * scale);
    headGroup.add(noseBridge);
  } else if (profile.glassesStyle === 'visor') {
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x00aacc,
      emissiveIntensity: 0.4,
      roughness: 0.05,
      metalness: 0.95,
    });
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.26 * scale, 0.075 * scale, 0.11 * scale),
      visorMat
    );
    visor.position.set(0, 0.035 * scale, 0.095 * scale);
    headGroup.add(visor);
  }

  // Headwear: Traditional Nepali Dhaka Topi, Bhadgaunle Topi, or Racing Cap
  if (profile.topiStyle === 'dhaka') {
    const dhakaMat = new THREE.MeshStandardMaterial({
      map: getDhakaTopiTexture(),
      roughness: 0.85,
      metalness: 0.05,
    });
    const topiGroup = new THREE.Group();
    topiGroup.position.set(0, 0.175 * scale, -0.01 * scale);
    topiGroup.rotation.x = -0.08;
    topiGroup.rotation.z = 0.06;

    // Lower topi band + tall tapered crown (classic tilted Nepali silhouette)
    const topiBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.255 * scale, 0.135 * scale, 0.255 * scale),
      dhakaMat
    );
    topiBase.castShadow = true;
    topiGroup.add(topiBase);

    const topiPeak = new THREE.Mesh(
      new THREE.BoxGeometry(0.18 * scale, 0.065 * scale, 0.24 * scale),
      dhakaMat
    );
    topiPeak.position.set(0.025 * scale, 0.075 * scale, 0);
    topiPeak.rotation.z = -0.18;
    topiGroup.add(topiPeak);

    headGroup.add(topiGroup);
  } else if (profile.topiStyle === 'bhadgaunle') {
    const bhadMat = new THREE.MeshStandardMaterial({
      color: 0x111216,
      roughness: 0.88,
      metalness: 0.06,
    });
    const topiGroup = new THREE.Group();
    topiGroup.position.set(0, 0.17 * scale, -0.01 * scale);
    topiGroup.rotation.x = -0.06;
    topiGroup.rotation.z = 0.05;

    const topiBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.255 * scale, 0.13 * scale, 0.255 * scale),
      bhadMat
    );
    topiBase.castShadow = true;
    topiGroup.add(topiBase);

    const topiPeak = new THREE.Mesh(
      new THREE.BoxGeometry(0.175 * scale, 0.06 * scale, 0.238 * scale),
      bhadMat
    );
    topiPeak.position.set(0.022 * scale, 0.07 * scale, 0);
    topiPeak.rotation.z = -0.16;
    topiGroup.add(topiPeak);

    // Subtle crimson-gold Nepali lapel emblem on the Bhadgaunle Topi
    const emblem = new THREE.Mesh(
      new THREE.BoxGeometry(0.034 * scale, 0.034 * scale, 0.015 * scale),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.2 })
    );
    emblem.position.set(-0.07 * scale, 0.015 * scale, 0.128 * scale);
    topiGroup.add(emblem);

    headGroup.add(topiGroup);
  } else if (profile.topiStyle === 'cap') {
    const capMat = new THREE.MeshStandardMaterial({ color: 0x090c14, roughness: 0.5 });
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.26 * scale, 0.1 * scale, 0.26 * scale),
      capMat
    );
    cap.position.set(0, 0.14 * scale, 0);
    headGroup.add(cap);

    const brim = new THREE.Mesh(
      new THREE.BoxGeometry(0.24 * scale, 0.022 * scale, 0.14 * scale),
      capMat
    );
    brim.position.set(0, 0.1 * scale, 0.16 * scale);
    headGroup.add(brim);
  }
}

/**
 * Builds a seated upper-body driver mesh matching the selected Nepali character profile
 * so the driver inside the supercar cockpit visibly wears the same coat, topi, and shades.
 */
export function buildSeatedDriverFigure(profile: CharacterProfile): THREE.Group {
  const driverFigure = new THREE.Group();
  driverFigure.position.set(-0.32, 0.48, -0.2);

  const coatMat = new THREE.MeshStandardMaterial({
    color: profile.coatColor,
    roughness: 0.65,
    metalness: 0.08,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: profile.innerShirtColor,
    roughness: 0.78,
    metalness: 0.04,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: profile.accentColor,
    roughness: 0.4,
    metalness: 0.3,
  });

  // Torso Coat
  const dTorso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.22), coatMat);
  dTorso.position.y = 0.24;
  driverFigure.add(dTorso);

  // Inner Daura / Shirt V-chest
  const dShirt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.232), shirtMat);
  dShirt.position.set(0, 0.29, 0.005);
  driverFigure.add(dShirt);

  // Scarf / Lapel Pin Accent
  if (profile.hasShawl) {
    const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.245), accentMat);
    scarf.position.set(0.08, 0.26, 0.01);
    driverFigure.add(scarf);
  } else {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.02), accentMat);
    pin.position.set(0.1, 0.32, 0.118);
    driverFigure.add(pin);
  }

  // Head + Nepali Topi / Shades
  const headHolder = new THREE.Group();
  headHolder.position.set(0, 0.54, 0.02);
  populateHeadDetails(headHolder, profile, 0.86);
  driverFigure.add(headHolder);

  // Arms gripping steering wheel (waistcoat characters show kurta sleeves)
  const sleeveMat = profile.isWaistcoat ? shirtMat : coatMat;
  const dArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.32, 8), sleeveMat);
  dArmL.rotation.set(-0.6, 0.2, 0);
  dArmL.position.set(-0.16, 0.3, 0.16);
  driverFigure.add(dArmL);

  const dArmR = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.32, 8), sleeveMat);
  dArmR.rotation.set(-0.6, -0.2, 0);
  dArmR.position.set(0.16, 0.3, 0.16);
  driverFigure.add(dArmR);

  return driverFigure;
}

/**
 * Builds a static standing 3D NPC character figure (used inside Singha Durbar Hall & landmarks)
 * with a floating 3D overhead Portrait & Nameplate Sprite.
 */
export function buildNpcCharacterMesh(profile: CharacterProfile): THREE.Group {
  const npc = new CharacterAvatar(profile);
  npc.parts.shadowMesh.visible = false;

  // Floating 3D overhead portrait & nameplate badge above indoor politician NPC
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'rgba(7, 10, 18, 0.9)';
    ctx.beginPath();
    ctx.roundRect(8, 12, 368, 88, 22);
    ctx.fill();

    ctx.strokeStyle = profile.accentColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(8, 12, 368, 88, 22);
    ctx.stroke();

    // Circular portrait medallion
    ctx.save();
    ctx.beginPath();
    ctx.arc(54, 56, 34, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(20, 22);
    drawPoliticianPortrait(ctx, profile, 68, 'portrait');
    ctx.restore();

    ctx.strokeStyle = profile.accentColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(54, 56, 34, 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px "Space Grotesk", sans-serif';
    ctx.fillText(profile.name, 100, 48);

    ctx.fillStyle = '#fde047';
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(profile.role, 100, 74);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const spriteMat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(1.65, 0.48, 1);
  sprite.position.set(0, 1.98, 0);
  npc.mesh.add(sprite);

  return npc.mesh;
}

function disposeHierarchy(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      m.geometry?.dispose();
      if (Array.isArray(m.material)) {
        m.material.forEach((mat) => mat.dispose());
      } else if (m.material) {
        m.material.dispose();
      }
    }
  });
}

export class CharacterAvatar {
  public mesh: THREE.Group;
  public parts: CharacterParts;
  public currentProfile: CharacterProfile;
  private animCycle = 0;
  private punchTimer = 0;

  constructor(profile: CharacterProfile = NEPALI_CHARACTERS[0]) {
    this.mesh = new THREE.Group();
    this.currentProfile = profile;
    this.parts = this.buildCharacterMesh(profile);
    this.mesh.add(this.parts.root);
  }

  /**
   * Hot-swaps the 3D character model to another Nepali leader or custom driver without resetting position.
   */
  public setCharacter(profile: CharacterProfile) {
    if (this.currentProfile.id === profile.id) return;
    this.currentProfile = profile;

    if (this.parts?.root) {
      this.mesh.remove(this.parts.root);
      disposeHierarchy(this.parts.root);
    }

    this.parts = this.buildCharacterMesh(profile);
    this.mesh.add(this.parts.root);
  }

  private buildCharacterMesh(profile: CharacterProfile): CharacterParts {
    const root = new THREE.Group();

    // ==========================================
    // MATERIALS (Distinct PBR Roughness / Metalness)
    // ==========================================
    const coatMat = new THREE.MeshStandardMaterial({
      color: profile.coatColor,
      roughness: profile.id === 'apex_racer' ? 0.35 : 0.72,
      metalness: profile.id === 'apex_racer' ? 0.35 : 0.08,
    });
    const innerShirtMat = new THREE.MeshStandardMaterial({
      color: profile.innerShirtColor,
      roughness: 0.82,
      metalness: 0.03,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: profile.accentColor,
      emissive: profile.id === 'apex_racer' ? profile.accentColor : '#000000',
      emissiveIntensity: profile.id === 'apex_racer' ? 0.4 : 0,
      roughness: 0.35,
      metalness: profile.id === 'apex_racer' ? 0.8 : 0.2,
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: profile.skinColor,
      roughness: 0.72,
      metalness: 0.04,
    });
    const pantsMat = new THREE.MeshStandardMaterial({
      color: profile.pantsColor,
      roughness: 0.8,
      metalness: 0.05,
    });
    const shoeMat = new THREE.MeshStandardMaterial({
      color: profile.shoeColor,
      roughness: 0.28,
      metalness: 0.22,
    });
    const goldPinMat = new THREE.MeshStandardMaterial({
      color: 0xf5c542,
      roughness: 0.2,
      metalness: 0.9,
    });

    // ==========================================
    // TORSO, COAT, DAURA SURUWAL & LAPELS
    // ==========================================
    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = 0.95;
    root.add(torsoGroup);

    // Main tailored jacket / coat torso
    const torsoMesh = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.55, 0.26), coatMat);
    torsoMesh.castShadow = true;
    torsoGroup.add(torsoMesh);

    if (profile.id === 'apex_racer') {
      // Racing Stripe & Cyber Collar
      const stripeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 0.27), accentMat);
      torsoGroup.add(stripeMesh);

      const collarMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.28), accentMat);
      collarMesh.position.y = 0.28;
      torsoGroup.add(collarMesh);
    } else {
      // Inner Shirt / Traditional Daura Front Panel
      const shirtPanel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.272), innerShirtMat);
      shirtPanel.position.set(0, 0.05, 0.004);
      torsoGroup.add(shirtPanel);

      // Stand-up Collar (Nepali Daura / Mandarin style)
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.24), innerShirtMat);
      collar.position.set(0, 0.295, 0);
      torsoGroup.add(collar);

      // Sculpted Coat Lapels (Left & Right)
      [-0.12, 0.12].forEach((lx) => {
        const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.035), coatMat);
        lapel.position.set(lx, 0.11, 0.135);
        lapel.rotation.z = lx > 0 ? 0.16 : -0.16;
        torsoGroup.add(lapel);
      });

      // Coat buttons
      [-0.04, -0.14].forEach((by) => {
        const btn = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.02), goldPinMat);
        btn.position.set(0, by, 0.14);
        torsoGroup.add(btn);
      });

      // Nepal Flag / Brass Lapel Pin
      const lapelPin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.02), accentMat);
      lapelPin.position.set(0.14, 0.16, 0.145);
      torsoGroup.add(lapelPin);

      // Traditional Daura Suruwal lower tunic hem below coat
      if (profile.isDauraSuruwal) {
        const dauraHem = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.25), innerShirtMat);
        dauraHem.position.set(0, -0.32, 0);
        dauraHem.castShadow = true;
        torsoGroup.add(dauraHem);
      }

      // Traditional Crimson & Gold Nepali Sari pleated skirt + diagonal gold-trimmed pallu
      if (profile.isSari) {
        const sariSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.26), coatMat);
        sariSkirt.position.set(0, -0.49, 0);
        sariSkirt.castShadow = true;
        torsoGroup.add(sariSkirt);

        const sariGoldHem = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.065, 0.27), accentMat);
        sariGoldHem.position.set(0, -0.74, 0);
        torsoGroup.add(sariGoldHem);

        const sariPallu = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.045), coatMat);
        sariPallu.position.set(-0.04, 0.02, 0.144);
        sariPallu.rotation.z = -0.36;
        torsoGroup.add(sariPallu);

        const sariGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.56, 0.05), accentMat);
        sariGoldTrim.position.set(0.02, 0.02, 0.148);
        sariGoldTrim.rotation.z = -0.36;
        torsoGroup.add(sariGoldTrim);
      } else if (profile.hasShawl) {
        // Draped Shawl / Scarf accent (e.g. sky-blue scarf or mountain scarf)
        const shawlFront = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.58, 0.04), accentMat);
        shawlFront.position.set(-0.14, 0.0, 0.142);
        torsoGroup.add(shawlFront);

        const shawlBack = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.48, 0.04), accentMat);
        shawlBack.position.set(-0.14, 0.05, -0.142);
        torsoGroup.add(shawlBack);

        const shawlShoulder = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.31), accentMat);
        shawlShoulder.position.set(-0.14, 0.285, 0);
        torsoGroup.add(shawlShoulder);
      }
    }

    // ==========================================
    // HEAD & NEPALI HEADWEAR / FACIAL FEATURES
    // ==========================================
    const headGroup = new THREE.Group();
    headGroup.position.y = 0.43;
    torsoGroup.add(headGroup);
    populateHeadDetails(headGroup, profile, 1.0);

    // ==========================================
    // SCULPTED ANATOMICAL ARMS, SHOULDERS & HANDS
    // ==========================================
    const shoulderGeo = new THREE.SphereGeometry(0.072, 12, 10);
    const armGeo = new THREE.CylinderGeometry(0.068, 0.054, 0.48, 12);
    const cuffGeo = new THREE.CylinderGeometry(0.056, 0.056, 0.045, 12);
    const handGeo = new THREE.SphereGeometry(0.056, 12, 10);
    handGeo.scale(0.88, 1.15, 0.95);
    // Waistcoat profiles show crisp kurta sleeves instead of jacket sleeves
    const armMaterial = profile.isWaistcoat ? innerShirtMat : coatMat;

    const buildArm = (xPos: number) => {
      const armGroup = new THREE.Group();
      armGroup.position.set(xPos, 0.21, 0);

      const shoulderMesh = new THREE.Mesh(shoulderGeo, armMaterial);
      armGroup.add(shoulderMesh);

      const armMesh = new THREE.Mesh(armGeo, armMaterial);
      armMesh.position.y = -0.22;
      armMesh.castShadow = true;
      armGroup.add(armMesh);

      if (profile.id !== 'apex_racer') {
        const cuff = new THREE.Mesh(cuffGeo, profile.isSari ? accentMat : innerShirtMat);
        cuff.position.y = -0.46;
        armGroup.add(cuff);
      }

      const hand = new THREE.Mesh(handGeo, skinMat);
      hand.position.y = -0.52;
      armGroup.add(hand);
      torsoGroup.add(armGroup);
      return armGroup;
    };

    const leftArmGroup = buildArm(-0.295);
    const rightArmGroup = buildArm(0.295);

    // ==========================================
    // SCULPTED LEGS / SURUWAL / CONTOURED SHOES
    // ==========================================
    const legTopR = profile.isDauraSuruwal ? 0.082 : 0.088;
    const legBotR = profile.isDauraSuruwal ? 0.062 : 0.074;
    const legGeo = new THREE.CylinderGeometry(legTopR, legBotR, 0.54, 14);
    const shoeGeo = new THREE.BoxGeometry(0.145, 0.1, 0.26);
    const shoeTipGeo = new THREE.CylinderGeometry(0.07, 0.072, 0.1, 12);
    const soleGeo = new THREE.BoxGeometry(0.15, 0.028, 0.265);
    const soleMat = new THREE.MeshStandardMaterial({
      color: profile.id === 'apex_racer' ? 0xff0055 : 0x09090b,
      emissive: profile.id === 'apex_racer' ? 0xff0055 : 0x000000,
      emissiveIntensity: profile.id === 'apex_racer' ? 0.6 : 0,
      roughness: 0.4,
    });

    const buildLeg = (xPos: number) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(xPos, 0.72, 0);
      const legMesh = new THREE.Mesh(legGeo, pantsMat);
      legMesh.position.y = -0.25;
      legMesh.castShadow = true;
      legGroup.add(legMesh);

      const shoe = new THREE.Mesh(shoeGeo, shoeMat);
      shoe.position.set(0, -0.52, 0.035);
      legGroup.add(shoe);

      const shoeTip = new THREE.Mesh(shoeTipGeo, shoeMat);
      shoeTip.position.set(0, -0.52, 0.145);
      legGroup.add(shoeTip);

      const sole = new THREE.Mesh(soleGeo, soleMat);
      sole.position.set(0, -0.578, 0.035);
      legGroup.add(sole);

      root.add(legGroup);
      return legGroup;
    };

    const leftLegGroup = buildLeg(-0.13);
    const rightLegGroup = buildLeg(0.13);

    // ==========================================
    // GROUND CONTACT SHADOW DECAL
    // ==========================================
    const shadowMat = new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(),
      transparent: true,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = 0.02;
    root.add(shadowMesh);

    return {
      root,
      torso: torsoGroup,
      head: headGroup,
      leftArm: leftArmGroup,
      rightArm: rightArmGroup,
      leftLeg: leftLegGroup,
      rightLeg: rightLegGroup,
      shadowMesh,
    };
  }

  /**
   * Updates position, rotation, and kinematic stride animations.
   */
  public update(
    delta: number,
    posX: number,
    posY: number,
    posZ: number,
    heading: number,
    isMoving: boolean,
    isRunning: boolean,
    isJumping: boolean
  ) {
    this.mesh.position.set(posX, posY, posZ);
    this.mesh.rotation.y = heading;

    const animSpeed = isRunning ? 16 : 9.5;
    if (isMoving && !isJumping) {
      this.animCycle += delta * animSpeed;
    } else {
      this.animCycle = THREE.MathUtils.lerp(
        this.animCycle,
        Math.round(this.animCycle / Math.PI) * Math.PI,
        delta * 6
      );
    }

    if (this.punchTimer > 0) {
      this.punchTimer -= delta;
    }

    const { torso, head, leftArm, rightArm, leftLeg, rightLeg } = this.parts;

    if (isJumping) {
      leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, -0.65, delta * 12);
      rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, -0.45, delta * 12);
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, -0.9, delta * 12);
      rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, -0.9, delta * 12);
      torso.position.y = 0.98;
    } else if (isMoving) {
      const legAmplitude = isRunning ? 0.95 : 0.6;
      const armAmplitude = isRunning ? 1.05 : 0.65;
      const sinC = Math.sin(this.animCycle);

      leftLeg.rotation.x = sinC * legAmplitude;
      rightLeg.rotation.x = -sinC * legAmplitude;

      if (this.punchTimer <= 0) {
        leftArm.rotation.x = -sinC * armAmplitude;
        rightArm.rotation.x = sinC * armAmplitude;
        leftArm.rotation.z = Math.cos(this.animCycle * 0.5) * 0.08 - 0.08;
        rightArm.rotation.z = -(Math.cos(this.animCycle * 0.5) * 0.08 - 0.08);
      }

      const bounce = Math.abs(Math.sin(this.animCycle)) * (isRunning ? 0.06 : 0.035);
      torso.position.y = 0.95 + bounce;
      torso.rotation.x = isRunning ? 0.12 : 0.04;
      head.rotation.x = isRunning ? -0.06 : 0;
    } else {
      const breath = Math.sin(performance.now() * 0.003) * 0.015;
      torso.position.y = 0.95 + breath;
      torso.rotation.x = 0;
      head.rotation.x = breath * 0.5;

      leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, 0, delta * 8);
      rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, 0, delta * 8);
      leftLeg.rotation.z = -0.04;
      rightLeg.rotation.z = 0.04;

      if (this.punchTimer <= 0) {
        leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, 0.05, delta * 8);
        rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, -0.05, delta * 8);
        leftArm.rotation.z = -0.08;
        rightArm.rotation.z = 0.08;
      }
    }

    if (this.punchTimer > 0) {
      rightArm.rotation.x = -1.4;
      rightArm.rotation.y = 0.3;
      rightArm.position.z = 0.15;
    } else {
      rightArm.rotation.y = 0;
      rightArm.position.z = 0;
    }
  }

  public triggerPunch() {
    this.punchTimer = 0.25;
  }
}
