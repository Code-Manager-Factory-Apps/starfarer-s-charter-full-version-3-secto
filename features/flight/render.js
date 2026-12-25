import { sectors } from '../../shared/constants.js';
import { s } from '../../shared/state.js';

const SECTOR_THEMES = [
  {
    skyTop: '#070b14',
    skyBottom: '#0b1426',
    nebula: ['rgba(56, 189, 248, 0.08)', 'rgba(30, 64, 175, 0.07)'],
    starColors: ['#e2e8f0', '#bae6fd', '#7dd3fc'],
    planets: {
      kepler: { core: '#38bdf8', mid: '#1d4ed8', rim: 'rgba(125, 211, 252, 0.45)', ring: null, bands: true },
      tinker: { core: '#fbbf24', mid: '#92400e', rim: 'rgba(253, 224, 71, 0.35)', ring: null, bands: false },
      vespera: { core: '#a78bfa', mid: '#4c1d95', rim: 'rgba(196, 181, 253, 0.4)', ring: 'rgba(196, 181, 253, 0.55)', bands: true },
    },
  },
  {
    skyTop: '#090916',
    skyBottom: '#16112b',
    nebula: ['rgba(167, 139, 250, 0.09)', 'rgba(251, 191, 36, 0.06)'],
    starColors: ['#fef3c7', '#ddd6fe', '#e2e8f0'],
    planets: {
      lumen: { core: '#fde047', mid: '#ca8a04', rim: 'rgba(254, 240, 138, 0.5)', ring: 'rgba(253, 224, 71, 0.45)', bands: false },
      spindle: { core: '#34d399', mid: '#065f46', rim: 'rgba(110, 231, 183, 0.4)', ring: 'rgba(167, 243, 208, 0.5)', bands: true },
      mere: { core: '#94a3b8', mid: '#1e293b', rim: 'rgba(203, 213, 225, 0.35)', ring: null, bands: false },
    },
  },
  {
    skyTop: '#0d080c',
    skyBottom: '#1c0f16',
    nebula: ['rgba(248, 113, 113, 0.09)', 'rgba(251, 146, 60, 0.06)'],
    starColors: ['#fecaca', '#fed7aa', '#e2e8f0'],
    planets: {
      ash: { core: '#9ca3af', mid: '#374151', rim: 'rgba(248, 113, 113, 0.35)', ring: null, bands: false },
      forge: { core: '#fb923c', mid: '#9a3412', rim: 'rgba(253, 186, 116, 0.5)', ring: 'rgba(251, 146, 60, 0.5)', bands: true },
      haven: { core: '#34d399', mid: '#0f766e', rim: 'rgba(94, 234, 212, 0.45)', ring: 'rgba(56, 189, 248, 0.45)', bands: true },
    },
  },
];

const EVENT_COLORS = ['#f87171', '#fbbf24', '#a78bfa', '#38bdf8', '#34d399', '#fb923c'];

const STAR_LAYERS = [
  { count: 70, parallax: 0.22, size: 1.0, alpha: 0.45, span: 2200 },
  { count: 55, parallax: 0.50, size: 1.5, alpha: 0.65, span: 2400 },
  { count: 35, parallax: 0.82, size: 2.1, alpha: 0.85, span: 2600 },
].map((layer, layerIdx) =>
  Array.from({ length: layer.count }, (_, i) => ({
    x: (((i * 373 + layerIdx * 911) % layer.span) + layer.span) % layer.span - layer.span / 2,
    y: (((i * 617 + layerIdx * 433) % layer.span) + layer.span) % layer.span - layer.span / 2,
    r: layer.size + ((i % 3) === 0 ? 0.4 : 0),
    a: layer.alpha * (0.65 + (i % 4) * 0.1),
    parallax: layer.parallax,
    colorIdx: (i + layerIdx) % 3,
    twinkleOffset: i * 0.7,
  }))
);

function modWrap(val, span) {
  const half = span / 2;
  return ((((val + half) % span) + span) % span) - half;
}

export function getEscortPos(index) {
  const a = s.ship.angle;
  const fx = Math.cos(a);
  const fy = Math.sin(a);
  const rx = -fy;
  const ry = fx;
  if (s.formation === 'line') {
    const back = 42 * index;
    return { x: s.ship.x - fx * back, y: s.ship.y - fy * back };
  }
  const side = index % 2 === 1 ? -1 : 1;
  return {
    x: s.ship.x - fx * 34 + rx * (34 * side),
    y: s.ship.y - fy * 34 + ry * (34 * side),
  };
}

function drawBackground(ctx, w, h, t, theme) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, theme.skyTop);
  bg.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Parallax nebula clouds
  const nebSpots = [
    { x: -240, y: -180, r: 320, c: theme.nebula[0], p: 0.15 },
    { x: 280, y: 210, r: 360, c: theme.nebula[1], p: 0.18 },
  ];
  for (const n of nebSpots) {
    const sx = w / 2 + modWrap(n.x - s.ship.x * n.p, 1600);
    const sy = h / 2 + modWrap(n.y - s.ship.y * n.p, 1600);
    const g = ctx.createRadialGradient(sx, sy, 10, sx, sy, n.r);
    g.addColorStop(0, n.c);
    g.addColorStop(1, 'rgba(7, 11, 20, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, n.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Three parallax star layers
  for (const layer of STAR_LAYERS) {
    for (const star of layer) {
      const span = 2400;
      const sx = w / 2 + modWrap(star.x - s.ship.x * star.parallax, span);
      const sy = h / 2 + modWrap(star.y - s.ship.y * star.parallax, span);
      if (sx < -4 || sx > w + 4 || sy < -4 || sy > h + 4) continue;
      const twinkle = 0.8 + 0.2 * Math.sin(t * 2.1 + star.twinkleOffset);
      ctx.globalAlpha = star.a * twinkle;
      ctx.fillStyle = theme.starColors[star.colorIdx];
      ctx.beginPath();
      ctx.arc(sx, sy, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function drawSight(ctx, sight, t) {
  ctx.save();
  ctx.translate(sight.x, sight.y);
  ctx.rotate(sight.rot);

  if (sight.kind === 'crystal') {
    ctx.fillStyle = '#1e3a5f';
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -sight.r);
    ctx.lineTo(sight.r * 0.7, -sight.r * 0.2);
    ctx.lineTo(sight.r * 0.45, sight.r);
    ctx.lineTo(-sight.r * 0.65, sight.r * 0.7);
    ctx.lineTo(-sight.r * 0.8, -sight.r * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (sight.kind === 'relay') {
    ctx.strokeStyle = '#94a3b8';
    ctx.fillStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-sight.r * 0.55, -sight.r * 0.25, sight.r * 1.1, sight.r * 0.5);
    ctx.strokeRect(-sight.r * 0.55, -sight.r * 0.25, sight.r * 1.1, sight.r * 0.5);
    ctx.strokeStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(-sight.r, 0);
    ctx.lineTo(sight.r, 0);
    ctx.stroke();
    ctx.fillStyle = Math.sin(t * 3 + sight.seed) > 0 ? '#fbbf24' : '#475569';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (sight.kind === 'ember') {
    ctx.fillStyle = '#3b1d1a';
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const rad = sight.r * (i % 2 === 0 ? 1 : 0.72);
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Classic faceted asteroid
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-sight.r, -sight.r * 0.4);
    ctx.lineTo(0, -sight.r);
    ctx.lineTo(sight.r, -sight.r * 0.2);
    ctx.lineTo(sight.r * 0.7, sight.r);
    ctx.lineTo(-sight.r * 0.6, sight.r * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  if (sight.label) {
    ctx.save();
    ctx.fillStyle = 'rgba(148, 163, 184, 0.75)';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(sight.label, sight.x, sight.y + sight.r + 14);
    ctx.restore();
  }
}

function drawGate(ctx, marker, t) {
  ctx.save();
  ctx.translate(marker.x, marker.y);

  // Outer energy ring
  const pulse = 0.85 + 0.15 * Math.sin(t * 2.5);
  const aura = ctx.createRadialGradient(0, 0, marker.r * 0.3, 0, 0, marker.r * 1.25);
  aura.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
  aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, marker.r * 1.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, marker.r, 0, Math.PI * 2);
  ctx.stroke();

  // Rotating segmented inner ring
  ctx.save();
  ctx.rotate(t * 0.8);
  ctx.strokeStyle = `rgba(125, 211, 252, ${0.45 * pulse})`;
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.arc(0, 0, marker.r - 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const destName = sectors[marker.to]?.name || 'Next Sector';
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(marker.name, 0, marker.r + 16);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = '10px sans-serif';
  ctx.fillText(`→ ${destName}`, 0, marker.r + 29);
  ctx.restore();
}

function drawPlanet(ctx, marker, style) {
  ctx.save();
  ctx.translate(marker.x, marker.y);

  // Back half of ring if ringed
  if (style.ring) {
    ctx.strokeStyle = style.ring;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, marker.r + 18, 12, -0.28, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  // Atmospheric glow
  const glow = ctx.createRadialGradient(0, 0, marker.r * 0.75, 0, 0, marker.r + 12);
  glow.addColorStop(0, style.rim);
  glow.addColorStop(1, 'rgba(7, 11, 20, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, marker.r + 12, 0, Math.PI * 2);
  ctx.fill();

  // Shaded sphere
  const grad = ctx.createRadialGradient(-marker.r * 0.3, -marker.r * 0.3, marker.r * 0.12, 0, 0, marker.r);
  grad.addColorStop(0, style.core);
  grad.addColorStop(0.65, style.mid);
  grad.addColorStop(1, '#090e1a');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, marker.r, 0, Math.PI * 2);
  ctx.fill();

  // Subtle surface bands clipped to planet
  if (style.bands) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, marker.r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(-marker.r, -marker.r * 0.35, marker.r * 2, marker.r * 0.16);
    ctx.fillRect(-marker.r, marker.r * 0.15, marker.r * 2, marker.r * 0.12);
    ctx.restore();
  }

  // Front half of ring if ringed
  if (style.ring) {
    ctx.strokeStyle = style.ring;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, marker.r + 18, 12, -0.28, 0, Math.PI);
    ctx.stroke();
  }

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(marker.name, 0, marker.r + 18);
  ctx.restore();
}

function drawBeacon(ctx, marker, t, color) {
  ctx.save();
  ctx.translate(marker.x, marker.y);
  const pulse = 1 + 0.12 * Math.sin(t * 3.5);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, marker.r * pulse, 0, Math.PI * 2);
  ctx.stroke();

  if (marker.type === 'patrol' || marker.type === 'skirmish') {
    ctx.rotate(t * 0.7);
    ctx.beginPath();
    ctx.moveTo(0, -marker.r * 0.55);
    ctx.lineTo(marker.r * 0.45, 0);
    ctx.lineTo(0, marker.r * 0.55);
    ctx.lineTo(-marker.r * 0.45, 0);
    ctx.closePath();
    ctx.stroke();
  } else {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.save();
  ctx.fillStyle = color;
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(marker.name, marker.x, marker.y + marker.r + 14);
  ctx.restore();
}

function drawEscortSprite(ctx, index, thrusting) {
  const pos = getEscortPos(index);
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.rotate(s.ship.angle);

  if (thrusting) {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-9, -3);
    ctx.lineTo(-17 - Math.random() * 4, 0);
    ctx.lineTo(-9, 3);
    ctx.closePath();
    ctx.fill();
  }

  // Twin-wing escort corvette
  ctx.fillStyle = '#34d399';
  ctx.strokeStyle = '#a7f3d0';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(13, 0);
  ctx.lineTo(-4, -8);
  ctx.lineTo(-10, -6);
  ctx.lineTo(-7, 0);
  ctx.lineTo(-10, 6);
  ctx.lineTo(-4, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Canopy
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(3, 0, 3.5, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFlagshipSprite(ctx, thrusting) {
  ctx.save();
  ctx.translate(s.ship.x, s.ship.y);
  ctx.rotate(s.ship.angle);

  if (thrusting) {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-12, -5);
    ctx.lineTo(-26 - Math.random() * 7, 0);
    ctx.lineTo(-12, 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.moveTo(-12, -2.2);
    ctx.lineTo(-19 - Math.random() * 4, 0);
    ctx.lineTo(-12, 2.2);
    ctx.closePath();
    ctx.fill();
  }

  // Main hull + swept wings
  ctx.fillStyle = '#38bdf8';
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(4, -6);
  ctx.lineTo(-12, -13);
  ctx.lineTo(-15, -7);
  ctx.lineTo(-9, 0);
  ctx.lineTo(-15, 7);
  ctx.lineTo(-12, 13);
  ctx.lineTo(4, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cockpit canopy
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(5, 0, 5, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEdgeGuidance(ctx, w, h, markers) {
  const minX = 34;
  const maxX = w - 34;
  const minY = 118;
  const maxY = h - 178;
  const labels = [];

  for (const m of markers) {
    if (m.type === 'event' && s.cleared[m.id]) continue;
    if ((m.type === 'patrol' || m.type === 'skirmish') && s.cleared[m.id]) continue;

    const sx = w / 2 + (m.x - s.ship.x);
    const sy = h / 2 + (m.y - s.ship.y);
    if (sx >= 18 && sx <= w - 18 && sy >= 96 && sy <= h - 150) continue;

    const dx = m.x - s.ship.x;
    const dy = m.y - s.ship.y;
    const dist = Math.hypot(dx, dy) || 1;
    const angle = Math.atan2(dy, dx);

    const cx = w / 2;
    const cy = h / 2;
    const tx = dx > 0 ? (maxX - cx) / dx : dx < 0 ? (minX - cx) / dx : Infinity;
    const ty = dy > 0 ? (maxY - cy) / dy : dy < 0 ? (minY - cy) / dy : Infinity;
    const scale = Math.min(Math.abs(tx), Math.abs(ty));
    const ix = Math.max(minX, Math.min(maxX, cx + dx * scale));
    const iy = Math.max(minY, Math.min(maxY, cy + dy * scale));

    let color = '#94a3b8';
    if (m.type === 'planet') color = '#34d399';
    else if (m.type === 'gate') color = '#38bdf8';
    else if (m.type === 'patrol') color = '#fbbf24';
    else if (m.type === 'skirmish') color = '#f87171';
    else if (m.type === 'event') color = '#c4b5fd';

    ctx.save();
    ctx.translate(ix, iy);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-5, -5);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = color;
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = ix > w * 0.68 ? 'right' : ix < w * 0.32 ? 'left' : 'center';
    const labelX = ix > w * 0.68 ? ix - 11 : ix < w * 0.32 ? ix + 11 : ix;
    let labelY = iy < minY + 14 ? iy + 16 : iy - 10;
    const shortName = m.name.replace('Jump Gate · ', 'Gate ').replace(' Beacon', '');
    const label = `${shortName} ${Math.round(dist)}m`;
    const width = ctx.measureText(label).width;
    const left = labelX - (ctx.textAlign === 'right' ? width : ctx.textAlign === 'center' ? width / 2 : 0);
    const right = left + width;
    while (labels.some(box => left < box.right + 4 && right > box.left - 4 && Math.abs(labelY - box.y) < 13)) {
      labelY += iy < cy ? 14 : -14;
    }
    labels.push({ left, right, y: labelY });
    ctx.fillText(label, labelX, labelY);
    ctx.restore();
  }
}

export function drawSector(ctx, w, h, t, runtime) {
  const sectorIdx = Math.max(0, Math.min(2, s.sector || 0));
  const theme = SECTOR_THEMES[sectorIdx];
  const sector = sectors[sectorIdx];

  drawBackground(ctx, w, h, t, theme);

  const cx = w / 2 - s.ship.x;
  const cy = h / 2 - s.ship.y;

  ctx.save();
  ctx.translate(cx, cy);

  for (const sight of runtime.sights) {
    drawSight(ctx, sight, t);
  }

  let approachingGate = null;
  for (const m of sector.markers) {
    if (m.type === 'gate') {
      drawGate(ctx, m, t);
      if (Math.hypot(s.ship.x - m.x, s.ship.y - m.y) < m.r + 75) {
        approachingGate = m;
      }
    } else if (m.type === 'planet') {
      const pStyle = theme.planets[m.id] || { core: '#38bdf8', mid: '#1e3a8a', rim: 'rgba(56,189,248,0.4)', ring: null, bands: false };
      drawPlanet(ctx, m, pStyle);
    } else if (m.type === 'event') {
      if (s.cleared[m.id]) continue;
      const idx = Number(m.id.slice(-1)) || 0;
      drawBeacon(ctx, m, t, EVENT_COLORS[idx % EVENT_COLORS.length]);
    } else if (m.type === 'patrol') {
      if (!s.cleared[m.id]) drawBeacon(ctx, m, t, '#fbbf24');
    } else if (m.type === 'skirmish') {
      if (!s.cleared[m.id]) drawBeacon(ctx, m, t, '#f87171');
    }
  }

  // Plasma particles
  for (const pt of runtime.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Escorts & flagship
  for (let i = 1; i < s.fleet.length; i += 1) {
    drawEscortSprite(ctx, i, runtime.thrusting);
  }
  drawFlagshipSprite(ctx, runtime.thrusting);

  // Plasma bolts
  for (const b of runtime.bullets) {
    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.beginPath();
    ctx.arc(b.x, b.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(b.x, b.y, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();

  drawEdgeGuidance(ctx, w, h, sector.markers);

  if (approachingGate) {
    const dest = sectors[approachingGate.to]?.name || 'Next Sector';
    ctx.save();
    ctx.fillStyle = 'rgba(18, 29, 51, 0.88)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    const boxW = 248;
    const boxH = 30;
    const bx = w / 2 - boxW / 2;
    const hud = document.getElementById('hud');
    const by = hud.offsetTop + hud.offsetHeight + 8;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`JUMP GATE READY → ${dest.toUpperCase()}`, w / 2, by + 19);
    ctx.restore();
  }
}

export function drawScanner(sctx) {
  if (!sctx) return;
  const sectorIdx = Math.max(0, Math.min(2, s.sector || 0));
  const sector = sectors[sectorIdx];
  const theme = SECTOR_THEMES[sectorIdx];

  sctx.clearRect(0, 0, 72, 72);
  sctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  sctx.lineWidth = 1;
  sctx.beginPath();
  sctx.arc(36, 36, 22, 0, Math.PI * 2);
  sctx.stroke();

  const scale = 32 / 720;
  const drawDot = (wx, wy, color, size) => {
    const dx = (wx - s.ship.x) * scale;
    const dy = (wy - s.ship.y) * scale;
    const d = Math.hypot(dx, dy);
    const cx = d > 31 ? 36 + (dx / d) * 31 : 36 + dx;
    const cy = d > 31 ? 36 + (dy / d) * 31 : 36 + dy;
    sctx.fillStyle = color;
    sctx.beginPath();
    sctx.arc(cx, cy, size, 0, Math.PI * 2);
    sctx.fill();
  };

  for (const m of sector.markers) {
    if (m.type === 'planet') {
      const pStyle = theme.planets[m.id];
      drawDot(m.x, m.y, pStyle ? pStyle.core : '#34d399', 3);
    } else if (m.type === 'gate') {
      drawDot(m.x, m.y, '#e2e8f0', 2.4);
    } else if (m.type === 'patrol' && !s.cleared[m.id]) {
      drawDot(m.x, m.y, '#fbbf24', 2.2);
    } else if (m.type === 'skirmish' && !s.cleared[m.id]) {
      drawDot(m.x, m.y, '#f87171', 2.2);
    } else if (m.type === 'event' && !s.cleared[m.id]) {
      const idx = Number(m.id.slice(-1)) || 0;
      drawDot(m.x, m.y, EVENT_COLORS[idx % EVENT_COLORS.length], 1.8);
    }
  }

  sctx.fillStyle = '#ffffff';
  sctx.beginPath();
  sctx.arc(36, 36, 2.5, 0, Math.PI * 2);
  sctx.fill();
}
