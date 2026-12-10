/**
 * High-Detail Procedural Politician Face & Portrait Generator
 * Renders recognizable, realistic shaded portraits and 3D head UV face textures for all 15 characters:
 * - Y. S. Jagan Mohan Reddy ('ys_jagan')
 * - N. Chandrababu Naidu ('chandrababu_naidu')
 * - Balen Shah ('balen_shah')
 * - KP Sharma Oli ('kp_oli')
 * - Pushpa Kamal Dahal 'Prachanda' ('prachanda')
 * - Sher Bahadur Deuba ('sher_bahadur_deuba')
 * - Rabi Lamichhane ('rabi_lamichhane')
 * - Gagan Thapa ('gagan_thapa')
 * - Madhav Kumar Nepal ('madhav_nepal')
 * - Dr. Baburam Bhattarai ('baburam_bhattarai')
 * - Harka Sampang ('harka_sampang')
 * - Rajendra Lingden ('rajendra_lingden')
 * - Upendra Yadav ('upendra_yadav')
 * - Bidya Devi Bhandari ('bidya_bhandari')
 * - Himalayan Driver ('apex_racer')
 */

import * as THREE from 'three';
import { CharacterId, CharacterProfile, getCharacterProfile } from './gameTypes';

interface PoliticianFacialTraits {
  faceWidth: number; // 0.88 (slender) to 1.08 (round/broad)
  jawRoundness: number; // 0.2 (sharp) to 0.9 (soft/round)
  smileIntensity: number; // 0.1 (composed) to 1.0 (broad cheerful smile showing teeth)
  showTeeth: boolean;
  wrinkleDepth: number; // 0.0 (youthful) to 0.85 (senior statesman)
  browThickness: number;
  browArch: number;
  hairStyle:
    | 'jagan_parted'
    | 'cbn_silver'
    | 'balen_wavy'
    | 'prachanda_swept'
    | 'rabi_modern'
    | 'gagan_curls'
    | 'bhandari_bun'
    | 'short_temples';
  beardStyle:
    | 'jagan_mustache'
    | 'cbn_white_beard'
    | 'balen_full_dark'
    | 'oli_white_mustache'
    | 'prachanda_mustache'
    | 'clean'
    | 'light_stubble';
  foreheadTikka?: boolean;
  namastePose?: boolean;
  stoleColor?: string;
}

const POLITICIAN_TRAITS: Record<CharacterId, PoliticianFacialTraits> = {
  ys_jagan: {
    faceWidth: 0.96,
    jawRoundness: 0.48,
    smileIntensity: 0.95,
    showTeeth: true,
    wrinkleDepth: 0.22,
    browThickness: 1.25,
    browArch: 0.3,
    hairStyle: 'jagan_parted',
    beardStyle: 'jagan_mustache',
    stoleColor: '#1d4ed8',
  },
  chandrababu_naidu: {
    faceWidth: 0.94,
    jawRoundness: 0.45,
    smileIntensity: 0.45,
    showTeeth: false,
    wrinkleDepth: 0.72,
    browThickness: 1.0,
    browArch: 0.18,
    hairStyle: 'cbn_silver',
    beardStyle: 'cbn_white_beard',
    stoleColor: '#eab308',
  },
  balen_shah: {
    faceWidth: 0.91,
    jawRoundness: 0.25,
    smileIntensity: 0.35,
    showTeeth: false,
    wrinkleDepth: 0.08,
    browThickness: 1.3,
    browArch: 0.25,
    hairStyle: 'balen_wavy',
    beardStyle: 'balen_full_dark',
  },
  kp_oli: {
    faceWidth: 1.06,
    jawRoundness: 0.85,
    smileIntensity: 0.72,
    showTeeth: false,
    wrinkleDepth: 0.78,
    browThickness: 0.95,
    browArch: 0.2,
    hairStyle: 'short_temples',
    beardStyle: 'oli_white_mustache',
  },
  prachanda: {
    faceWidth: 1.02,
    jawRoundness: 0.65,
    smileIntensity: 0.48,
    showTeeth: false,
    wrinkleDepth: 0.68,
    browThickness: 1.15,
    browArch: 0.28,
    hairStyle: 'prachanda_swept',
    beardStyle: 'prachanda_mustache',
  },
  sher_bahadur_deuba: {
    faceWidth: 1.04,
    jawRoundness: 0.8,
    smileIntensity: 0.3,
    showTeeth: false,
    wrinkleDepth: 0.82,
    browThickness: 0.95,
    browArch: 0.15,
    hairStyle: 'short_temples',
    beardStyle: 'clean',
  },
  rabi_lamichhane: {
    faceWidth: 0.95,
    jawRoundness: 0.42,
    smileIntensity: 0.55,
    showTeeth: false,
    wrinkleDepth: 0.2,
    browThickness: 1.1,
    browArch: 0.22,
    hairStyle: 'rabi_modern',
    beardStyle: 'light_stubble',
    stoleColor: '#0284c7',
  },
  gagan_thapa: {
    faceWidth: 0.93,
    jawRoundness: 0.38,
    smileIntensity: 0.6,
    showTeeth: false,
    wrinkleDepth: 0.25,
    browThickness: 1.2,
    browArch: 0.3,
    hairStyle: 'gagan_curls',
    beardStyle: 'light_stubble',
  },
  madhav_nepal: {
    faceWidth: 1.0,
    jawRoundness: 0.7,
    smileIntensity: 0.52,
    showTeeth: false,
    wrinkleDepth: 0.72,
    browThickness: 1.0,
    browArch: 0.2,
    hairStyle: 'short_temples',
    beardStyle: 'oli_white_mustache',
  },
  baburam_bhattarai: {
    faceWidth: 0.95,
    jawRoundness: 0.55,
    smileIntensity: 0.42,
    showTeeth: false,
    wrinkleDepth: 0.74,
    browThickness: 1.0,
    browArch: 0.18,
    hairStyle: 'short_temples',
    beardStyle: 'oli_white_mustache',
  },
  harka_sampang: {
    faceWidth: 0.98,
    jawRoundness: 0.5,
    smileIntensity: 0.75,
    showTeeth: true,
    wrinkleDepth: 0.22,
    browThickness: 1.1,
    browArch: 0.25,
    hairStyle: 'short_temples',
    beardStyle: 'clean',
    stoleColor: '#dc2626',
  },
  rajendra_lingden: {
    faceWidth: 0.97,
    jawRoundness: 0.52,
    smileIntensity: 0.45,
    showTeeth: false,
    wrinkleDepth: 0.42,
    browThickness: 1.05,
    browArch: 0.2,
    hairStyle: 'short_temples',
    beardStyle: 'clean',
  },
  upendra_yadav: {
    faceWidth: 1.01,
    jawRoundness: 0.65,
    smileIntensity: 0.48,
    showTeeth: false,
    wrinkleDepth: 0.58,
    browThickness: 1.1,
    browArch: 0.22,
    hairStyle: 'short_temples',
    beardStyle: 'prachanda_mustache',
    stoleColor: '#16a34a',
  },
  bidya_bhandari: {
    faceWidth: 0.96,
    jawRoundness: 0.78,
    smileIntensity: 0.65,
    showTeeth: false,
    wrinkleDepth: 0.35,
    browThickness: 0.85,
    browArch: 0.35,
    hairStyle: 'bhandari_bun',
    beardStyle: 'clean',
    foreheadTikka: true,
  },
  apex_racer: {
    faceWidth: 0.92,
    jawRoundness: 0.3,
    smileIntensity: 0.5,
    showTeeth: false,
    wrinkleDepth: 0.05,
    browThickness: 1.1,
    browArch: 0.2,
    hairStyle: 'rabi_modern',
    beardStyle: 'light_stubble',
  },
};

const portraitDataUrlCache = new Map<string, string>();
const faceTextureCache = new Map<CharacterId, THREE.CanvasTexture>();

/**
 * Draws a rich, shaded, realistic-style portrait of the politician onto a 2D canvas context.
 */
export function drawPoliticianPortrait(
  ctx: CanvasRenderingContext2D,
  profile: CharacterProfile,
  size: number,
  mode: 'portrait' | 'face_uv' = 'portrait'
): void {
  const traits = POLITICIAN_TRAITS[profile.id] || POLITICIAN_TRAITS.balen_shah;
  const s = size / 256; // normalized scale factor relative to 256x256 coordinate space

  ctx.save();
  ctx.scale(s, s);

  if (mode === 'face_uv') {
    // Fill entire UV map with realistic shaded skin tone
    ctx.fillStyle = profile.skinColor;
    ctx.fillRect(0, 0, 256, 256);

    const skinGrad = ctx.createRadialGradient(128, 122, 18, 128, 128, 135);
    skinGrad.addColorStop(0, lightenHex(profile.skinColor, 18));
    skinGrad.addColorStop(0.65, profile.skinColor);
    skinGrad.addColorStop(1, darkenHex(profile.skinColor, 24));
    ctx.fillStyle = skinGrad;
    ctx.fillRect(0, 0, 256, 256);

    // Draw zoomed-in facial features centered on the 3D head front face
    ctx.translate(128, 132);
    ctx.scale(1.42, 1.42);
    ctx.translate(-128, -124);
    drawFacialFeaturesOnly(ctx, profile, traits);
    ctx.restore();
    return;
  }

  // 1. Studio Portrait Backdrop with Politician's Signature Aura
  const bgGrad = ctx.createRadialGradient(128, 105, 16, 128, 128, 155);
  bgGrad.addColorStop(0, profile.accentColor);
  bgGrad.addColorStop(0.48, profile.badgeColor);
  bgGrad.addColorStop(1, '#05070c');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle rim halo behind head
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.arc(128, 118, 86, 0, Math.PI * 2);
  ctx.fill();

  // 2. Shoulders, Suit / Daura Suruwal / Kurta & Stole
  drawTorsoAndAttire(ctx, profile, traits);

  // 3. Neck with anatomical shadow under chin
  const neckGrad = ctx.createLinearGradient(104, 155, 152, 200);
  neckGrad.addColorStop(0, darkenHex(profile.skinColor, 26));
  neckGrad.addColorStop(0.5, darkenHex(profile.skinColor, 12));
  neckGrad.addColorStop(1, darkenHex(profile.skinColor, 28));
  ctx.fillStyle = neckGrad;
  ctx.beginPath();
  ctx.roundRect(104, 154, 48, 48, 14);
  ctx.fill();

  // 4. Back hair layer (for bun or full hair volume)
  if (traits.hairStyle === 'bhandari_bun') {
    ctx.fillStyle = profile.hairColor;
    ctx.beginPath();
    ctx.arc(128, 92, 58, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Ears with inner concha shading
  const earOffset = 54 * traits.faceWidth;
  [-1, 1].forEach((dir) => {
    const ex = 128 + dir * earOffset;
    ctx.fillStyle = darkenHex(profile.skinColor, 10);
    ctx.beginPath();
    ctx.ellipse(ex, 122, 10, 19, dir * 0.12, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = darkenHex(profile.skinColor, 32);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ex - dir * 2, 122, 6, 0, Math.PI * 1.4);
    ctx.stroke();
  });

  // 6. Sculpted Anatomical Cranium & Jawline with 3D Skin Shading
  const fw = 54 * traits.faceWidth;
  const jawW = fw * (0.72 + traits.jawRoundness * 0.2);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(128 - fw, 96);
  ctx.bezierCurveTo(128 - fw, 52, 128 + fw, 52, 128 + fw, 96);
  ctx.bezierCurveTo(128 + fw, 134, 128 + jawW, 162, 128, 174);
  ctx.bezierCurveTo(128 - jawW, 162, 128 - fw, 134, 128 - fw, 96);
  ctx.closePath();

  const faceGrad = ctx.createRadialGradient(122, 102, 12, 128, 118, 72);
  faceGrad.addColorStop(0, lightenHex(profile.skinColor, 20));
  faceGrad.addColorStop(0.58, profile.skinColor);
  faceGrad.addColorStop(1, darkenHex(profile.skinColor, 24));
  ctx.fillStyle = faceGrad;
  ctx.fill();

  // Cheekbone warm blush / contour highlights
  ctx.fillStyle = 'rgba(244, 114, 182, 0.08)';
  ctx.beginPath();
  ctx.ellipse(100, 126, 15, 10, -0.2, 0, Math.PI * 2);
  ctx.ellipse(156, 126, 15, 10, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 7. Detailed Facial Features (Eyes, Nose, Smile, Mustache/Beard, Wrinkles, Glasses)
  drawFacialFeaturesOnly(ctx, profile, traits);

  // 8. Hair & Iconic Headwear (Dhaka Topi, Bhadgaunle Topi, Cap, or Styled Hair)
  drawHairAndHeadwear(ctx, profile, traits, fw);

  ctx.restore();
}

function drawTorsoAndAttire(
  ctx: CanvasRenderingContext2D,
  profile: CharacterProfile,
  traits: PoliticianFacialTraits
): void {
  // Outer Coat / Kurta / Sari shoulders
  const coatGrad = ctx.createLinearGradient(40, 180, 216, 256);
  coatGrad.addColorStop(0, lightenHex(profile.coatColor, 12));
  coatGrad.addColorStop(1, darkenHex(profile.coatColor, 18));

  ctx.fillStyle = profile.isWaistcoat ? profile.innerShirtColor : coatGrad;
  ctx.beginPath();
  ctx.moveTo(28, 256);
  ctx.quadraticCurveTo(38, 186, 98, 180);
  ctx.lineTo(158, 180);
  ctx.quadraticCurveTo(218, 186, 228, 256);
  ctx.closePath();
  ctx.fill();

  // Waistcoat overlay for Chandrababu, Upendra Yadav, Rabi
  if (profile.isWaistcoat) {
    ctx.fillStyle = coatGrad;
    ctx.beginPath();
    ctx.moveTo(58, 256);
    ctx.lineTo(74, 182);
    ctx.lineTo(182, 182);
    ctx.lineTo(198, 256);
    ctx.closePath();
    ctx.fill();
  }

  // Inner Shirt / Daura V-neck Collar
  ctx.fillStyle = profile.innerShirtColor;
  ctx.beginPath();
  ctx.moveTo(100, 180);
  ctx.lineTo(128, 228);
  ctx.lineTo(156, 180);
  ctx.closePath();
  ctx.fill();

  // Tailored Suit Lapels
  if (!profile.isSari && !profile.isWaistcoat) {
    ctx.strokeStyle = lightenHex(profile.coatColor, 22);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(96, 182);
    ctx.lineTo(124, 232);
    ctx.moveTo(160, 182);
    ctx.lineTo(132, 232);
    ctx.stroke();
  }

  // Signature Angavastram / Stole / Scarf (Yellow for Chandrababu, Blue/Emerald trim for Jagan, Sky Blue for Rabi, Gold Sari border for Bidya Bhandari)
  if (traits.stoleColor || profile.hasShawl || profile.isSari) {
    const stoleCol = traits.stoleColor || profile.accentColor;
    ctx.fillStyle = stoleCol;
    ctx.beginPath();
    ctx.moveTo(74, 182);
    ctx.lineTo(94, 180);
    ctx.lineTo(116, 256);
    ctx.lineTo(90, 256);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(182, 182);
    ctx.lineTo(162, 180);
    ctx.lineTo(140, 256);
    ctx.lineTo(166, 256);
    ctx.closePath();
    ctx.fill();

    // Gold Zari border on stole
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(92, 181);
    ctx.lineTo(113, 256);
    ctx.moveTo(164, 181);
    ctx.lineTo(143, 256);
    ctx.stroke();
  }

  // Lapel Pin Badge
  ctx.fillStyle = profile.accentColor;
  ctx.beginPath();
  ctx.arc(166, 214, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

function drawFacialFeaturesOnly(
  ctx: CanvasRenderingContext2D,
  profile: CharacterProfile,
  traits: PoliticianFacialTraits
): void {
  // 1. Forehead expression lines & nasolabial smile folds
  if (traits.wrinkleDepth > 0.15) {
    ctx.strokeStyle = `rgba(60, 32, 18, ${traits.wrinkleDepth * 0.35})`;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';

    // Forehead creases
    ctx.beginPath();
    ctx.moveTo(104, 82);
    ctx.quadraticCurveTo(128, 79, 152, 82);
    ctx.moveTo(108, 88);
    ctx.quadraticCurveTo(128, 86, 148, 88);
    ctx.stroke();

    // Nasolabial smile folds
    ctx.beginPath();
    ctx.moveTo(112, 126);
    ctx.quadraticCurveTo(102, 138, 105, 150);
    ctx.moveTo(144, 126);
    ctx.quadraticCurveTo(154, 138, 151, 150);
    ctx.stroke();
  }

  // Forehead Crimson Tikka (Bidya Devi Bhandari)
  if (traits.foreheadTikka) {
    ctx.fillStyle = '#dc143c';
    ctx.beginPath();
    ctx.arc(128, 92, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(128, 92, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Realistic Eyes (Sclera, Iris, Pupil, Eyelids, Catchlight)
  [-22, 22].forEach((ox) => {
    const ex = 128 + ox;
    const ey = 109;
    const dir = ox < 0 ? -1 : 1;

    // Eye socket soft shadow
    ctx.fillStyle = 'rgba(70, 35, 20, 0.18)';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sclera (white of eye)
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 10.5, 5.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iris (deep warm brown)
    ctx.fillStyle = '#291811';
    ctx.beginPath();
    ctx.arc(ex, ey, 5.1, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = '#090a0f';
    ctx.beginPath();
    ctx.arc(ex, ey, 2.6, 0, Math.PI * 2);
    ctx.fill();

    // Specular catchlight dot (brings the face to life!)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 1.6, ey - 1.6, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Upper eyelid crease
    ctx.strokeStyle = darkenHex(profile.skinColor, 48);
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(ex, ey + 1, 11, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    // Expressive Eyebrows
    ctx.strokeStyle = profile.hairColor;
    ctx.lineWidth = 3.6 * traits.browThickness;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - dir * 11, ey - 9);
    ctx.quadraticCurveTo(
      ex,
      ey - 13 - traits.browArch * 8,
      ex + dir * 12,
      ey - 8
    );
    ctx.stroke();
  });

  // 3. Sculpted 3D Nose Bridge, Tip & Nostrils
  const noseGrad = ctx.createLinearGradient(120, 106, 136, 132);
  noseGrad.addColorStop(0, lightenHex(profile.skinColor, 22));
  noseGrad.addColorStop(0.55, profile.skinColor);
  noseGrad.addColorStop(1, darkenHex(profile.skinColor, 26));
  ctx.fillStyle = noseGrad;
  ctx.beginPath();
  ctx.moveTo(125, 106);
  ctx.lineTo(119, 130);
  ctx.quadraticCurveTo(128, 136, 137, 130);
  ctx.lineTo(131, 106);
  ctx.closePath();
  ctx.fill();

  // Nostril shadows
  ctx.fillStyle = darkenHex(profile.skinColor, 44);
  ctx.beginPath();
  ctx.ellipse(122, 131.5, 3.2, 1.8, 0.25, 0, Math.PI * 2);
  ctx.ellipse(134, 131.5, 3.2, 1.8, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // 4. Facial Hair (Beard & Mustache tailored per politician)
  drawBeardAndMustache(ctx, profile, traits);

  // 5. Mouth & Characteristic Smile (e.g. Y. S. Jagan's broad smile showing teeth)
  const smileCurve = 4 + traits.smileIntensity * 9;
  if (traits.showTeeth) {
    // Open cheerful smile with teeth
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.moveTo(111, 144);
    ctx.quadraticCurveTo(128, 146, 145, 144);
    ctx.quadraticCurveTo(128, 144 + smileCurve * 1.45, 111, 144);
    ctx.closePath();
    ctx.fill();

    // Bright upper teeth row
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(114, 144.5);
    ctx.quadraticCurveTo(128, 146.5, 142, 144.5);
    ctx.quadraticCurveTo(128, 152, 114, 144.5);
    ctx.closePath();
    ctx.fill();
  } else {
    // Composed statesman smile
    ctx.strokeStyle = '#6b2118';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(112, 146);
    ctx.quadraticCurveTo(128, 146 + smileCurve, 144, 146);
    ctx.stroke();

    // Lower lip highlight
    ctx.strokeStyle = lightenHex(profile.skinColor, 14);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(118, 151 + smileCurve * 0.35);
    ctx.quadraticCurveTo(128, 154 + smileCurve * 0.4, 138, 151 + smileCurve * 0.35);
    ctx.stroke();
  }

  // 6. Signature Eyewear (Balen's Dark Structural Shades, CBN/Oli/Prachanda/Gagan/Baburam Clear Glasses, Racer Visor)
  drawEyewear(ctx, profile);
}

function drawBeardAndMustache(
  ctx: CanvasRenderingContext2D,
  profile: CharacterProfile,
  traits: PoliticianFacialTraits
): void {
  if (traits.beardStyle === 'clean') return;

  if (traits.beardStyle === 'light_stubble') {
    ctx.fillStyle = 'rgba(20, 24, 32, 0.22)';
    ctx.beginPath();
    ctx.arc(128, 136, 39, 0.15, Math.PI - 0.15);
    ctx.fill();
    return;
  }

  if (traits.beardStyle === 'cbn_white_beard') {
    // N. Chandrababu Naidu's iconic full trimmed white beard & mustache
    const beardGrad = ctx.createLinearGradient(90, 128, 166, 176);
    beardGrad.addColorStop(0, '#f8fafc');
    beardGrad.addColorStop(0.5, '#e2e8f0');
    beardGrad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = beardGrad;

    ctx.beginPath();
    ctx.moveTo(84, 118);
    ctx.quadraticCurveTo(84, 166, 128, 178);
    ctx.quadraticCurveTo(172, 166, 172, 118);
    ctx.lineTo(163, 118);
    ctx.quadraticCurveTo(160, 152, 128, 156);
    ctx.quadraticCurveTo(96, 152, 93, 118);
    ctx.closePath();
    ctx.fill();

    // Full white mustache & chin beard
    ctx.beginPath();
    ctx.moveTo(104, 141);
    ctx.quadraticCurveTo(128, 132, 152, 141);
    ctx.quadraticCurveTo(146, 147, 128, 144);
    ctx.quadraticCurveTo(110, 147, 104, 141);
    ctx.closePath();
    ctx.fill();
    return;
  }

  if (traits.beardStyle === 'balen_full_dark') {
    // Balen Shah's signature full dark sculpted beard & mustache
    ctx.fillStyle = '#0f1319';
    ctx.beginPath();
    ctx.moveTo(84, 116);
    ctx.quadraticCurveTo(85, 168, 128, 179);
    ctx.quadraticCurveTo(171, 168, 172, 116);
    ctx.lineTo(162, 116);
    ctx.quadraticCurveTo(158, 150, 128, 155);
    ctx.quadraticCurveTo(98, 150, 94, 116);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(104, 141);
    ctx.quadraticCurveTo(128, 132, 152, 141);
    ctx.quadraticCurveTo(146, 147, 128, 144);
    ctx.quadraticCurveTo(110, 147, 104, 141);
    ctx.closePath();
    ctx.fill();
    return;
  }

  // Mustaches: Jagan (neat dark), KP Oli / Madhav / Baburam (white), Prachanda / Upendra (silver-grey)
  ctx.fillStyle =
    traits.beardStyle === 'jagan_mustache'
      ? '#161920'
      : traits.beardStyle === 'oli_white_mustache'
      ? '#f1f5f9'
      : profile.hairColor;

  ctx.beginPath();
  ctx.moveTo(105, 141);
  ctx.quadraticCurveTo(116, 133, 128, 136);
  ctx.quadraticCurveTo(140, 133, 151, 141);
  ctx.quadraticCurveTo(140, 145, 128, 141);
  ctx.quadraticCurveTo(116, 145, 105, 141);
  ctx.closePath();
  ctx.fill();
}

function drawEyewear(ctx: CanvasRenderingContext2D, profile: CharacterProfile): void {
  if (profile.glassesStyle === 'none') return;

  if (profile.glassesStyle === 'dark_shades') {
    // Balen Shah's iconic square dark sunglasses with crisp specular reflection bars
    ctx.fillStyle = '#05070b';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.6;

    // Left & Right square frames
    ctx.beginPath();
    ctx.roundRect(88, 96, 34, 24, 5);
    ctx.roundRect(134, 96, 34, 24, 5);
    ctx.fill();
    ctx.stroke();

    // Top structural bridge & temple arms
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(75, 102);
    ctx.lineTo(88, 102);
    ctx.moveTo(122, 103);
    ctx.lineTo(134, 103);
    ctx.moveTo(168, 102);
    ctx.lineTo(181, 102);
    ctx.stroke();

    // Diagonal glass reflection slashes
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(94, 114);
    ctx.lineTo(106, 100);
    ctx.moveTo(140, 114);
    ctx.lineTo(152, 100);
    ctx.stroke();
    return;
  }

  if (profile.glassesStyle === 'clear_frames') {
    // Clear prescription frames (Chandrababu Naidu, KP Oli, Prachanda, Rabi, Gagan, Baburam)
    ctx.fillStyle = 'rgba(224, 242, 254, 0.16)';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2.2;

    ctx.beginPath();
    ctx.roundRect(90, 98, 32, 21, 5);
    ctx.roundRect(134, 98, 32, 21, 5);
    ctx.fill();
    ctx.stroke();

    // Bridge & temples
    ctx.beginPath();
    ctx.moveTo(122, 106);
    ctx.lineTo(134, 106);
    ctx.moveTo(76, 105);
    ctx.lineTo(90, 105);
    ctx.moveTo(166, 105);
    ctx.lineTo(180, 105);
    ctx.stroke();

    // Subtle lens glint
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(95, 102);
    ctx.lineTo(103, 102);
    ctx.moveTo(139, 102);
    ctx.lineTo(147, 102);
    ctx.stroke();
    return;
  }

  if (profile.glassesStyle === 'visor') {
    const visorGrad = ctx.createLinearGradient(82, 95, 174, 120);
    visorGrad.addColorStop(0, '#00e5ff');
    visorGrad.addColorStop(0.5, '#0284c7');
    visorGrad.addColorStop(1, '#38bdf8');
    ctx.fillStyle = visorGrad;
    ctx.beginPath();
    ctx.roundRect(82, 95, 92, 24, 8);
    ctx.fill();
  }
}

function drawHairAndHeadwear(
  ctx: CanvasRenderingContext2D,
  profile: CharacterProfile,
  traits: PoliticianFacialTraits,
  fw: number
): void {
  // Always draw side temple hair first
  ctx.fillStyle = profile.hairColor;
  ctx.beginPath();
  ctx.ellipse(128 - fw + 3, 94, 7, 20, -0.1, 0, Math.PI * 2);
  ctx.ellipse(128 + fw - 3, 94, 7, 20, 0.1, 0, Math.PI * 2);
  ctx.fill();

  if (profile.topiStyle === 'dhaka') {
    // Traditional Palpali Dhaka Topi (KP Sharma Oli, Sher Bahadur Deuba, Madhav Nepal)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(128 - fw - 2, 82);
    ctx.lineTo(128 - fw + 10, 32);
    ctx.lineTo(128 + fw - 4, 40);
    ctx.lineTo(128 + fw + 2, 82);
    ctx.quadraticCurveTo(128, 76, 128 - fw - 2, 82);
    ctx.closePath();

    ctx.fillStyle = '#9f1239';
    ctx.fill();
    ctx.clip();

    // Woven geometric Dhaka diamonds
    const colors = ['#facc15', '#f8fafc', '#10b981', '#0f172a'];
    for (let y = 34; y < 84; y += 12) {
      for (let x = 68; x < 190; x += 14) {
        ctx.fillStyle = colors[((x + y) / 2) % colors.length | 0];
        ctx.beginPath();
        ctx.moveTo(x, y - 5);
        ctx.lineTo(x + 6, y);
        ctx.lineTo(x, y + 5);
        ctx.lineTo(x - 6, y);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  if (profile.topiStyle === 'bhadgaunle') {
    // Traditional Black Bhadgaunle Topi with gold pin (Prachanda, Baburam, Rajendra Lingden)
    ctx.fillStyle = '#111318';
    ctx.beginPath();
    ctx.moveTo(128 - fw - 2, 82);
    ctx.lineTo(128 - fw + 12, 34);
    ctx.lineTo(128 + fw - 4, 42);
    ctx.lineTo(128 + fw + 2, 82);
    ctx.quadraticCurveTo(128, 76, 128 - fw - 2, 82);
    ctx.closePath();
    ctx.fill();

    // Gold Nepal Khukuri / pin badge on topi
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(102, 62, 5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (profile.topiStyle === 'cap') {
    // Sporty Field Cap (Harka Sampang)
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(128, 78, fw + 2, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(128, 76, fw + 8, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Open Styled Hair (Y. S. Jagan, N. Chandrababu Naidu, Balen Shah, Rabi Lamichhane, Gagan Thapa, Bidya Bhandari)
  ctx.fillStyle = profile.hairColor;
  ctx.beginPath();
  ctx.moveTo(128 - fw - 3, 94);
  ctx.bezierCurveTo(128 - fw - 6, 38, 128 + fw + 6, 38, 128 + fw + 3, 94);

  if (traits.hairStyle === 'jagan_parted') {
    // Y. S. Jagan's signature neat side-parted dark hair
    ctx.bezierCurveTo(128 + 25, 68, 128 - 18, 66, 128 - 32, 76);
    ctx.quadraticCurveTo(128 - 44, 70, 128 - fw - 3, 94);
  } else if (traits.hairStyle === 'cbn_silver') {
    // N. Chandrababu Naidu's neatly combed silver-white hairline
    ctx.bezierCurveTo(128 + 30, 66, 128 - 30, 66, 128 - fw - 3, 94);
  } else if (traits.hairStyle === 'balen_wavy') {
    // Balen Shah's thick wavy modern pompadour
    ctx.bezierCurveTo(128 + 20, 74, 128 - 15, 68, 128 - fw - 3, 94);
  } else {
    ctx.quadraticCurveTo(128, 66, 128 - fw - 3, 94);
  }
  ctx.closePath();
  ctx.fill();

  // Subtle hair strand sheen highlight
  ctx.strokeStyle = lightenHex(profile.hairColor, 28);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(128, 62, 32, Math.PI * 1.15, Math.PI * 1.75);
  ctx.stroke();
}

function lightenHex(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, ((num >> 16) & 0xff) + percent);
  const g = Math.min(255, ((num >> 8) & 0xff) + percent);
  const b = Math.min(255, (num & 0xff) + percent);
  return `rgb(${r}, ${g}, ${b})`;
}

function darkenHex(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, ((num >> 16) & 0xff) - percent);
  const g = Math.max(0, ((num >> 8) & 0xff) - percent);
  const b = Math.max(0, (num & 0xff) - percent);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Returns a cached high-resolution PNG Data URL for rendering politician portraits in React UI.
 */
export function getPoliticianPortraitDataUrl(
  characterId: CharacterId,
  size = 160
): string {
  const cacheKey = `${characterId}_${size}`;
  const cached = portraitDataUrlCache.get(cacheKey);
  if (cached) return cached;

  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const profile = getCharacterProfile(characterId);
    drawPoliticianPortrait(ctx, profile, size, 'portrait');
  }
  const url = canvas.toDataURL('image/png');
  portraitDataUrlCache.set(cacheKey, url);
  return url;
}

/**
 * Returns a cached THREE.CanvasTexture with the politician's shaded face for mapping onto 3D character heads.
 */
export function getPoliticianFaceTexture(
  profile: CharacterProfile
): THREE.CanvasTexture {
  const cached = faceTextureCache.get(profile.id);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawPoliticianPortrait(ctx, profile, 256, 'face_uv');
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  faceTextureCache.set(profile.id, texture);
  return texture;
}
