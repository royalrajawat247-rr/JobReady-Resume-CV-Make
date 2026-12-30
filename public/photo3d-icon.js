(function (root) {
  'use strict';

  var iconCache = new Map();

  function roundedRectPath(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function fillGradientRect(ctx, x, y, w, h, r, stops) {
    var g = ctx.createLinearGradient(x, y, x + w, y + h);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    roundedRectPath(ctx, x, y, w, h, r);
    ctx.fillStyle = g;
    ctx.fill();
  }

  function drawStudioTileBase(ctx, bgTop, bgMid, bgBot, rimCol) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.68)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    fillGradientRect(ctx, 5, 5, 118, 118, 27, [
      [0, bgTop],
      [0.48, bgMid],
      [1, bgBot]
    ]);
    ctx.restore();

    // Specular metallic bevel ring
    roundedRectPath(ctx, 5.5, 5.5, 117, 117, 26.5);
    var rim = ctx.createLinearGradient(6, 4, 122, 124);
    rim.addColorStop(0, 'rgba(255,255,255,0.78)');
    rim.addColorStop(0.32, rimCol);
    rim.addColorStop(0.75, 'rgba(148,163,184,0.28)');
    rim.addColorStop(1, 'rgba(15,23,42,0.88)');
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Studio key light + deep ambient vignette
    roundedRectPath(ctx, 8, 8, 112, 112, 24);
    var innerShade = ctx.createRadialGradient(38, 28, 6, 64, 66, 84);
    innerShade.addColorStop(0, 'rgba(255,255,255,0.26)');
    innerShade.addColorStop(0.55, 'rgba(255,255,255,0.02)');
    innerShade.addColorStop(1, 'rgba(0,0,0,0.44)');
    ctx.fillStyle = innerShade;
    ctx.fill();

    // Bottom ambient rim bounce
    roundedRectPath(ctx, 10, 10, 108, 108, 22);
    var bounce = ctx.createLinearGradient(64, 96, 64, 118);
    bounce.addColorStop(0, 'rgba(255,255,255,0)');
    bounce.addColorStop(1, 'rgba(255,255,255,0.14)');
    ctx.fillStyle = bounce;
    ctx.fill();
  }

  function drawGlassSheen(ctx) {
    ctx.save();
    roundedRectPath(ctx, 7, 7, 114, 114, 25);
    ctx.clip();
    var sheen = ctx.createLinearGradient(14, 4, 88, 68);
    sheen.addColorStop(0, 'rgba(255,255,255,0.40)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.09)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.beginPath();
    ctx.moveTo(7, 7);
    ctx.lineTo(121, 7);
    ctx.lineTo(121, 45);
    ctx.quadraticCurveTo(64, 65, 7, 42);
    ctx.closePath();
    ctx.fillStyle = sheen;
    ctx.fill();
    ctx.restore();
  }

  function drawShield3D(ctx, topCol, botCol, strokeCol, withCheck) {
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
    var sg = ctx.createLinearGradient(32, 20, 96, 110);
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

  function renderKeyArtwork(ctx, key) {
    switch (key) {
      case 'create-resume': {
        drawStudioTileBase(ctx, '#1e40af', '#1d4ed8', '#090d1f', 'rgba(96,165,250,0.85)');
        ctx.save();
        ctx.translate(60, 66);
        ctx.rotate(-0.08);
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        fillGradientRect(ctx, -30, -38, 56, 74, 8, [[0, '#ffffff'], [1, '#dbeafe']]);
        ctx.restore();

        ctx.save();
        ctx.translate(60, 66);
        ctx.rotate(-0.08);
        var av = ctx.createLinearGradient(-22, -30, -6, -14);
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
        fillGradientRect(ctx, -1, -28, 22, 5, 2.5, [[0, '#1e40af'], [1, '#3b82f6']]);
        fillGradientRect(ctx, -1, -20, 16, 3.5, 1.7, [[0, '#93c5fd'], [1, '#60a5fa']]);
        fillGradientRect(ctx, -22, -6, 40, 4, 2, [[0, '#94a3b8'], [1, '#64748b']]);
        fillGradientRect(ctx, -22, 3, 34, 4, 2, [[0, '#94a3b8'], [1, '#64748b']]);
        fillGradientRect(ctx, -22, 12, 26, 4, 2, [[0, '#cbd5e1'], [1, '#94a3b8']]);
        ctx.restore();

        ctx.save();
        ctx.translate(92, 86);
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 8;
        var bg = ctx.createRadialGradient(-4, -5, 2, 0, 0, 18);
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

      case 'hd-templates': {
        drawStudioTileBase(ctx, '#0284c7', '#4f46e5', '#1e1b4b', 'rgba(192,132,252,0.85)');
        var drawSheet = function (cx, cy, ang, hdrTop, hdrBot) {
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

      case 'hero-templates': {
        drawStudioTileBase(ctx, '#0ea5e9', '#4f46e5', '#1e1b4b', 'rgba(167,139,250,0.9)');
        var drawHeroSheet = function (cx, cy, ang, hdrTop, hdrBot) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(ang);
          ctx.shadowColor = 'rgba(0,0,0,0.44)';
          ctx.shadowBlur = 9;
          ctx.shadowOffsetY = 4;
          fillGradientRect(ctx, -23, -32, 46, 64, 7, [[0, '#ffffff'], [1, '#e0f2fe']]);
          fillGradientRect(ctx, -19, -27, 38, 12, 3, [[0, hdrTop], [1, hdrBot]]);
          fillGradientRect(ctx, -19, -10, 16, 28, 3, [[0, '#bae6fd'], [1, '#7dd3fc']]);
          fillGradientRect(ctx, 1, -10, 18, 4, 2, [[0, '#64748b'], [1, '#475569']]);
          fillGradientRect(ctx, 1, -2, 18, 4, 2, [[0, '#94a3b8'], [1, '#64748b']]);
          fillGradientRect(ctx, 1, 6, 13, 4, 2, [[0, '#cbd5e1'], [1, '#94a3b8']]);
          ctx.restore();
        };
        drawHeroSheet(46, 65, -0.22, '#38bdf8', '#0284c7');
        drawHeroSheet(79, 67, 0.16, '#c084fc', '#7e22ce');
        drawHeroSheet(63, 62, 0.0, '#fb923c', '#e11d48');
        break;
      }

      case 'trust-free': {
        drawStudioTileBase(ctx, '#10b981', '#059669', '#022c22', 'rgba(110,231,183,0.85)');
        drawShield3D(ctx, '#a7f3d0', '#047857', '#ecfdf5', true);
        break;
      }

      case 'hero-zero-login': {
        drawStudioTileBase(ctx, '#10b981', '#059669', '#022c22', 'rgba(167,243,208,0.9)');
        drawShield3D(ctx, '#6ee7b7', '#047857', '#fef08a', true);
        break;
      }

      case 'legal-privacy': {
        drawStudioTileBase(ctx, '#06b6d4', '#0e7490', '#042f2e', 'rgba(165,243,252,0.9)');
        drawShield3D(ctx, '#67e8f9', '#0284c7', '#ecfeff', false);
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(64, 58, 9, Math.PI, 0);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 4.5;
        ctx.stroke();
        fillGradientRect(ctx, 51, 58, 26, 22, 6, [[0, '#fef08a'], [0.5, '#f59e0b'], [1, '#b45309']]);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(64, 67, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(62.8, 68.5, 2.4, 5);
        ctx.restore();
        break;
      }

      case 'trust-privacy': {
        drawStudioTileBase(ctx, '#4f46e5', '#312e81', '#090d1f', 'rgba(165,180,252,0.8)');
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 10;
        fillGradientRect(ctx, 30, 22, 46, 82, 10, [[0, '#e0e7ff'], [1, '#4338ca']]);
        fillGradientRect(ctx, 35, 29, 36, 64, 5, [[0, '#0f172a'], [1, '#1e1b4b']]);
        ctx.restore();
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
      case 'faq-pdf': {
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

      case 'hero-hd-pdf': {
        drawStudioTileBase(ctx, '#f43f5e', '#be123c', '#4c0519', 'rgba(253,164,175,0.9)');
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 9;
        fillGradientRect(ctx, 30, 22, 66, 84, 9, [[0, '#ffffff'], [1, '#ffe4e6']]);
        ctx.restore();
        fillGradientRect(ctx, 40, 34, 34, 6, 3, [[0, '#475569'], [1, '#1e293b']]);
        fillGradientRect(ctx, 40, 45, 46, 5, 2.5, [[0, '#94a3b8'], [1, '#64748b']]);
        fillGradientRect(ctx, 36, 62, 56, 26, 7, [[0, '#fb7185'], [0.45, '#e11d48'], [1, '#9f1239']]);
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 17px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('PDF', 64, 75.5);
        break;
      }

      case 'action-smart-cv': {
        drawStudioTileBase(ctx, '#f59e0b', '#b45309', '#2a1202', 'rgba(253,224,71,0.85)');
        ctx.save();
        ctx.translate(58, 66);
        ctx.rotate(-0.12);
        ctx.shadowColor = 'rgba(0,0,0,0.42)';
        ctx.shadowBlur = 8;
        fillGradientRect(ctx, -26, -34, 52, 68, 8, [[0, '#1e293b'], [1, '#090d16']]);
        fillGradientRect(ctx, -18, -22, 26, 5, 2, [[0, '#fbbf24'], [1, '#f59e0b']]);
        fillGradientRect(ctx, -18, -12, 34, 4, 2, [[0, '#94a3b8'], [1, '#64748b']]);
        ctx.restore();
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
        var lg = ctx.createLinearGradient(44, 20, 90, 108);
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
        var eg = ctx.createLinearGradient(24, 54, 104, 102);
        eg.addColorStop(0, '#eef2ff');
        eg.addColorStop(1, '#818cf8');
        ctx.fillStyle = eg;
        ctx.fill();
        ctx.restore();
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
        var rg = ctx.createLinearGradient(24, 24, 104, 104);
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

      case 'sec-labs': {
        drawStudioTileBase(ctx, '#9333ea', '#581c87', '#1e0b36', 'rgba(216,180,254,0.85)');
        drawShield3D(ctx, '#e9d5ff', '#6b21a8', '#fef08a', false);
        ctx.fillStyle = '#fef08a';
        ctx.font = '900 28px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('RR', 64, 64);
        break;
      }

      case 'legal-about': {
        drawStudioTileBase(ctx, '#8b5cf6', '#4c1d95', '#1e1b4b', 'rgba(221,214,254,0.9)');
        drawShield3D(ctx, '#c4b5fd', '#5b21b6', '#fef08a', false);
        ctx.fillStyle = '#fef08a';
        ctx.font = '900 28px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('RR', 64, 64);
        break;
      }

      case 'sec-storage': {
        drawStudioTileBase(ctx, '#0ea5e9', '#0f172a', '#020617', 'rgba(125,211,252,0.85)');
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        [42, 56, 72, 86].forEach(function (p) {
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
        ctx.save();
        ctx.translate(64, 64);
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#e0f2fe';
        for (var i = 0; i < 8; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 4);
          roundedRectPath(ctx, -7, -42, 14, 16, 4);
          ctx.fill();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        var gg = ctx.createRadialGradient(-8, -8, 4, 0, 0, 32);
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
        drawStudioTileBase(ctx, '#3b82f6', '#1e40af', '#090d1f', 'rgba(191,219,254,0.9)');
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 10;
        fillGradientRect(ctx, 24, 24, 80, 80, 14, [[0, '#93c5fd'], [0.5, '#2563eb'], [1, '#1e3a8a']]);
        fillGradientRect(ctx, 32, 32, 64, 64, 10, [[0, '#1e293b'], [1, '#090d16']]);
        ctx.restore();
        var dial = ctx.createRadialGradient(58, 58, 3, 64, 64, 22);
        dial.addColorStop(0, '#fef9c3');
        dial.addColorStop(0.55, '#fbbf24');
        dial.addColorStop(1, '#b45309');
        ctx.beginPath();
        ctx.arc(64, 64, 20, 0, Math.PI * 2);
        ctx.fillStyle = dial;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(64, 64, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        break;
      }

      case 'set-glow': {
        drawStudioTileBase(ctx, '#7c3aed', '#1e1b4b', '#05050a', 'rgba(192,132,252,0.9)');
        ctx.save();
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 14;
        var ng = ctx.createLinearGradient(26, 26, 102, 102);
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
        var orb = ctx.createRadialGradient(54, 52, 4, 64, 64, 24);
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
        var gl = ctx.createRadialGradient(50, 48, 6, 64, 64, 38);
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
        var drawNode = function (nx, ny) {
          var g = ctx.createRadialGradient(nx - 4, ny - 4, 2, nx, ny, 14);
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
        var lens = ctx.createRadialGradient(58, 58, 3, 64, 64, 21);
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
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 8;
        fillGradientRect(ctx, 44, 44, 40, 40, 9, [[0, '#ffffff'], [1, '#e2e8f0']]);
        ctx.restore();
        ctx.fillStyle = '#0f172a';
        [54, 74].forEach(function (dx) {
          [54, 74].forEach(function (dy) {
            ctx.beginPath(); ctx.arc(dx, dy, 3.6, 0, Math.PI * 2); ctx.fill();
          });
        });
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
        fillGradientRect(ctx, 26, 26, 34, 34, 8, [[0, '#e0f2fe'], [1, '#38bdf8']]);
        fillGradientRect(ctx, 68, 26, 34, 34, 8, [[0, '#f5d0fe'], [1, '#c084fc']]);
        fillGradientRect(ctx, 26, 68, 34, 34, 8, [[0, '#fef08a'], [1, '#fb923c']]);
        fillGradientRect(ctx, 68, 68, 34, 34, 8, [[0, '#a7f3d0'], [1, '#34d399']]);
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
        drawStudioTileBase(ctx, '#3b82f6', '#1d4ed8', '#090d1f', 'rgba(191,219,254,0.9)');
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.42)';
        ctx.shadowBlur = 9;
        fillGradientRect(ctx, 32, 22, 64, 84, 9, [[0, '#ffffff'], [1, '#dbeafe']]);
        ctx.restore();
        fillGradientRect(ctx, 42, 34, 42, 6, 3, [[0, '#1d4ed8'], [1, '#3b82f6']]);
        fillGradientRect(ctx, 42, 47, 36, 4.5, 2, [[0, '#64748b'], [1, '#475569']]);
        fillGradientRect(ctx, 42, 57, 32, 4.5, 2, [[0, '#94a3b8'], [1, '#64748b']]);
        fillGradientRect(ctx, 42, 67, 24, 4.5, 2, [[0, '#94a3b8'], [1, '#64748b']]);
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 6;
        var sgSeal = ctx.createRadialGradient(78, 80, 2, 82, 84, 14);
        sgSeal.addColorStop(0, '#fef08a');
        sgSeal.addColorStop(0.55, '#f59e0b');
        sgSeal.addColorStop(1, '#b45309');
        ctx.beginPath();
        ctx.arc(82, 84, 13, 0, Math.PI * 2);
        ctx.fillStyle = sgSeal;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'legal-disclaimer': {
        drawStudioTileBase(ctx, '#f97316', '#c2410c', '#431407', 'rgba(254,215,170,0.9)');
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.48)';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(64, 23);
        ctx.lineTo(104, 96);
        ctx.lineTo(24, 96);
        ctx.closePath();
        var tg = ctx.createLinearGradient(34, 23, 94, 96);
        tg.addColorStop(0, '#fef08a');
        tg.addColorStop(0.5, '#fbbf24');
        tg.addColorStop(1, '#ea580c');
        ctx.fillStyle = tg;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.6;
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#431407';
        roundedRectPath(ctx, 60.5, 45, 7, 26, 3.5);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(64, 82, 4.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'legal-data': {
        drawStudioTileBase(ctx, '#06b6d4', '#0284c7', '#082f49', 'rgba(165,243,252,0.9)');
        [84, 64, 44].forEach(function (cy) {
          ctx.save();
          ctx.shadowColor = 'rgba(0,0,0,0.42)';
          ctx.shadowBlur = 7;
          fillGradientRect(ctx, 30, cy - 8, 68, 22, 10, [[0, '#38bdf8'], [0.5, '#0284c7'], [1, '#075985']]);
          ctx.restore();
          ctx.beginPath();
          ctx.ellipse(64, cy - 6, 34, 9, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#e0f2fe';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(84, cy + 5, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#34d399';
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
        ctx.beginPath();
        ctx.arc(64, 68, 14, 0, Math.PI * 2);
        ctx.fillStyle = '#e11d48';
        ctx.fill();
        ctx.strokeStyle = '#fecdd3';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        break;
      }

      case 'hero-offline': {
        drawStudioTileBase(ctx, '#f59e0b', '#b45309', '#451a03', 'rgba(254,240,138,0.9)');
        drawShield3D(ctx, '#fde68a', '#d97706', '#ffffff', false);
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.4)';
        ctx.shadowBlur = 6;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(69, 36);
        ctx.lineTo(48, 67);
        ctx.lineTo(63, 67);
        ctx.lineTo(56, 94);
        ctx.lineTo(80, 61);
        ctx.lineTo(65, 61);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'faq-offline': {
        drawStudioTileBase(ctx, '#10b981', '#047857', '#022c22', 'rgba(167,243,208,0.9)');
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 9;
        fillGradientRect(ctx, 30, 26, 68, 76, 14, [[0, '#34d399'], [0.5, '#059669'], [1, '#064e3b']]);
        roundedRectPath(ctx, 30, 26, 68, 76, 14);
        ctx.strokeStyle = 'rgba(236,253,245,0.65)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#fef08a';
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

      case 'nav-home': {
        drawStudioTileBase(ctx, '#38bdf8', '#2563eb', '#1e1b4b', 'rgba(186,230,253,0.92)');
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 9;
        ctx.shadowOffsetY = 4;
        fillGradientRect(ctx, 34, 56, 60, 44, 7, [[0, '#ffffff'], [1, '#dbeafe']]);
        ctx.beginPath();
        ctx.moveTo(64, 22);
        ctx.lineTo(105, 56);
        ctx.lineTo(93, 63);
        ctx.lineTo(64, 39);
        ctx.lineTo(35, 63);
        ctx.lineTo(23, 56);
        ctx.closePath();
        var rf = ctx.createLinearGradient(23, 22, 105, 63);
        rf.addColorStop(0, '#fef08a');
        rf.addColorStop(0.5, '#f97316');
        rf.addColorStop(1, '#ea580c');
        ctx.fillStyle = rf;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        fillGradientRect(ctx, 54, 69, 20, 31, 4, [[0, '#3b82f6'], [1, '#1d4ed8']]);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(69, 85, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'nav-templates': {
        drawStudioTileBase(ctx, '#818cf8', '#6d28d9', '#1e1b4b', 'rgba(221,214,254,0.92)');
        ctx.save();
        ctx.translate(58, 66);
        ctx.rotate(-0.14);
        ctx.shadowColor = 'rgba(0,0,0,0.42)';
        ctx.shadowBlur = 8;
        fillGradientRect(ctx, -26, -34, 52, 68, 7, [[0, '#e0f2fe'], [1, '#7dd3fc']]);
        ctx.restore();

        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 9;
        fillGradientRect(ctx, 38, 30, 56, 72, 8, [[0, '#ffffff'], [1, '#ede9fe']]);
        ctx.restore();
        fillGradientRect(ctx, 47, 43, 38, 10, 3, [[0, '#38bdf8'], [1, '#6366f1']]);
        fillGradientRect(ctx, 47, 58, 34, 4.5, 2, [[0, '#64748b'], [1, '#475569']]);
        fillGradientRect(ctx, 47, 67, 28, 4.5, 2, [[0, '#94a3b8'], [1, '#64748b']]);
        fillGradientRect(ctx, 47, 76, 20, 4.5, 2, [[0, '#34d399'], [1, '#059669']]);
        fillGradientRect(ctx, 51, 21, 30, 12, 4, [[0, '#fef08a'], [1, '#f59e0b']]);
        break;
      }

      case 'nav-files': {
        drawStudioTileBase(ctx, '#34d399', '#059669', '#022c22', 'rgba(167,243,208,0.92)');
        fillGradientRect(ctx, 22, 30, 84, 68, 11, [[0, '#047857'], [1, '#022c22']]);
        fillGradientRect(ctx, 22, 24, 38, 16, 6, [[0, '#6ee7b7'], [1, '#10b981']]);
        fillGradientRect(ctx, 32, 33, 64, 38, 5, [[0, '#ffffff'], [1, '#d1fae5']]);
        fillGradientRect(ctx, 40, 40, 30, 4, 2, [[0, '#059669'], [1, '#047857']]);
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 8;
        fillGradientRect(ctx, 20, 47, 88, 53, 12, [[0, '#6ee7b7'], [0.45, '#10b981'], [1, '#047857']]);
        ctx.restore();
        fillGradientRect(ctx, 53, 64, 22, 13, 4, [[0, '#fef08a'], [0.5, '#f59e0b'], [1, '#b45309']]);
        break;
      }

      case 'nav-hub': {
        drawStudioTileBase(ctx, '#fb923c', '#9333ea', '#1e1b4b', 'rgba(253,186,116,0.92)');
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.48)';
        ctx.shadowBlur = 9;
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        roundedRectPath(ctx, 48, 25, 32, 20, 6);
        ctx.stroke();
        fillGradientRect(ctx, 22, 39, 84, 61, 11, [[0, '#fbbf24'], [0.45, '#d97706'], [1, '#78350f']]);
        fillGradientRect(ctx, 22, 39, 84, 24, 10, [[0, '#fef08a'], [0.5, '#f59e0b'], [1, '#b45309']]);
        ctx.restore();
        fillGradientRect(ctx, 56, 56, 16, 14, 3.5, [[0, '#ffffff'], [1, '#fde047']]);
        break;
      }

      case 'nav-settings': {
        drawStudioTileBase(ctx, '#38bdf8', '#0284c7', '#082f49', 'rgba(186,230,253,0.92)');
        ctx.save();
        ctx.translate(64, 64);
        ctx.shadowColor = 'rgba(0,0,0,0.48)';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#e0f2fe';
        for (var gi = 0; gi < 8; gi++) {
          ctx.save();
          ctx.rotate((gi * Math.PI) / 4);
          roundedRectPath(ctx, -7, -42, 14, 16, 4);
          ctx.fill();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        var sg3 = ctx.createRadialGradient(-9, -9, 4, 0, 0, 32);
        sg3.addColorStop(0, '#ffffff');
        sg3.addColorStop(0.55, '#bae6fd');
        sg3.addColorStop(1, '#38bdf8');
        ctx.fillStyle = sg3;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        var hubG = ctx.createRadialGradient(-3, -3, 2, 0, 0, 14);
        hubG.addColorStop(0, '#fef08a');
        hubG.addColorStop(1, '#d97706');
        ctx.fillStyle = hubG;
        ctx.fill();
        ctx.restore();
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

  function getIconUrl(key) {
    if (!key) key = 'faq-question';
    if (iconCache.has(key)) return iconCache.get(key);
    var canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    var ctx = canvas.getContext('2d');
    if (!ctx) return '';
    ctx.save();
    ctx.scale(2, 2);
    renderKeyArtwork(ctx, key);
    ctx.restore();
    var url = canvas.toDataURL('image/png');
    iconCache.set(key, url);
    return url;
  }

  function hydrate(scope) {
    var rootEl = scope || document;
    var imgs = rootEl.querySelectorAll('img[data-p3d]');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      var key = img.getAttribute('data-p3d');
      if (key) {
        var url = getIconUrl(key);
        if (url && img.getAttribute('src') !== url) {
          img.setAttribute('src', url);
        }
      }
    }
  }

  root.Photo3DIcon = {
    getIconUrl: getIconUrl,
    hydrate: hydrate
  };
})(typeof window !== 'undefined' ? window : globalThis);
