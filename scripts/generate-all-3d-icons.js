const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// CRC32 table
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 8 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0))
  ]);
}

// Math helpers
function clamp(v, min = 0, max = 1) { return Math.max(min, Math.min(max, v)); }
function lerp(a, b, t) { return a + (b - a) * clamp(t); }

// 3D Sphere Raymarch with Specular + Fresnel Rim Lighting
function renderSphere3D(u, v, radius, baseColor, rimColor, lightDir = [-0.55, -0.65, 0.52]) {
  const d2 = u * u + v * v;
  const r2 = radius * radius;
  if (d2 > r2) {
    // Soft ambient ground shadow below
    const sd = Math.hypot(u, (v - radius * 0.85) * 2.8);
    if (sd < radius * 1.1) {
      const a = (1 - sd / (radius * 1.1)) * 0.35;
      return [0, 0, 0, Math.round(a * 255)];
    }
    return [0, 0, 0, 0];
  }
  const z = Math.sqrt(r2 - d2);
  const nx = u / radius;
  const ny = v / radius;
  const nz = z / radius;

  // Diffuse
  const diff = clamp(nx * -lightDir[0] + ny * -lightDir[1] + nz * lightDir[2]);
  // Specular Phong
  const rx = -lightDir[0] - 2 * diff * nx;
  const ry = -lightDir[1] - 2 * diff * ny;
  const rz = lightDir[2] - 2 * diff * nz;
  const spec = Math.pow(clamp(rz), 22) * 1.35;
  // Fresnel Rim
  const fresnel = Math.pow(1 - nz, 2.2);

  const r = clamp(baseColor[0] * (0.28 + 0.72 * diff) + rimColor[0] * fresnel * 0.75 + spec * 255, 0, 255);
  const g = clamp(baseColor[1] * (0.28 + 0.72 * diff) + rimColor[1] * fresnel * 0.75 + spec * 255, 0, 255);
  const b = clamp(baseColor[2] * (0.28 + 0.72 * diff) + rimColor[2] * fresnel * 0.75 + spec * 255, 0, 255);

  // Anti-alias edge
  const edgeDist = radius - Math.sqrt(d2);
  const alpha = clamp(edgeDist / 0.04);
  return [Math.round(r), Math.round(g), Math.round(b), Math.round(alpha * 255)];
}

// 3D Rounded Card with Metallic Bevel
function renderCard3D(u, v, hw, hh, r, bgGrad, rimGrad, innerSymbolFn) {
  // Signed distance to rounded rectangle
  const qx = Math.abs(u) - (hw - r);
  const qy = Math.abs(v) - (hh - r);
  const ox = Math.max(qx, 0);
  const oy = Math.max(qy, 0);
  const d = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;

  // Ambient Drop Shadow
  if (d > 0) {
    const shD = Math.hypot(Math.max(Math.abs(u) - hw * 0.9, 0), Math.max(v - hh * 0.6, 0) * 1.5);
    if (shD < 0.22) {
      const shAlpha = (1 - shD / 0.22) * 0.42;
      return [0, 0, 0, Math.round(shAlpha * 255)];
    }
    return [0, 0, 0, 0];
  }

  // Bevel normal
  const edgeFactor = clamp(-d / 0.08);
  const gradT = clamp((u + v + hw + hh) / ((hw + hh) * 2));
  let col = [
    lerp(bgGrad[0][0], bgGrad[1][0], gradT),
    lerp(bgGrad[0][1], bgGrad[1][1], gradT),
    lerp(bgGrad[0][2], bgGrad[1][2], gradT)
  ];

  // Studio lighting
  const light = clamp(0.75 - v * 0.65 - u * 0.4);
  col[0] = clamp(col[0] * light + (1 - edgeFactor) * rimGrad[0]);
  col[1] = clamp(col[1] * light + (1 - edgeFactor) * rimGrad[1]);
  col[2] = clamp(col[2] * light + (1 - edgeFactor) * rimGrad[2]);

  // Specular top-left sheen
  const sheenDist = Math.hypot(u + hw * 0.5, v + hh * 0.5);
  const sheen = Math.pow(clamp(1 - sheenDist / 0.6), 2) * 0.35;
  col[0] = clamp(col[0] + sheen * 255);
  col[1] = clamp(col[1] + sheen * 255);
  col[2] = clamp(col[2] + sheen * 255);

  if (innerSymbolFn) {
    const sym = innerSymbolFn(u, v);
    if (sym && sym[3] > 0) {
      const sa = sym[3] / 255;
      col[0] = col[0] * (1 - sa) + sym[0] * sa;
      col[1] = col[1] * (1 - sa) + sym[1] * sa;
      col[2] = col[2] * (1 - sa) + sym[2] * sa;
    }
  }

  const alpha = clamp(-d / 0.03);
  return [Math.round(col[0]), Math.round(col[1]), Math.round(col[2]), Math.round(alpha * 255)];
}

// Icon Definitions
const ICONS = {
  // 1. Home Primary Actions
  'create-resume': (u, v) => {
    return renderCard3D(u, v, 0.65, 0.78, 0.16, [[255, 255, 255], [210, 230, 255]], [100, 180, 255], (x, y) => {
      // Header bar
      if (Math.abs(x) < 0.42 && y > -0.55 && y < -0.35) return [37, 99, 235, 255];
      // Text lines
      if (Math.abs(x) < 0.42 && y > -0.22 && y < -0.14) return [148, 163, 184, 255];
      if (Math.abs(x + 0.08) < 0.34 && y > -0.05 && y < 0.03) return [148, 163, 184, 255];
      if (Math.abs(x + 0.12) < 0.30 && y > 0.12 && y < 0.20) return [203, 213, 225, 255];
      // Golden Plus Badge
      const dPlusCirc = Math.hypot(x - 0.28, y - 0.38);
      if (dPlusCirc < 0.26) {
        if (Math.abs(x - 0.28) < 0.06 && Math.abs(y - 0.38) < 0.18) return [255, 255, 255, 255];
        if (Math.abs(y - 0.38) < 0.06 && Math.abs(x - 0.28) < 0.18) return [255, 255, 255, 255];
        return [245, 158, 11, 255]; // Amber gold
      }
      return null;
    });
  },

  'hd-templates': (u, v) => {
    // 3D fanned templates
    return renderCard3D(u, v, 0.72, 0.72, 0.18, [[14, 165, 233], [79, 70, 229]], [192, 132, 252], (x, y) => {
      // Inner template cards
      const dC1 = Math.hypot(x + 0.15, y + 0.12);
      if (Math.abs(x + 0.15) < 0.32 && Math.abs(y + 0.12) < 0.38) {
        if (y < -0.15) return [56, 189, 248, 255];
        return [255, 255, 255, 255];
      }
      if (Math.abs(x - 0.15) < 0.32 && Math.abs(y - 0.12) < 0.38) {
        if (y < 0.05) return [192, 132, 252, 255];
        return [240, 249, 255, 255];
      }
      return null;
    });
  },

  // Trust Badges (All detailed 3D beveled studio cards with symbols, zero bare spheres)
  'trust-free': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[16, 185, 129], [4, 120, 87]], [167, 243, 208], (x, y) => {
    const inShield = Math.abs(x) < 0.42 && y > -0.45 && y < 0.45 * (1 - Math.abs(x) * 0.7);
    if (!inShield) return null;
    if (Math.abs((y - 0.12) + (x + 0.08) * 1.1) < 0.07 && x < 0.02 && x > -0.24) return [255, 255, 255, 255];
    if (Math.abs((y - 0.12) - (x + 0.04) * 1.1) < 0.07 && x >= -0.02 && x < 0.28) return [255, 255, 255, 255];
    return [6, 78, 59, 255];
  }),
  'trust-privacy': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[79, 70, 229], [30, 27, 75]], [199, 210, 254], (x, y) => {
    if (Math.abs(x) < 0.30 && y > 0.0 && y < 0.42) return [245, 158, 11, 255];
    const dArch = Math.hypot(x, y + 0.04);
    if (y <= 0.02 && dArch > 0.14 && dArch < 0.26) return [254, 240, 138, 255];
    return null;
  }),
  'trust-ats': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[239, 68, 68], [153, 27, 27]], [254, 202, 202], (x, y) => {
    if (Math.abs(x) < 0.38 && y > -0.44 && y < 0.06) return [248, 250, 252, 255];
    if (Math.abs(x) < 0.34 && y >= 0.08 && y < 0.38) return [185, 28, 28, 255];
    return null;
  }),

  // Quick Pro Actions
  'action-smart-cv': (u, v) => {
    return renderCard3D(u, v, 0.68, 0.68, 0.16, [[245, 158, 11], [180, 83, 9]], [254, 240, 138], (x, y) => {
      const inBolt = (y > -0.45 && y < 0.45 && Math.abs(x - (-y * 0.35)) < 0.18);
      if (inBolt) return [254, 249, 195, 255];
      return null;
    });
  },
  'action-saved-cvs': (u, v) => {
    return renderCard3D(u, v, 0.68, 0.68, 0.16, [[16, 185, 129], [4, 120, 87]], [167, 243, 208], (x, y) => {
      if (y > -0.05 && Math.abs(x) < 0.46) return [110, 231, 183, 255];
      if (y > -0.36 && y <= -0.05 && Math.abs(x + 0.04) < 0.36) return [240, 253, 244, 255];
      return null;
    });
  },
  'action-cover-letter': (u, v) => {
    return renderCard3D(u, v, 0.68, 0.68, 0.16, [[99, 102, 241], [67, 56, 202]], [199, 210, 254], (x, y) => {
      if (Math.abs(x + 0.08) < 0.34 && Math.abs(y + 0.05) < 0.40) return [238, 242, 255, 255];
      const dPen = Math.hypot(x - y * 0.6 - 0.2, y + 0.1);
      if (dPen < 0.14) return [251, 191, 36, 255];
      return null;
    });
  },
  'action-ats-checker': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[20, 184, 166], [4, 47, 46]], [94, 234, 212], (x, y) => {
    const d = Math.hypot(x, y);
    if (d > 0.28 && d < 0.42) return [167, 243, 208, 255];
    if (d <= 0.28) return [6, 95, 70, 255];
    return null;
  }),

  // Security rows
  'sec-labs': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[147, 51, 234], [59, 7, 100]], [233, 213, 255], (x, y) => {
    if (Math.abs(x) < 0.36 && Math.abs(y) < 0.42) return [254, 240, 138, 255];
    return null;
  }),
  'sec-storage': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[14, 165, 233], [15, 23, 42]], [125, 211, 252], (x, y) => {
    if (Math.abs(x) < 0.34 && Math.abs(y) < 0.34) return [8, 47, 73, 255];
    return null;
  }),
  'sec-cloud-off': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[225, 29, 72], [76, 5, 25]], [254, 205, 211], (x, y) => {
    if (Math.abs(x - y) < 0.08 && Math.abs(x) < 0.44) return [254, 205, 211, 255];
    return null;
  }),
  'sec-engine': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[14, 165, 233], [3, 105, 161]], [186, 230, 253], (x, y) => {
    const d = Math.hypot(x, y);
    if (d > 0.16 && d < 0.36) return [224, 242, 254, 255];
    return null;
  }),

  // Ecosystem Live Apps & Upcoming Tools
  'eco-purepdf': (u, v) => renderCard3D(u, v, 0.68, 0.68, 0.18, [[239, 68, 68], [185, 28, 28]], [254, 202, 202], (x, y) => {
    if (Math.abs(x) < 0.38 && Math.abs(y + 0.06) < 0.36 && Math.abs(y - 0.04) > 0.04) return [241, 245, 249, 255];
    if (Math.abs(y - 0.04) <= 0.04 && Math.abs(x) < 0.44) return [56, 189, 248, 255];
    return null;
  }),
  'eco-calculator-vault': (u, v) => renderCard3D(u, v, 0.68, 0.68, 0.18, [[59, 130, 246], [30, 58, 138]], [191, 219, 254], (x, y) => {
    const dRing = Math.hypot(x, y - 0.12);
    if (dRing > 0.18 && dRing < 0.32) return [251, 191, 36, 255];
    if (dRing <= 0.18) return [15, 23, 42, 255];
    if (Math.abs(x) < 0.36 && y > -0.44 && y < -0.22) return [56, 189, 248, 255];
    return null;
  }),
  'eco-digital-seva': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[16, 185, 129], [4, 120, 87]], [251, 146, 60], (x, y) => {
    if (Math.abs(x) < 0.44 && y > -0.40 && y < -0.18) return [251, 146, 60, 255];
    if (Math.abs(x) < 0.44 && y > 0.18 && y < 0.40) return [34, 197, 94, 255];
    if (Math.hypot(x, y) < 0.16) return [37, 99, 235, 255];
    return null;
  }),
  'eco-stylish-fonts': (u, v) => renderCard3D(u, v, 0.68, 0.68, 0.18, [[236, 72, 153], [147, 51, 234]], [244, 114, 182], (x, y) => {
    if (Math.abs(x - y * 0.2) < 0.12 && Math.abs(y) < 0.38) return [253, 244, 255, 255];
    return null;
  }),
  'eco-billbook': (u, v) => renderCard3D(u, v, 0.68, 0.68, 0.18, [[245, 158, 11], [180, 83, 9]], [254, 240, 138], (x, y) => {
    if (x < -0.22 && x > -0.42 && Math.abs(y) < 0.42) return [16, 185, 129, 255];
    if (Math.abs(x - 0.1) < 0.24 && y > -0.28 && y < -0.18) return [146, 64, 14, 255];
    return null;
  }),
  'eco-hub': (u, v) => renderCard3D(u, v, 0.68, 0.68, 0.18, [[6, 182, 212], [29, 78, 216]], [103, 232, 249]),
  'eco-quicktools': (u, v) => renderCard3D(u, v, 0.68, 0.68, 0.18, [[6, 182, 212], [29, 78, 216]], [103, 232, 249]),
  'eco-musiamp': (u, v) => renderCard3D(u, v, 0.68, 0.68, 0.18, [[219, 39, 119], [107, 33, 168]], [244, 114, 182]),
  'eco-astrovani': (u, v) => renderCard3D(u, v, 0.68, 0.68, 0.18, [[79, 70, 229], [30, 27, 75]], [251, 191, 36]),
  'eco-ludo': (u, v) => renderCard3D(u, v, 0.68, 0.68, 0.16, [[220, 38, 38], [37, 99, 235]], [250, 204, 21]),
  'eco-royalguard': (u, v) => renderCard3D(u, v, 0.68, 0.68, 0.18, [[15, 23, 42], [6, 78, 59]], [52, 211, 153]),
  'hub-whats-new': (u, v) => renderCard3D(u, v, 0.68, 0.68, 0.18, [[249, 115, 22], [147, 51, 234]], [253, 186, 116]),

  // Settings utility icons
  'set-language': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[99, 102, 241], [49, 46, 129]], [199, 210, 254], (x, y) => {
    const d = Math.hypot(x, y);
    if (d < 0.42 && (Math.abs(y) < 0.04 || Math.abs(x) < 0.04)) return [224, 242, 254, 255];
    return null;
  }),
  'set-pin': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[30, 41, 59], [2, 6, 23]], [254, 240, 138], (x, y) => {
    if (Math.abs(x) < 0.34 && y > -0.02 && y < 0.40) return [245, 158, 11, 255];
    return null;
  }),
  'set-install': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[6, 182, 212], [8, 47, 73]], [165, 243, 252], (x, y) => {
    if (Math.abs(x) < 0.08 && y > -0.35 && y < 0.20) return [103, 232, 249, 255];
    return null;
  }),
  'set-backup': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[16, 185, 129], [4, 120, 87]], [167, 243, 208], (x, y) => {
    if (Math.abs(x) < 0.08 && y > -0.25 && y < 0.30) return [236, 253, 245, 255];
    return null;
  }),
  'set-share': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[168, 85, 247], [46, 16, 101]], [233, 213, 255]),
  'set-glow': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[124, 58, 237], [15, 23, 42]], [56, 189, 248]),
  'set-haptic': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[6, 182, 212], [14, 116, 144]], [103, 232, 249]),
  'sup-desk': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[234, 179, 8], [120, 53, 15]], [253, 224, 71]),

  // Social Channels
  'social-instagram': (u, v) => renderCard3D(u, v, 0.68, 0.68, 0.20, [[245, 158, 11], [225, 29, 72]], [192, 132, 252], (x, y) => {
    const dCirc = Math.hypot(x, y);
    if (dCirc > 0.18 && dCirc < 0.28) return [255, 255, 255, 255];
    if (Math.hypot(x - 0.28, y + 0.28) < 0.07) return [255, 255, 255, 255];
    return null;
  }),
  'social-telegram': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[14, 165, 233], [12, 74, 110]], [186, 230, 253]),
  'social-whatsapp': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[34, 197, 94], [5, 46, 22]], [187, 247, 208]),

  // Legal & FAQs
  'legal-privacy': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[16, 185, 129], [4, 120, 87]], [167, 243, 208]),
  'legal-terms': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[59, 130, 246], [30, 58, 138]], [191, 219, 254]),
  'legal-disclaimer': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[245, 158, 11], [120, 53, 15]], [254, 240, 138]),
  'legal-data': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[244, 63, 94], [136, 19, 55]], [254, 205, 211]),
  'legal-about': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[147, 51, 234], [59, 7, 100]], [216, 180, 254]),
  'legal-support': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[6, 182, 212], [8, 47, 73]], [165, 243, 252]),
  'faq-question': (u, v) => renderCard3D(u, v, 0.70, 0.70, 0.20, [[99, 102, 241], [49, 46, 129]], [199, 210, 254])
};

const outDir = path.resolve(__dirname, '..', 'public', 'icons');
fs.mkdirSync(outDir, { recursive: true });

const SIZE = 128;
for (const [key, fn] of Object.entries(ICONS)) {
  const rgba = Buffer.alloc(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const u = (x / (SIZE - 1)) * 2 - 1;
      const v = (y / (SIZE - 1)) * 2 - 1;
      const pixel = fn(u, v);
      const idx = (y * SIZE + x) * 4;
      rgba[idx] = pixel[0];
      rgba[idx + 1] = pixel[1];
      rgba[idx + 2] = pixel[2];
      rgba[idx + 3] = pixel[3];
    }
  }
  const png = encodePNG(SIZE, SIZE, rgba);
  fs.writeFileSync(path.join(outDir, `${key}.png`), png);
}
console.log(`Successfully generated ${Object.keys(ICONS).length} 3D photorealistic raster icons.`);
