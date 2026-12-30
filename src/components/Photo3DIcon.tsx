import React, { useMemo } from 'react';

export interface Photo3DIconProps {
  iconKey: string;
  alt?: string;
  className?: string;
  size?: 44 | 48;
}

const iconDataUrlCache = new Map<string, string>();

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function fillGradientRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  stops: Array<[number, string]>
) {
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  stops.forEach(([pos, col]) => g.addColorStop(pos, col));
  roundedRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = g;
  ctx.fill();
}

function drawStudioTileBase(
  ctx: CanvasRenderingContext2D,
  bgTop: string,
  bgMid: string,
  bgBot: string,
  rimCol: string
) {
  const size = 128;
  ctx.clearRect(0, 0, size, size);

  // Outer drop shadow cushion inside 128x128 frame
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  fillGradientRect(ctx, 6, 6, 116, 116, 26, [
    [0, bgTop],
    [0.52, bgMid],
    [1, bgBot]
  ]);
  ctx.restore();

  // Metallic bevel rim
  roundedRectPath(ctx, 6.5, 6.5, 115, 115, 25.5);
  const rim = ctx.createLinearGradient(6, 6, 122, 122);
  rim.addColorStop(0, 'rgba(255,255,255,0.62)');
  rim.addColorStop(0.45, rimCol);
  rim.addColorStop(1, 'rgba(15,23,42,0.75)');
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Inner recessed glow
  roundedRectPath(ctx, 9, 9, 110, 110, 23);
  const innerShade = ctx.createRadialGradient(42, 34, 8, 64, 64, 78);
  innerShade.addColorStop(0, 'rgba(255,255,255,0.18)');
  innerShade.addColorStop(0.65, 'rgba(255,255,255,0)');
  innerShade.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = innerShade;
  ctx.fill();
}

function drawGlassSheen(ctx: CanvasRenderingContext2D) {
  ctx.save();
  roundedRectPath(ctx, 8, 8, 112, 112, 24);
  ctx.clip();
  const sheen = ctx.createLinearGradient(16, 6, 86, 64);
  sheen.addColorStop(0, 'rgba(255,255,255,0.34)');
  sheen.addColorStop(0.55, 'rgba(255,255,255,0.06)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.beginPath();
  ctx.moveTo(8, 8);
  ctx.lineTo(120, 8);
  ctx.lineTo(120, 46);
  ctx.quadraticCurveTo(64, 64, 8, 42);
  ctx.closePath();
  ctx.fillStyle = sheen;
  ctx.fill();
  ctx.restore();
}

function drawShield3D(
  ctx: CanvasRenderingContext2D,
  topCol: string,
  botCol: string,
  strokeCol: string,
  withCheck = true
) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;
  ctx.beginPath();
  ctx.moveTo(64, 20);
  ctx.lineTo(100, 33);
  ctx.lineTo(100, 62);
  ctx.bezierCurveTo(100, 86, 82, 102, 64, 110);
  ctx.bezierCurveTo(46, 102, 28, 86, 28, 62);
  ctx.lineTo(28, 33);
  ctx.closePath();
  const sg = ctx.createLinearGradient(32, 20, 96, 110);
  sg.addColorStop(0, topCol);
  sg.addColorStop(1, botCol);
  ctx.fillStyle = sg;
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = strokeCol;
  ctx.stroke();
  ctx.restore();

  if (withCheck) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(47, 65);
    ctx.lineTo(59, 77);
    ctx.lineTo(82, 51);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 4;
    ctx.stroke();
    ctx.restore();
  }
}

function renderKeyArtwork(ctx: CanvasRenderingContext2D, key: string) {
  switch (key) {
    case 'create-resume': {
      drawStudioTileBase(ctx, '#1e40af', '#1d4ed8', '#090d1f', 'rgba(96,165,250,0.85)');
      // Document sheet
      ctx.save();
      ctx.translate(60, 66);
      ctx.rotate(-0.08);
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      fillGradientRect(ctx, -30, -38, 56, 74, 8, [
        [0, '#ffffff'],
        [1, '#dbeafe']
      ]);
      ctx.restore();

      ctx.save();
      ctx.translate(60, 66);
      ctx.rotate(-0.08);
      // Avatar badge on doc
      const av = ctx.createLinearGradient(-22, -30, -6, -14);
      av.addColorStop(0, '#38bdf8');
      av.addColorStop(1, '#2563eb');
      ctx.beginPath();
      ctx.arc(-14, -22, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = av;
      ctx.fill();
      ctx.fillStyle = '#eff6ff';
      ctx.beginPath();
      ctx.arc(-14, -24, 3, 0, Math.PI * 2);
      ctx.fill();
      // Header + CV text lines
      fillGradientRect(ctx, -1, -28, 22, 5, 2.5, [[0, '#1e40af'], [1, '#3b82f6']]);
      fillGradientRect(ctx, -1, -20, 16, 3.5, 1.7, [[0, '#93c5fd'], [1, '#60a5fa']]);
      fillGradientRect(ctx, -22, -6, 40, 4, 2, [[0, '#94a3b8'], [1, '#64748b']]);
      fillGradientRect(ctx, -22, 3, 34, 4, 2, [[0, '#94a3b8'], [1, '#64748b']]);
      fillGradientRect(ctx, -22, 12, 26, 4, 2, [[0, '#cbd5e1'], [1, '#94a3b8']]);
      ctx.restore();

      // Tilted Gold Pen + Amber Plus Badge
      ctx.save();
      ctx.translate(92, 86);
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 8;
      const bg = ctx.createRadialGradient(-4, -5, 2, 0, 0, 18);
      bg.addColorStop(0, '#fef08a');
      bg.addColorStop(0.55, '#f59e0b');
      bg.addColorStop(1, '#b45309');
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      roundedRectPath(ctx, -2.4, -9, 4.8, 18, 2.2);
      ctx.fill();
      roundedRectPath(ctx, -9, -2.4, 18, 4.8, 2.2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'hd-templates':
    case 'hero-templates': {
      drawStudioTileBase(ctx, '#0284c7', '#4f46e5', '#1e1b4b', 'rgba(192,132,252,0.85)');
      const drawSheet = (cx: number, cy: number, ang: number, hdrTop: string, hdrBot: string) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.shadowColor = 'rgba(0,0,0,0.42)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 4;
        fillGradientRect(ctx, -23, -32, 46, 64, 7, [[0, '#ffffff'], [1, '#e0f2fe']]);
        fillGradientRect(ctx, -19, -27, 38, 12, 3, [[0, hdrTop], [1, hdrBot]]);
        fillGradientRect(ctx, -19, -10, 16, 30, 3, [[0, '#bae6fd'], [1, '#7dd3fc']]);
        fillGradientRect(ctx, 1, -10, 18, 4, 2, [[0, '#94a3b8'], [1, '#64748b']]);
        fillGradientRect(ctx, 1, -2, 18, 4, 2, [[0, '#cbd5e1'], [1, '#94a3b8']]);
        fillGradientRect(ctx, 1, 6, 14, 4, 2, [[0, '#cbd5e1'], [1, '#94a3b8']]);
        ctx.restore();
      };
      drawSheet(46, 64, -0.22, '#38bdf8', '#0284c7');
      drawSheet(78, 66, 0.16, '#c084fc', '#7e22ce');
      drawSheet(63, 62, 0.0, '#f472b6', '#6366f1');
      break;
    }

    case 'trust-free':
    case 'hero-zero-login':
    case 'legal-privacy': {
      drawStudioTileBase(ctx, '#10b981', '#059669', '#022c22', 'rgba(110,231,183,0.85)');
      drawShield3D(ctx, '#a7f3d0', '#047857', '#ecfdf5', true);
      break;
    }

    case 'trust-privacy': {
      drawStudioTileBase(ctx, '#4f46e5', '#312e81', '#090d1f', 'rgba(165,180,252,0.8)');
      // Smartphone frame
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 10;
      fillGradientRect(ctx, 30, 22, 46, 82, 10, [[0, '#e0e7ff'], [1, '#4338ca']]);
      fillGradientRect(ctx, 35, 29, 36, 64, 5, [[0, '#0f172a'], [1, '#1e1b4b']]);
      ctx.restore();
      // Gold lock overlapping front right
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(82, 65, 11, Math.PI, 0);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 5.5;
      ctx.stroke();
      fillGradientRect(ctx, 64, 65, 36, 30, 7, [[0, '#fef08a'], [0.5, '#f59e0b'], [1, '#b45309']]);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(82, 78, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(80.4, 80, 3.2, 7);
      ctx.restore();
      break;
    }

    case 'trust-ats':
    case 'set-pdf-quality':
    case 'hero-hd-pdf': {
      drawStudioTileBase(ctx, '#ef4444', '#991b1b', '#270909', 'rgba(254,202,202,0.8)');
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 9;
      fillGradientRect(ctx, 30, 22, 66, 84, 9, [[0, '#ffffff'], [1, '#e2e8f0']]);
      ctx.restore();
      fillGradientRect(ctx, 40, 34, 34, 6, 3, [[0, '#64748b'], [1, '#475569']]);
      fillGradientRect(ctx, 40, 45, 46, 5, 2.5, [[0, '#94a3b8'], [1, '#64748b']]);
      fillGradientRect(ctx, 36, 62, 56, 26, 7, [[0, '#f87171'], [1, '#b91c1c']]);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 17px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PDF', 64, 75.5);
      break;
    }

    case 'action-smart-cv': {
      drawStudioTileBase(ctx, '#f59e0b', '#b45309', '#2a1202', 'rgba(253,224,71,0.85)');
      // Dark glassy mini card behind bolt
      ctx.save();
      ctx.translate(58, 66);
      ctx.rotate(-0.12);
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 8;
      fillGradientRect(ctx, -26, -34, 52, 68, 8, [[0, '#1e293b'], [1, '#090d16']]);
      fillGradientRect(ctx, -18, -22, 26, 5, 2, [[0, '#fbbf24'], [1, '#f59e0b']]);
      fillGradientRect(ctx, -18, -12, 34, 4, 2, [[0, '#94a3b8'], [1, '#64748b']]);
      ctx.restore();
      // 3D Sculpted Lightning Bolt
      ctx.save();
      ctx.shadowColor = 'rgba(254,240,138,0.6)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(75, 20);
      ctx.lineTo(44, 68);
      ctx.lineTo(64, 68);
      ctx.lineTo(54, 108);
      ctx.lineTo(90, 56);
      ctx.lineTo(69, 56);
      ctx.closePath();
      const lg = ctx.createLinearGradient(44, 20, 90, 108);
      lg.addColorStop(0, '#fef9c3');
      lg.addColorStop(0.5, '#fde047');
      lg.addColorStop(1, '#f59e0b');
      ctx.fillStyle = lg;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'action-saved-cvs': {
      drawStudioTileBase(ctx, '#10b981', '#047857', '#022c22', 'rgba(167,243,208,0.85)');
      // Folder back + white sheets + glass front flap
      fillGradientRect(ctx, 22, 30, 84, 68, 11, [[0, '#065f46'], [1, '#022c22']]);
      fillGradientRect(ctx, 22, 26, 36, 16, 6, [[0, '#34d399'], [1, '#059669']]);
      fillGradientRect(ctx, 32, 34, 64, 42, 6, [[0, '#ffffff'], [1, '#d1fae5']]);
      fillGradientRect(ctx, 38, 42, 34, 4, 2, [[0, '#10b981'], [1, '#059669']]);
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 8;
      fillGradientRect(ctx, 20, 48, 88, 52, 11, [[0, '#6ee7b7'], [0.5, '#10b981'], [1, '#047857']]);
      ctx.restore();
      break;
    }

    case 'action-cover-letter': {
      drawStudioTileBase(ctx, '#6366f1', '#4338ca', '#1e1b4b', 'rgba(199,210,254,0.85)');
      // Envelope + emerging letter + pen
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 9;
      fillGradientRect(ctx, 24, 48, 80, 54, 9, [[0, '#c7d2fe'], [1, '#6366f1']]);
      fillGradientRect(ctx, 34, 24, 58, 50, 7, [[0, '#ffffff'], [1, '#e0e7ff']]);
      fillGradientRect(ctx, 42, 34, 26, 5, 2, [[0, '#4f46e5'], [1, '#4338ca']]);
      fillGradientRect(ctx, 42, 43, 38, 4, 2, [[0, '#94a3b8'], [1, '#64748b']]);
      ctx.beginPath();
      ctx.moveTo(24, 54);
      ctx.lineTo(64, 80);
      ctx.lineTo(104, 54);
      ctx.lineTo(104, 102);
      ctx.lineTo(24, 102);
      ctx.closePath();
      const eg = ctx.createLinearGradient(24, 54, 104, 102);
      eg.addColorStop(0, '#eef2ff');
      eg.addColorStop(1, '#818cf8');
      ctx.fillStyle = eg;
      ctx.fill();
      ctx.restore();
      // Pen accent
      ctx.save();
      ctx.translate(92, 46);
      ctx.rotate(0.65);
      fillGradientRect(ctx, -5, -24, 10, 44, 4, [[0, '#fef08a'], [1, '#d97706']]);
      ctx.restore();
      break;
    }

    case 'action-ats-checker': {
      drawStudioTileBase(ctx, '#14b8a6', '#0f766e', '#042f2e', 'rgba(94,234,212,0.85)');
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 9;
      ctx.beginPath();
      ctx.arc(64, 64, 38, 0, Math.PI * 2);
      ctx.fillStyle = '#042f2e';
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(64, 64, 38, -Math.PI * 0.8, Math.PI * 0.45);
      const rg = ctx.createLinearGradient(24, 24, 104, 104);
      rg.addColorStop(0, '#a7f3d0');
      rg.addColorStop(0.5, '#2dd4bf');
      rg.addColorStop(1, '#38bdf8');
      ctx.strokeStyle = rg;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(49, 66);
      ctx.lineTo(60, 77);
      ctx.lineTo(81, 53);
      ctx.strokeStyle = '#ecfdf5';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      break;
    }

    case 'sec-labs':
    case 'legal-about': {
      drawStudioTileBase(ctx, '#9333ea', '#581c87', '#1e0b36', 'rgba(216,180,254,0.85)');
      drawShield3D(ctx, '#e9d5ff', '#6b21a8', '#fef08a', false);
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 28px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('RR', 64, 64);
      break;
    }

    case 'sec-storage': {
      drawStudioTileBase(ctx, '#0ea5e9', '#0f172a', '#020617', 'rgba(125,211,252,0.85)');
      // Microchip pins
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      [42, 56, 72, 86].forEach((p) => {
        ctx.beginPath(); ctx.moveTo(p, 20); ctx.lineTo(p, 32); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p, 96); ctx.lineTo(p, 108); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(20, p); ctx.lineTo(32, p); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(96, p); ctx.lineTo(108, p); ctx.stroke();
      });
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 8;
      fillGradientRect(ctx, 30, 30, 68, 68, 12, [[0, '#38bdf8'], [1, '#0c4a6e']]);
      fillGradientRect(ctx, 43, 43, 42, 42, 8, [[0, '#0f172a'], [1, '#082f49']]);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(64, 64, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#67e8f9';
      ctx.fill();
      break;
    }

    case 'sec-cloud-off': {
      drawStudioTileBase(ctx, '#e11d48', '#881337', '#2a0411', 'rgba(253,164,175,0.8)');
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(50, 64, 18, 0, Math.PI * 2);
      ctx.arc(70, 56, 22, 0, Math.PI * 2);
      ctx.arc(84, 68, 14, 0, Math.PI * 2);
      roundedRectPath(ctx, 34, 62, 62, 22, 11);
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(28, 28);
      ctx.lineTo(100, 100);
      ctx.strokeStyle = '#fecdd3';
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 6.5;
      ctx.stroke();
      break;
    }

    case 'sec-engine': {
      drawStudioTileBase(ctx, '#0ea5e9', '#0369a1', '#082f49', 'rgba(186,230,253,0.85)');
      // Gear teeth
      ctx.save();
      ctx.translate(64, 64);
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#e0f2fe';
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 4);
        roundedRectPath(ctx, -7, -42, 14, 16, 4);
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      const gg = ctx.createRadialGradient(-8, -8, 4, 0, 0, 32);
      gg.addColorStop(0, '#ffffff');
      gg.addColorStop(1, '#7dd3fc');
      ctx.fillStyle = gg;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#0369a1';
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'hero-local-vault': {
      drawStudioTileBase(ctx, '#64748b', '#334155', '#0f172a', 'rgba(226,232,240,0.8)');
      fillGradientRect(ctx, 24, 24, 80, 80, 14, [[0, '#cbd5e1'], [1, '#475569']]);
      fillGradientRect(ctx, 32, 32, 64, 64, 10, [[0, '#1e293b'], [1, '#0f172a']]);
      ctx.beginPath();
      ctx.arc(64, 64, 20, 0, Math.PI * 2);
      ctx.fillStyle = '#94a3b8';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#f8fafc';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(64, 64, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#fbbf24';
      ctx.fill();
      break;
    }

    case 'set-glow': {
      drawStudioTileBase(ctx, '#7c3aed', '#1e1b4b', '#05050a', 'rgba(192,132,252,0.9)');
      ctx.save();
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 14;
      const ng = ctx.createLinearGradient(26, 26, 102, 102);
      ng.addColorStop(0, '#38bdf8');
      ng.addColorStop(0.35, '#c084fc');
      ng.addColorStop(0.7, '#fb923c');
      ng.addColorStop(1, '#34d399');
      ctx.beginPath();
      ctx.arc(64, 64, 34, 0, Math.PI * 2);
      ctx.strokeStyle = ng;
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.restore();
      const orb = ctx.createRadialGradient(54, 52, 4, 64, 64, 24);
      orb.addColorStop(0, '#ffffff');
      orb.addColorStop(0.4, '#38bdf8');
      orb.addColorStop(1, '#7c3aed');
      ctx.beginPath();
      ctx.arc(64, 64, 20, 0, Math.PI * 2);
      ctx.fillStyle = orb;
      ctx.fill();
      break;
    }

    case 'set-haptic': {
      drawStudioTileBase(ctx, '#06b6d4', '#0e7490', '#042f2e', 'rgba(103,232,249,0.85)');
      // Vibration arcs
      ctx.strokeStyle = '#a5f3fc';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(34, 64, 16, Math.PI * 0.72, Math.PI * 1.28); ctx.stroke();
      ctx.beginPath(); ctx.arc(94, 64, 16, -Math.PI * 0.28, Math.PI * 0.28); ctx.stroke();
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 8;
      fillGradientRect(ctx, 43, 24, 42, 80, 9, [[0, '#f8fafc'], [1, '#bae6fd']]);
      fillGradientRect(ctx, 48, 32, 32, 60, 5, [[0, '#0f172a'], [1, '#164e63']]);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(64, 62, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      break;
    }

    case 'set-language': {
      drawStudioTileBase(ctx, '#6366f1', '#4338ca', '#1e1b4b', 'rgba(196,181,253,0.85)');
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 8;
      const gl = ctx.createRadialGradient(50, 48, 6, 64, 64, 38);
      gl.addColorStop(0, '#e0f2fe');
      gl.addColorStop(0.45, '#38bdf8');
      gl.addColorStop(1, '#312e81');
      ctx.beginPath();
      ctx.arc(64, 64, 36, 0, Math.PI * 2);
      ctx.fillStyle = gl;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = 'rgba(224,242,254,0.82)';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(64, 64, 17, 36, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(28, 64); ctx.lineTo(100, 64); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(33, 46); ctx.lineTo(95, 46); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(33, 82); ctx.lineTo(95, 82); ctx.stroke();
      break;
    }

    case 'set-pin':
    case 'faq-pin': {
      drawStudioTileBase(ctx, '#334155', '#0f172a', '#020617', 'rgba(253,224,71,0.85)');
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(64, 52, 20, Math.PI, 0);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.stroke();
      fillGradientRect(ctx, 32, 52, 64, 52, 12, [[0, '#fef08a'], [0.45, '#f59e0b'], [1, '#92400e']]);
      ctx.restore();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(64, 72, 7, 0, Math.PI * 2);
      ctx.fill();
      roundedRectPath(ctx, 60.5, 76, 7, 15, 3);
      ctx.fill();
      break;
    }

    case 'set-install': {
      drawStudioTileBase(ctx, '#0284c7', '#0369a1', '#082f49', 'rgba(103,232,249,0.85)');
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 8;
      fillGradientRect(ctx, 38, 20, 52, 88, 11, [[0, '#f8fafc'], [1, '#94a3b8']]);
      fillGradientRect(ctx, 43, 28, 42, 66, 6, [[0, '#0c4a6e'], [1, '#082f49']]);
      ctx.restore();
      // Glowing Download Arrow
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(64, 40); ctx.lineTo(64, 70); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(51, 58); ctx.lineTo(64, 72); ctx.lineTo(77, 58); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(50, 82); ctx.lineTo(78, 82); ctx.stroke();
      break;
    }

    case 'set-backup':
    case 'hero-backup':
    case 'faq-backup': {
      drawStudioTileBase(ctx, '#10b981', '#059669', '#022c22', 'rgba(167,243,208,0.85)');
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 8;
      fillGradientRect(ctx, 22, 34, 84, 66, 12, [[0, '#6ee7b7'], [0.5, '#10b981'], [1, '#047857']]);
      fillGradientRect(ctx, 22, 26, 36, 16, 6, [[0, '#a7f3d0'], [1, '#34d399']]);
      ctx.restore();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(64, 84); ctx.lineTo(64, 52); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(50, 64); ctx.lineTo(64, 49); ctx.lineTo(78, 64); ctx.stroke();
      break;
    }

    case 'set-share': {
      drawStudioTileBase(ctx, '#a855f7', '#6d28d9', '#2e1065', 'rgba(233,213,255,0.85)');
      ctx.strokeStyle = '#f3e8ff';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(40, 64); ctx.lineTo(84, 38); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(40, 64); ctx.lineTo(84, 90); ctx.stroke();
      const drawNode = (nx: number, ny: number) => {
        const g = ctx.createRadialGradient(nx - 4, ny - 4, 2, nx, ny, 14);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.5, '#e879f9');
        g.addColorStop(1, '#581c87');
        ctx.beginPath();
        ctx.arc(nx, ny, 13.5, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = '#faf5ff';
        ctx.lineWidth = 2;
        ctx.stroke();
      };
      drawNode(40, 64);
      drawNode(84, 38);
      drawNode(84, 90);
      break;
    }

    case 'set-whatsapp':
    case 'social-whatsapp': {
      drawStudioTileBase(ctx, '#22c55e', '#15803d', '#052e16', 'rgba(187,247,208,0.85)');
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(64, 62, 34, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(39, 80);
      ctx.lineTo(31, 98);
      ctx.lineTo(51, 90);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(64, 62, 27, 0, Math.PI * 2);
      ctx.fillStyle = '#16a34a';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(65, 62, 13, Math.PI * 0.2, Math.PI * 1.35);
      ctx.stroke();
      break;
    }

    case 'social-instagram': {
      drawStudioTileBase(ctx, '#fbbf24', '#e11d48', '#7e22ce', 'rgba(253,164,175,0.88)');
      roundedRectPath(ctx, 26, 26, 76, 76, 22);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6.5;
      ctx.stroke();
      const lens = ctx.createRadialGradient(58, 58, 3, 64, 64, 21);
      lens.addColorStop(0, '#93c5fd');
      lens.addColorStop(0.5, '#3b0764');
      lens.addColorStop(1, '#090d16');
      ctx.beginPath();
      ctx.arc(64, 64, 19, 0, Math.PI * 2);
      ctx.fillStyle = lens;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(85, 43, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#fef08a';
      ctx.fill();
      break;
    }

    case 'social-telegram': {
      drawStudioTileBase(ctx, '#38bdf8', '#0284c7', '#0c4a6e', 'rgba(186,230,253,0.9)');
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(96, 32);
      ctx.lineTo(28, 60);
      ctx.lineTo(54, 70);
      ctx.lineTo(84, 44);
      ctx.lineTo(62, 74);
      ctx.lineTo(82, 94);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(54, 70);
      ctx.lineTo(62, 92);
      ctx.lineTo(69, 80);
      ctx.closePath();
      ctx.fillStyle = '#bae6fd';
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'eco-purepdf': {
      drawStudioTileBase(ctx, '#ef4444', '#991b1b', '#2a0404', 'rgba(254,202,202,0.85)');
      fillGradientRect(ctx, 32, 22, 64, 84, 9, [[0, '#ffffff'], [1, '#f1f5f9']]);
      fillGradientRect(ctx, 42, 34, 34, 5, 2.5, [[0, '#64748b'], [1, '#475569']]);
      // Laser scan bar
      ctx.save();
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      fillGradientRect(ctx, 22, 56, 84, 6, 3, [[0, '#38bdf8'], [1, '#22d3ee']]);
      ctx.restore();
      fillGradientRect(ctx, 38, 70, 52, 24, 6, [[0, '#ef4444'], [1, '#b91c1c']]);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 15px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PDF', 64, 82);
      break;
    }

    case 'eco-calculator-vault': {
      drawStudioTileBase(ctx, '#3b82f6', '#1e3a8a', '#090d1f', 'rgba(191,219,254,0.85)');
      fillGradientRect(ctx, 28, 22, 72, 84, 12, [[0, '#1e293b'], [1, '#090d16']]);
      fillGradientRect(ctx, 36, 30, 56, 18, 5, [[0, '#38bdf8'], [1, '#0284c7']]);
      ctx.beginPath();
      ctx.arc(64, 76, 22, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#fef08a';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(64, 76, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      break;
    }

    case 'eco-digital-seva': {
      drawStudioTileBase(ctx, '#10b981', '#047857', '#022c22', 'rgba(251,146,60,0.85)');
      // Tricolor inspired civic dome
      fillGradientRect(ctx, 26, 28, 76, 18, 6, [[0, '#fb923c'], [1, '#ea580c']]);
      fillGradientRect(ctx, 26, 54, 76, 18, 6, [[0, '#ffffff'], [1, '#e2e8f0']]);
      fillGradientRect(ctx, 26, 80, 76, 18, 6, [[0, '#22c55e'], [1, '#15803d']]);
      ctx.beginPath();
      ctx.arc(64, 63, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#1d4ed8';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(64, 63, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      break;
    }

    case 'eco-stylish-fonts': {
      drawStudioTileBase(ctx, '#ec4899', '#9333ea', '#2e1065', 'rgba(244,114,182,0.88)');
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#ffffff';
      ctx.font = 'italic 900 54px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Aa', 64, 66);
      ctx.restore();
      // Sparkle star
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(96, 34, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'eco-billbook': {
      drawStudioTileBase(ctx, '#fbbf24', '#b45309', '#451a03', 'rgba(254,240,138,0.88)');
      fillGradientRect(ctx, 28, 22, 72, 84, 10, [[0, '#fffbeb'], [1, '#fde68a']]);
      fillGradientRect(ctx, 28, 22, 16, 84, 6, [[0, '#10b981'], [1, '#047857']]);
      ctx.fillStyle = '#92400e';
      ctx.font = '900 44px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('₹', 71, 66);
      break;
    }

    case 'eco-ludo': {
      drawStudioTileBase(ctx, '#dc2626', '#1e1b4b', '#090d1f', 'rgba(250,204,21,0.85)');
      fillGradientRect(ctx, 24, 24, 38, 38, 8, [[0, '#f87171'], [1, '#dc2626']]);
      fillGradientRect(ctx, 66, 24, 38, 38, 8, [[0, '#4ade80'], [1, '#16a34a']]);
      fillGradientRect(ctx, 24, 66, 38, 38, 8, [[0, '#facc15'], [1, '#ca8a04']]);
      fillGradientRect(ctx, 66, 66, 38, 38, 8, [[0, '#60a5fa'], [1, '#2563eb']]);
      // Center ivory die
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 8;
      fillGradientRect(ctx, 44, 44, 40, 40, 9, [[0, '#ffffff'], [1, '#e2e8f0']]);
      ctx.restore();
      ctx.fillStyle = '#0f172a';
      [54, 74].forEach((dx) => [54, 74].forEach((dy) => {
        ctx.beginPath(); ctx.arc(dx, dy, 3.6, 0, Math.PI * 2); ctx.fill();
      }));
      ctx.beginPath(); ctx.arc(64, 64, 3.6, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'eco-astrovani': {
      drawStudioTileBase(ctx, '#4f46e5', '#312e81', '#090d1f', 'rgba(251,191,36,0.88)');
      ctx.save();
      ctx.shadowColor = 'rgba(251,191,36,0.55)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(60, 64, 32, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(74, 58, 26, 0, Math.PI * 2);
      ctx.fillStyle = '#312e81';
      ctx.fill();
      ctx.restore();
      // Mystic star
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(88, 42, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(82, 84, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'eco-quicktools':
    case 'eco-hub': {
      drawStudioTileBase(ctx, '#06b6d4', '#1d4ed8', '#090d1f', 'rgba(103,232,249,0.85)');
      const tile = (x: number, y: number, c1: string, c2: string) => {
        fillGradientRect(ctx, x, y, 34, 34, 8, [[0, c1], [1, c2]]);
      };
      tile(26, 26, '#e0f2fe', '#38bdf8');
      tile(68, 26, '#f5d0fe', '#c084fc');
      tile(26, 68, '#fef08a', '#fb923c');
      tile(68, 68, '#a7f3d0', '#34d399');
      break;
    }

    case 'eco-royalguard': {
      drawStudioTileBase(ctx, '#334155', '#0f172a', '#020617', 'rgba(52,211,153,0.88)');
      drawShield3D(ctx, '#34d399', '#065f46', '#a7f3d0', false);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(64, 56, 8, 0, Math.PI * 2);
      ctx.fill();
      roundedRectPath(ctx, 51, 62, 26, 22, 5);
      ctx.fill();
      break;
    }

    case 'hub-whats-new': {
      drawStudioTileBase(ctx, '#f97316', '#9333ea', '#1e1b4b', 'rgba(253,186,116,0.9)');
      // Sparkle burst star
      ctx.save();
      ctx.shadowColor = 'rgba(254,240,138,0.6)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.moveTo(64, 22);
      ctx.quadraticCurveTo(68, 58, 106, 64);
      ctx.quadraticCurveTo(68, 70, 64, 106);
      ctx.quadraticCurveTo(60, 70, 22, 64);
      ctx.quadraticCurveTo(60, 58, 64, 22);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'legal-terms': {
      drawStudioTileBase(ctx, '#3b82f6', '#1d4ed8', '#090d1f', 'rgba(147,197,253,0.85)');
      fillGradientRect(ctx, 32, 22, 64, 84, 9, [[0, '#ffffff'], [1, '#dbeafe']]);
      fillGradientRect(ctx, 42, 34, 42, 6, 3, [[0, '#1d4ed8'], [1, '#2563eb']]);
      fillGradientRect(ctx, 42, 47, 36, 4.5, 2, [[0, '#64748b'], [1, '#475569']]);
      fillGradientRect(ctx, 42, 57, 32, 4.5, 2, [[0, '#94a3b8'], [1, '#64748b']]);
      // Gold seal
      ctx.beginPath();
      ctx.arc(82, 84, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      break;
    }

    case 'legal-disclaimer': {
      drawStudioTileBase(ctx, '#f59e0b', '#b45309', '#2a1202', 'rgba(254,240,138,0.88)');
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(64, 24);
      ctx.lineTo(104, 96);
      ctx.lineTo(24, 96);
      ctx.closePath();
      const tg = ctx.createLinearGradient(64, 24, 64, 96);
      tg.addColorStop(0, '#fef08a');
      tg.addColorStop(1, '#f59e0b');
      ctx.fillStyle = tg;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#451a03';
      roundedRectPath(ctx, 60.5, 45, 7, 26, 3.5);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(64, 82, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'legal-data': {
      drawStudioTileBase(ctx, '#f43f5e', '#9f1239', '#2a0411', 'rgba(254,205,211,0.85)');
      [84, 64, 44].forEach((cy) => {
        fillGradientRect(ctx, 30, cy - 8, 68, 22, 10, [[0, '#fda4af'], [1, '#e11d48']]);
        ctx.beginPath();
        ctx.ellipse(64, cy - 6, 34, 9, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#ffe4e6';
        ctx.fill();
      });
      break;
    }

    case 'legal-support': {
      drawStudioTileBase(ctx, '#0ea5e9', '#0369a1', '#082f49', 'rgba(186,230,253,0.88)');
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(64, 62, 28, Math.PI, 0);
      ctx.stroke();
      fillGradientRect(ctx, 26, 56, 15, 32, 7, [[0, '#ffffff'], [1, '#38bdf8']]);
      fillGradientRect(ctx, 87, 56, 15, 32, 7, [[0, '#ffffff'], [1, '#38bdf8']]);
      ctx.beginPath();
      ctx.moveTo(40, 82);
      ctx.quadraticCurveTo(64, 98, 74, 90);
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 5;
      ctx.stroke();
      break;
    }

    case 'sup-desk': {
      drawStudioTileBase(ctx, '#fbbf24', '#d97706', '#451a03', 'rgba(254,240,138,0.88)');
      fillGradientRect(ctx, 24, 34, 80, 58, 10, [[0, '#fffbeb'], [1, '#fde68a']]);
      ctx.beginPath();
      ctx.moveTo(26, 38);
      ctx.lineTo(64, 68);
      ctx.lineTo(102, 38);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';
      ctx.stroke();
      // Wax seal
      ctx.beginPath();
      ctx.arc(64, 68, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#e11d48';
      ctx.fill();
      ctx.strokeStyle = '#fecdd3';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      break;
    }

    case 'faq-offline': {
      drawStudioTileBase(ctx, '#6366f1', '#312e81', '#090d1f', 'rgba(199,210,254,0.85)');
      fillGradientRect(ctx, 30, 26, 68, 76, 14, [[0, '#38bdf8'], [1, '#4f46e5']]);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(70, 34);
      ctx.lineTo(48, 66);
      ctx.lineTo(64, 66);
      ctx.lineTo(56, 94);
      ctx.lineTo(82, 58);
      ctx.lineTo(66, 58);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'faq-question':
    default: {
      drawStudioTileBase(ctx, '#6366f1', '#4338ca', '#1e1b4b', 'rgba(199,210,254,0.88)');
      fillGradientRect(ctx, 28, 28, 72, 72, 18, [[0, '#818cf8'], [1, '#312e81']]);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 52px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 64, 67);
      break;
    }
  }
  drawGlassSheen(ctx);
}

export function getPhoto3DIconUrl(iconKey: string): string {
  const cached = iconDataUrlCache.get(iconKey);
  if (cached) return cached;
  if (typeof document === 'undefined') return '';

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  renderKeyArtwork(ctx, iconKey);
  const dataUrl = canvas.toDataURL('image/png');
  iconDataUrlCache.set(iconKey, dataUrl);
  return dataUrl;
}

export const Photo3DIcon: React.FC<Photo3DIconProps> = ({
  iconKey,
  alt = '',
  className = '',
  size = 44
}) => {
  const src = useMemo(() => getPhoto3DIconUrl(iconKey), [iconKey]);
  const sizeClass = size === 48 ? 'w-12 h-12' : 'w-11 h-11 sm:w-12 sm:h-12';

  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={`${sizeClass} rounded-xl object-cover shrink-0 shadow-lg ${className}`.trim()}
    />
  );
};

export default Photo3DIcon;
