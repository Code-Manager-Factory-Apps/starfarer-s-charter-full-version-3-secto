import { sectors } from '../../shared/constants.js';
import { s, save } from '../../shared/state.js';
import { emit } from '../../shared/events.js';
import { drawSector, drawScanner, getEscortPos } from './render.js';

const WORLD_RADIUS = 740;
const TURN_SPEED = Math.PI;
const BASE_ACCEL = 230;
const BASE_MAX_SPEED = 240;
const MAX_NUB = 46;

const SECTOR_SIGHTS = [
  [
    { kind: 'crystal', label: 'Ice Prism', x: -210, y: -120, vx: 6, vy: 4, r: 16, rot: 0.4, seed: 1 },
    { kind: 'asteroid', label: 'Iron Drift', x: 140, y: -320, vx: -5, vy: 6, r: 20, rot: 1.2, seed: 2 },
    { kind: 'relay', label: 'Old Buoy', x: -340, y: 170, vx: 4, vy: -5, r: 15, rot: 0.8, seed: 3 },
    { kind: 'asteroid', label: 'Basalt Spur', x: 380, y: 160, vx: -6, vy: -4, r: 18, rot: 2.1, seed: 4 },
  ],
  [
    { kind: 'relay', label: 'Drift Relay', x: -240, y: -90, vx: 7, vy: 3, r: 16, rot: 0.2, seed: 5 },
    { kind: 'crystal', label: 'Amber Shard', x: 220, y: -270, vx: -4, vy: 7, r: 19, rot: 1.7, seed: 6 },
    { kind: 'asteroid', label: 'Veyra Slate', x: -120, y: 270, vx: 5, vy: -6, r: 21, rot: 0.9, seed: 7 },
    { kind: 'crystal', label: 'Quartz Spire', x: 360, y: 80, vx: -6, vy: -5, r: 15, rot: 2.6, seed: 8 },
  ],
  [
    { kind: 'ember', label: 'Cinder Slag', x: -260, y: -140, vx: 6, vy: 5, r: 18, rot: 0.5, seed: 9 },
    { kind: 'ember', label: 'Ember Core', x: 200, y: -310, vx: -7, vy: 4, r: 20, rot: 1.4, seed: 10 },
    { kind: 'relay', label: 'Charred Hull', x: -190, y: 250, vx: 5, vy: -6, r: 16, rot: 2.0, seed: 11 },
    { kind: 'asteroid', label: 'Obsidian Rock', x: 390, y: 140, vx: -5, vy: -5, r: 22, rot: 0.7, seed: 12 },
  ],
];

const stick = { active: false, pointerId: null, dx: 0, dy: 0, mag: 0, angle: 0 };
const keys = {};
const bullets = [];
const particles = [];

let fireCooldown = 0;
let bound = false;
let thrusting = false;
let padEl = null;
let nubEl = null;
let cachedScanner = null;
let cachedScannerCtx = null;

function angleDiff(target, current) {
  let d = target - current;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function updateStickFromClient(clientX, clientY) {
  if (!padEl || !nubEl) return;
  const rect = padEl.getBoundingClientRect();
  const radius = Math.min(rect.width, rect.height) / 2 || 65;
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let vx = clientX - cx;
  let vy = clientY - cy;
  const dist = Math.hypot(vx, vy);
  const clamped = Math.min(dist, MAX_NUB);
  const norm = Math.min(1, dist / radius);
  if (dist > 0.001) {
    vx = (vx / dist) * clamped;
    vy = (vy / dist) * clamped;
  }
  nubEl.style.transform = `translate(${vx.toFixed(1)}px, ${vy.toFixed(1)}px)`;
  stick.dx = vx;
  stick.dy = vy;
  if (norm < 0.10) {
    stick.mag = 0;
  } else {
    stick.mag = Math.min(1, (norm - 0.10) / 0.75);
    stick.angle = Math.atan2(vy, vx);
  }
}

function resetStick() {
  stick.active = false;
  stick.pointerId = null;
  stick.dx = 0;
  stick.dy = 0;
  stick.mag = 0;
  if (nubEl) nubEl.style.transform = 'translate(0px, 0px)';
}

export function clearInput() {
  Object.keys(keys).forEach((k) => delete keys[k]);
  resetStick();
  thrusting = false;
}

export function bind() {
  if (bound || typeof document === 'undefined') return;
  bound = true;

  padEl = document.getElementById('joystick-pad');
  nubEl = document.getElementById('joystick-nub');

  if (padEl) {
    padEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      emit('sfx', 'unlock');
      stick.active = true;
      stick.pointerId = e.pointerId;
      if (padEl.setPointerCapture) {
        try { padEl.setPointerCapture(e.pointerId); } catch {}
      }
      updateStickFromClient(e.clientX, e.clientY);
    });

    padEl.addEventListener('pointermove', (e) => {
      if (!stick.active || e.pointerId !== stick.pointerId) return;
      e.preventDefault();
      updateStickFromClient(e.clientX, e.clientY);
    });

    padEl.addEventListener('pointerup', (e) => {
      if (e.pointerId !== stick.pointerId) return;
      resetStick();
    });

    padEl.addEventListener('pointercancel', resetStick);
  }

  window.addEventListener('blur', clearInput);
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });
}

export function fire() {
  if (fireCooldown > 0) return;
  fireCooldown = 0.24;
  emit('sfx', 'laser');

  const aim = s.ship.angle;
  bullets.push({
    x: s.ship.x + Math.cos(aim) * 18,
    y: s.ship.y + Math.sin(aim) * 18,
    vx: Math.cos(aim) * 480,
    vy: Math.sin(aim) * 480,
    life: 1.1,
  });

  for (let i = 1; i < s.fleet.length; i += 1) {
    const pos = getEscortPos(i);
    bullets.push({
      x: pos.x + Math.cos(aim) * 12,
      y: pos.y + Math.sin(aim) * 12,
      vx: Math.cos(aim) * 460,
      vy: Math.sin(aim) * 460,
      life: 1.0,
    });
  }
}

export function near() {
  const sector = sectors[s.sector] || sectors[0];
  let best = null;
  let bestDist = Infinity;

  for (const m of sector.markers) {
    let range = 0;
    if (m.type === 'planet') {
      range = m.r + 48;
    } else if (m.type === 'event') {
      if (s.cleared[m.id]) continue;
      range = m.r + 18;
    } else if (m.type === 'patrol' || m.type === 'skirmish') {
      if (s.cleared[m.id]) continue;
      range = m.r + 24;
    } else {
      continue;
    }

    const d = Math.hypot(s.ship.x - m.x, s.ship.y - m.y);
    if (d < range && d < bestDist) {
      best = m;
      bestDist = d;
    }
  }
  return best;
}

export function step(dt) {
  const stepDt = Math.min(0.05, Math.max(0, Number(dt) || 0));
  if (fireCooldown > 0) fireCooldown = Math.max(0, fireCooldown - stepDt);

  const sectorIdx = Math.max(0, Math.min(2, s.sector || 0));
  const sights = SECTOR_SIGHTS[sectorIdx];
  for (const sight of sights) {
    sight.x += sight.vx * stepDt;
    sight.y += sight.vy * stepDt;
    sight.rot += stepDt * 0.35;
    if (sight.x > WORLD_RADIUS) sight.x = -WORLD_RADIUS;
    if (sight.x < -WORLD_RADIUS) sight.x = WORLD_RADIUS;
    if (sight.y > WORLD_RADIUS) sight.y = -WORLD_RADIUS;
    if (sight.y < -WORLD_RADIUS) sight.y = WORLD_RADIUS;
  }

  for (let i = bullets.length - 1; i >= 0; i -= 1) {
    const b = bullets[i];
    b.x += b.vx * stepDt;
    b.y += b.vy * stepDt;
    b.life -= stepDt;
    if (b.life <= 0) bullets.splice(i, 1);
  }

  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const pt = particles[i];
    pt.x += pt.vx * stepDt;
    pt.y += pt.vy * stepDt;
    pt.life -= stepDt;
    if (pt.life <= 0) particles.splice(i, 1);
  }

  // Steering & thrust (only joystick pad or keyboard)
  let thrust = stick.mag;
  let turnRate = 0;
  if (keys.ArrowLeft || keys.KeyA) turnRate -= TURN_SPEED;
  if (keys.ArrowRight || keys.KeyD) turnRate += TURN_SPEED;
  if (keys.ArrowUp || keys.KeyW) thrust = 1;

  if (stick.mag > 0) {
    const diff = angleDiff(stick.angle, s.ship.angle);
    const turn = Math.sign(diff) * Math.min(Math.abs(diff), TURN_SPEED * stepDt);
    s.ship.angle += turn;
  } else if (turnRate !== 0) {
    s.ship.angle += turnRate * stepDt;
  }

  const engineVal = Number(s.fleet[0]?.engine) || 0;
  const engineMult = 1 + (engineVal >= 5 ? engineVal * 0.01 : engineVal * 0.15);
  const accel = BASE_ACCEL * engineMult;
  const maxSpeed = BASE_MAX_SPEED * engineMult;

  thrusting = thrust > 0;
  if (thrusting) {
    s.ship.vx += Math.cos(s.ship.angle) * accel * thrust * stepDt;
    s.ship.vy += Math.sin(s.ship.angle) * accel * thrust * stepDt;
    if (particles.length < 48) {
      const backX = s.ship.x - Math.cos(s.ship.angle) * 14;
      const backY = s.ship.y - Math.sin(s.ship.angle) * 14;
      particles.push({
        x: backX + (Math.random() - 0.5) * 4,
        y: backY + (Math.random() - 0.5) * 4,
        vx: -Math.cos(s.ship.angle) * (45 + Math.random() * 35),
        vy: -Math.sin(s.ship.angle) * (45 + Math.random() * 35),
        r: 1.6 + Math.random() * 1.4,
        life: 0.25,
        maxLife: 0.25,
        color: Math.random() > 0.35 ? '#38bdf8' : '#fbbf24',
      });
    }
  }

  // Gentle space drag so release glides smoothly
  const drag = Math.pow(0.985, stepDt * 60);
  s.ship.vx *= drag;
  s.ship.vy *= drag;

  const speed = Math.hypot(s.ship.vx, s.ship.vy);
  if (speed > maxSpeed) {
    s.ship.vx = (s.ship.vx / speed) * maxSpeed;
    s.ship.vy = (s.ship.vy / speed) * maxSpeed;
  }

  s.ship.x += s.ship.vx * stepDt;
  s.ship.y += s.ship.vy * stepDt;

  const distFromCenter = Math.hypot(s.ship.x, s.ship.y);
  if (distFromCenter > WORLD_RADIUS) {
    s.ship.x *= WORLD_RADIUS / distFromCenter;
    s.ship.y *= WORLD_RADIUS / distFromCenter;
  }

  // Passive shield regen in flight
  const flagship = s.fleet[0];
  if (flagship && flagship.shield < flagship.maxShield) {
    flagship.shield = Math.min(flagship.maxShield, flagship.shield + 3 * stepDt);
  }

  // Two-way gate transition: crossing a gate jumps and arrives clear of the reverse gate
  const sector = sectors[sectorIdx];
  for (const m of sector.markers) {
    if (m.type !== 'gate') continue;
    if (Math.hypot(s.ship.x - m.x, s.ship.y - m.y) < m.r) {
      s.sector = m.to;
      s.ship.x = m.x > 0 ? -500 : 500;
      s.ship.y = 0;
      s.ship.vx = 0;
      s.ship.vy = 0;
      s.ship.angle = m.x > 0 ? 0 : Math.PI;
      bullets.length = 0;
      particles.length = 0;
      save();
      emit('sfx', 'jump');
      emit('toast', `Arrived in ${sectors[s.sector].name}`);
      return;
    }
  }
}

export function draw(ctx, w, h, t) {
  const sectorIdx = Math.max(0, Math.min(2, s.sector || 0));
  drawSector(ctx, w, h, t, {
    sights: SECTOR_SIGHTS[sectorIdx],
    bullets,
    particles,
    thrusting,
  });

  if (typeof document !== 'undefined') {
    const scannerEl = document.getElementById('scanner');
    if (scannerEl && scannerEl !== cachedScanner) {
      cachedScanner = scannerEl;
      cachedScannerCtx = scannerEl.getContext('2d');
    }
    if (cachedScannerCtx) {
      drawScanner(cachedScannerCtx);
    }
  }
}
