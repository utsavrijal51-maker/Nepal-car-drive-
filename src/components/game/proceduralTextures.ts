/**
 * Procedural Photorealistic Textures Generator for Apex Horizon: Nepal 4K.
 * Generates high-detail asphalt, carbon fiber, Newari red-brick & carved wood facades,
 * Buddha Wisdom Eyes stupa harmika panels, Nepali national flag, Nepal roadside billboards,
 * and Nepali license plates entirely via HTML5 Canvas (zero external asset dependencies).
 */

import * as THREE from 'three';

/**
 * Creates high-detail procedural asphalt texture with tarmac grain and aggregate speckles.
 */
export function createAsphaltTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#1d2129';
    ctx.fillRect(0, 0, 512, 512);

    const imgData = ctx.getImageData(0, 0, 512, 512);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.random() - 0.5) * 26;
      data[i] = Math.min(255, Math.max(0, data[i] + noise));
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise));
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise + 1));
    }
    ctx.putImageData(imgData, 0, 0);

    // Subtle tire wear tracks
    ctx.fillStyle = 'rgba(12, 14, 18, 0.35)';
    for (let i = 0; i < 6; i++) {
      const y = Math.random() * 512;
      ctx.fillRect(0, y, 512, 14 + Math.random() * 18);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(12, 48);
  texture.anisotropy = 8;
  return texture;
}

/**
 * Creates normal/bump map for tarmac asphalt to catch directional sunlight & headlights.
 */
export function createAsphaltBumpMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    const imgData = ctx.getImageData(0, 0, 256, 256);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const val = 128 + (Math.random() - 0.5) * 52;
      data[i] = val;
      data[i + 1] = val;
      data[i + 2] = val;
    }
    ctx.putImageData(imgData, 0, 0);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(12, 48);
  return texture;
}

/**
 * Creates woven 2x2 twill carbon fiber texture for splitters, diffusers, spoilers, and dashboard.
 */
export function createCarbonFiberTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#12141a';
    ctx.fillRect(0, 0, 64, 64);

    ctx.fillStyle = '#222632';
    for (let x = 0; x < 64; x += 16) {
      for (let y = 0; y < 64; y += 16) {
        ctx.fillRect(x, y, 8, 8);
        ctx.fillRect(x + 8, y + 8, 8, 8);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  return texture;
}

/**
 * Creates an ambient occlusion contact shadow texture for under the car chassis.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 256, 512);

    const gradient = ctx.createRadialGradient(128, 256, 30, 128, 256, 200);
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0.95)');
    gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.6)');
    gradient.addColorStop(0.85, 'rgba(0, 0, 0, 0.2)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 512);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.fillRect(35, 120, 30, 60);
    ctx.fillRect(191, 120, 30, 60);
    ctx.fillRect(30, 340, 36, 70);
    ctx.fillRect(190, 340, 36, 70);
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

/**
 * Creates authentic Kathmandu / Patan / Bhaktapur building facades:
 * - 'terracotta': Traditional Newari red brick with carved dark timber lattice windows (Ankhi Jhyal)
 * - 'stucco': Modern Kathmandu cream/ochre stucco commercial towers with warm glowing windows
 * - 'modern': Contemporary Durbar Marg glass & stone towers with amber/crimson accent lighting
 */
export function createSkyscraperTexture(
  theme: 'cyan' | 'amber' | 'magenta' | 'terracotta' | 'stucco' | 'modern'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    if (theme === 'terracotta' || theme === 'magenta') {
      // Traditional Newari Red Brick Facade
      ctx.fillStyle = '#8b3a2b';
      ctx.fillRect(0, 0, 256, 512);

      // Subtle brick course lines
      ctx.fillStyle = '#732e22';
      for (let y = 0; y < 512; y += 8) {
        ctx.fillRect(0, y, 256, 1.5);
        const offset = (y / 8) % 2 === 0 ? 0 : 12;
        for (let x = offset; x < 256; x += 24) {
          ctx.fillRect(x, y, 1.5, 8);
        }
      }

      // Carved dark wood floor cornice bands & traditional windows
      const rows = 8;
      const cols = 4;
      for (let r = 0; r < rows; r++) {
        const floorY = r * 64;
        // Carved timber lintel beam across facade
        ctx.fillStyle = '#2d1911';
        ctx.fillRect(0, floorY + 52, 256, 7);
        ctx.fillStyle = '#4a2819';
        ctx.fillRect(0, floorY + 54, 256, 2);

        for (let c = 0; c < cols; c++) {
          const wx = c * 62 + 12;
          const wy = floorY + 12;
          // Carved wooden outer frame
          ctx.fillStyle = '#2a160e';
          ctx.fillRect(wx - 4, wy - 4, 44, 38);
          // Warm interior window glow or shadowed shutter
          const isLit = Math.random() > 0.35;
          ctx.fillStyle = isLit ? (Math.random() > 0.5 ? '#ffbe55' : '#ffd88a') : '#1c110c';
          ctx.fillRect(wx, wy, 36, 30);
          // Wooden lattice muntins (Ankhi Jhyal feel)
          ctx.fillStyle = '#2a160e';
          ctx.fillRect(wx + 17, wy, 2, 30);
          ctx.fillRect(wx, wy + 14, 36, 2);
        }
      }
    } else if (theme === 'stucco' || theme === 'amber') {
      // Kathmandu Warm Cream & Ochre Stucco Townhouse / Hotel Facade
      ctx.fillStyle = '#d4c3a3';
      ctx.fillRect(0, 0, 256, 512);

      // Subtle plaster shading bands
      const rows = 10;
      const cols = 5;
      for (let r = 0; r < rows; r++) {
        const y = r * 51;
        ctx.fillStyle = '#b9a37e';
        ctx.fillRect(0, y + 46, 256, 5);
        // Crimson or ochre architectural accent stripe
        if (r % 3 === 0) {
          ctx.fillStyle = '#9e2a2b';
          ctx.fillRect(0, y + 42, 256, 4);
        }

        for (let c = 0; c < cols; c++) {
          const wx = c * 50 + 8;
          const wy = y + 8;
          ctx.fillStyle = '#3b2b20';
          ctx.fillRect(wx - 2, wy - 2, 36, 30);
          const isLit = Math.random() > 0.4;
          ctx.fillStyle = isLit ? '#ffe099' : '#263445';
          ctx.fillRect(wx, wy, 32, 26);
          // Balcony railing bar
          ctx.fillStyle = '#5c3c28';
          ctx.fillRect(wx - 2, wy + 20, 36, 3);
        }
      }
    } else {
      // Modern Durbar Marg / Pokhara Commercial Glass & Terracotta Tower
      ctx.fillStyle = '#1e2b3b';
      ctx.fillRect(0, 0, 256, 512);

      const cols = 6;
      const rows = 14;
      for (let r = 0; r < rows; r++) {
        const wy = r * 36 + 6;
        // Sandstone spandrel strip
        ctx.fillStyle = '#334155';
        ctx.fillRect(0, r * 36, 256, 5);

        for (let c = 0; c < cols; c++) {
          const wx = c * 42 + 5;
          const isLit = Math.random() > 0.42;
          ctx.fillStyle = isLit
            ? Math.random() > 0.25
              ? '#ffd984'
              : '#7dd3fc'
            : '#0f172a';
          ctx.fillRect(wx, wy, 32, 24);
        }
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 4);
  texture.anisotropy = 4;
  return texture;
}

/**
 * Creates the iconic gilded Buddha Wisdom Eyes (Swayambhunath / Boudhanath Harmika) texture.
 */
export function createBuddhaEyesTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Rich gilded gold background
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#f5c542');
    grad.addColorStop(0.5, '#e5a91a');
    grad.addColorStop(1, '#c98a0c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Ornate crimson border trim
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 496, 240);

    // Helper to draw one stylized Wisdom Eye
    const drawEye = (cx: number, cy: number, flip: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(flip, 1);

      // Upper blue eyebrow arc
      ctx.strokeStyle = '#1e3a8a';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-88, -28);
      ctx.quadraticCurveTo(0, -68, 85, -18);
      ctx.stroke();

      // White sclera
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-78, 0);
      ctx.quadraticCurveTo(0, -34, 78, 4);
      ctx.quadraticCurveTo(0, 34, -78, 0);
      ctx.closePath();
      ctx.fill();

      // Dark blue iris
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath();
      ctx.arc(0, 2, 22, 0, Math.PI * 2);
      ctx.fill();

      // Pupil
      ctx.fillStyle = '#090b10';
      ctx.beginPath();
      ctx.arc(0, 2, 11, 0, Math.PI * 2);
      ctx.fill();

      // Crimson eye outline
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-80, 0);
      ctx.quadraticCurveTo(0, -34, 80, 4);
      ctx.quadraticCurveTo(0, 34, -80, 0);
      ctx.stroke();

      ctx.restore();
    };

    drawEye(145, 112, 1);
    drawEye(367, 112, -1);

    // Third eye (Urna) crimson dot with gold ring
    ctx.fillStyle = '#dc143c';
    ctx.beginPath();
    ctx.arc(256, 66, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Nepali numeral "1" (Ek / Unity) curved nose symbol
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(256, 145, 16, Math.PI * 0.2, Math.PI * 1.85);
    ctx.moveTo(266, 156);
    ctx.quadraticCurveTo(270, 200, 240, 218);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/**
 * Creates the iconic double-pennant Flag of Nepal with transparent cutout background.
 */
export function createNepalFlagTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 256, 320);

    // Deep blue outer border path
    ctx.beginPath();
    ctx.moveTo(14, 14);
    ctx.lineTo(234, 145);
    ctx.lineTo(106, 145);
    ctx.lineTo(242, 304);
    ctx.lineTo(14, 304);
    ctx.closePath();
    ctx.fillStyle = '#003893';
    ctx.fill();

    // Crimson inner field
    ctx.beginPath();
    ctx.moveTo(26, 34);
    ctx.lineTo(200, 134);
    ctx.lineTo(78, 134);
    ctx.lineTo(214, 292);
    ctx.lineTo(26, 292);
    ctx.closePath();
    ctx.fillStyle = '#dc143c';
    ctx.fill();

    // White Crescent Moon (Upper Pennant)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(78, 102, 24, 0.15 * Math.PI, 0.85 * Math.PI, false);
    ctx.arc(78, 92, 18, 0.85 * Math.PI, 0.15 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
    // Small star above crescent
    ctx.beginPath();
    ctx.arc(78, 96, 8, 0, Math.PI * 2);
    ctx.fill();

    // White 12-Rayed Sun (Lower Pennant)
    const sx = 84;
    const sy = 228;
    ctx.beginPath();
    for (let i = 0; i < 24; i++) {
      const r = i % 2 === 0 ? 32 : 17;
      const a = (i * Math.PI) / 12;
      const x = sx + Math.cos(a) * r;
      const y = sy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Creates a crisp Nepali embossed license plate texture (BA 01 PA 8848).
 */
export function createNepaliLicensePlateTexture(plateText = 'BA 01 PA 8848'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Classic Nepali private crimson plate with crisp white border & text
    ctx.fillStyle = '#c8102e';
    ctx.fillRect(0, 0, 256, 96);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 246, 86);

    // Top small header
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BAGMATI • NEPAL', 128, 28);

    // Plate number
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px monospace';
    ctx.fillText(plateText, 128, 68);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/**
 * Creates vibrant Nepali roadside billboards with crimson/gold Himalayan styling.
 */
export function createBillboardTexture(
  title: string,
  subtitle: string,
  accentHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const bgGrad = ctx.createLinearGradient(0, 0, 512, 256);
    bgGrad.addColorStop(0, '#140c14');
    bgGrad.addColorStop(1, '#1e1628');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 512, 256);

    // Stylized mountain silhouette at bottom of billboard
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.moveTo(0, 256);
    ctx.lineTo(110, 155);
    ctx.lineTo(195, 210);
    ctx.lineTo(310, 130);
    ctx.lineTo(410, 190);
    ctx.lineTo(512, 145);
    ctx.lineTo(512, 256);
    ctx.closePath();
    ctx.fill();

    // Border frame
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 244);

    // Top Prayer-Flag 5-Color Accent Strip
    const flagColors = ['#2563eb', '#f8fafc', '#dc143c', '#16a34a', '#eab308'];
    const segW = 492 / 5;
    flagColors.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(10 + i * segW, 10, segW + 1, 14);
    });

    // Main Title
    ctx.font = 'bold 42px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(title, 30, 108);

    // Subtitle
    ctx.font = 'bold 22px monospace';
    ctx.fillStyle = accentHex;
    ctx.fillText(subtitle, 30, 154);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fillRect(30, 182, 452, 3);

    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('VISIT NEPAL • KATHMANDU • POKHARA • 8,848M', 30, 218);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
