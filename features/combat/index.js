import { s, apply, save } from '../../shared/state.js';
import { emit } from '../../shared/events.js';
import { drawBattle } from './render.js';

let battle = null;
let sequence = 0;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const alive = (ship) => ship?.hull > 0;

function makeActor(id, side, x, y, hull, shield, guns, fleetIndex = -1) {
  return { id, side, x, y, hull, maxHull: hull, shield, maxShield: shield, guns,
    fleetIndex, cooldown: Math.random() * 0.35, disabled: false, hit: 0, flash: 0 };
}

function syncFleet() {
  if (!battle) return;
  battle.player.forEach((actor) => {
    if (actor.fleetIndex < 0) return;
    const ship = s.fleet[actor.fleetIndex];
    if (!ship) return;
    ship.hull = Math.max(0, Math.round(actor.hull));
    ship.shield = Math.max(0, Math.round(actor.shield));
    actor.disabled = ship.hull <= 0;
  });
}

export function start(type = 'skirmish') {
  const patrol = type === 'patrol';
  const key = `${patrol ? 'patrol' : 'skirmish'}${s.sector}`;
  if (battle || s.cleared[key]) return false;
  sequence += 1;
  const player = s.fleet.map((ship, i) => {
    const wedge = s.formation !== 'line';
    const offsets = wedge ? [[0, 0], [-48, 54], [48, 54]] : [[0, 0], [-64, 0], [64, 0]];
    const [x, y] = offsets[i] || [0, 0];
    const actor = makeActor(`player-${i}`, 'player', x, y, ship.hull, ship.shield, ship.guns, i);
    actor.maxHull = ship.maxHull;
    actor.maxShield = ship.maxShield;
    return actor;
  });
  const enemies = patrol
    ? [makeActor('raider-1', 'enemy', -100, -130, 110, 30, 11), makeActor('raider-2', 'enemy', 105, -145, 110, 30, 11), makeActor('raider-3', 'enemy', 0, -176, 125, 35, 12)]
    : [makeActor('raider-1', 'enemy', -94, -120, 72, 18, 8), makeActor('raider-2', 'enemy', 94, -135, 72, 18, 8)];
  const allies = patrol
    ? [makeActor('patrol-1', 'ally', -155, 110, 125, 40, 15), makeActor('patrol-2', 'ally', 155, 112, 125, 40, 15)]
    : [];
  battle = { id: sequence, type: patrol ? 'patrol' : 'skirmish', key, player, enemies, allies,
    beams: [], sparks: [], selected: 0, elapsed: 0, burstCooldown: 0, ending: false, paid: false };
  emit('sfx', 'battle');
  return true;
}

export function clearBattle() {
  battle = null;
}

function damage(target, amount, from) {
  if (!target || !alive(target)) return;
  const absorbed = Math.min(target.shield, amount);
  target.shield -= absorbed;
  const hullDamage = amount - absorbed;
  target.hull = Math.max(0, target.hull - hullDamage);
  if (!alive(target) && target === battle.enemies[battle.selected]) {
    battle.selected = battle.enemies.findIndex(alive);
  }
  target.hit = 0.16;
  target.flash = 1;
  battle.beams.push({ x1: from.x, y1: from.y, x2: target.x, y2: target.y,
    color: from.side === 'enemy' ? '#f87171' : '#38bdf8', ttl: 0.13 });
  if (hullDamage > 0 && Math.random() < 0.5) battle.sparks.push({ x: target.x, y: target.y, ttl: 0.45, seed: Math.random() * 10 });
  if (target.fleetIndex >= 0) syncFleet();
}

function shoot(actor, target, dt, multiplier = 1) {
  if (!alive(actor) || !alive(target)) return;
  actor.cooldown -= dt;
  if (actor.cooldown > 0) return;
  actor.cooldown = Math.max(0.35, 1.1 - actor.guns * 0.018);
  damage(target, actor.guns * 0.58 * multiplier, actor);
  emit('sfx', 'laser');
}

function nearest(from, candidates) {
  return candidates.filter(alive).sort((a, b) => ((a.x - from.x) ** 2 + (a.y - from.y) ** 2) - ((b.x - from.x) ** 2 + (b.y - from.y) ** 2))[0];
}

function finish(won, retreated = false) {
  if (!battle) return null;
  const current = battle;
  syncFleet();
  battle = null;
  save();
  if (retreated) return { title: 'Retreat', text: 'Your ships break contact and drift clear of the engagement. Hull and shield damage remain; the raider wing is still out there.', delta: {} };
  if (!won) return { title: 'Fleet disabled', text: 'Your flagship is crippled. The battle is lost, and the fleet keeps the damage it took.', delta: {} };
  if (current.paid || s.cleared[current.key]) return { title: 'Engagement won', text: 'The raiders scatter. This engagement has already been recorded.', delta: {} };
  current.paid = true;
  s.cleared[current.key] = true;
  const credits = current.type === 'patrol' ? 180 : 90;
  const glory = current.type === 'patrol' ? 10 : 6;
  const delta = apply({ credits, glory, earned: credits });
  s.log.push({ tag: 'Bounty', text: `${current.type === 'patrol' ? 'Patrol wing' : 'Raider pair'} defeated · ${delta.credits} credits and ${delta.glory} Glory paid.`, key: `combat-${current.key}` });
  if (s.log.length > 500) s.log.splice(0, s.log.length - 500);
  save();
  emit('toast', `Bounty paid: ${delta.credits} credits`);
  return { title: 'Raiders driven off', text: `The last raider breaks away. Your fleet holds formation and the sector patrol confirms the kill. Bounty and recognition are logged.`, delta };
}

export function tick(dt) {
  if (!battle) return null;
  const step = clamp(Number(dt) || 0, 0, 0.1);
  battle.elapsed += step;
  battle.burstCooldown = Math.max(0, battle.burstCooldown - step);
  battle.player.forEach((actor, index) => {
    if (!alive(actor)) return;
    actor.x += (index === 0 ? 0 : (index % 2 ? -1 : 1) * 2) * step;
    shoot(actor, nearest(actor, battle.enemies), step);
  });
  battle.allies.forEach((actor) => shoot(actor, nearest(actor, battle.enemies), step));
  const friendTargets = [...battle.player.filter(alive), ...battle.allies.filter(alive)];
  battle.enemies.forEach((actor) => shoot(actor, nearest(actor, friendTargets), step));
  [...battle.player, ...battle.enemies, ...battle.allies].forEach((actor) => {
    actor.hit = Math.max(0, actor.hit - step);
    actor.flash = Math.max(0, actor.flash - step * 4);
  });
  battle.beams = battle.beams.filter((beam) => (beam.ttl -= step) > 0);
  battle.sparks = battle.sparks.filter((spark) => (spark.ttl -= step) > 0);
  if (battle.enemies.every((actor) => !alive(actor))) return finish(true);
  if (!alive(battle.player[0])) return finish(false);
  return null;
}

export function draw(ctx, w, h, t) {
  if (battle) drawBattle(ctx, w, h, t, battle);
}

export function target(sx, sy) {
  if (!battle) return null;
  const actor = battle.enemies.filter(alive).sort((a, b) => Math.hypot(a.x - sx, a.y - sy) - Math.hypot(b.x - sx, b.y - sy))[0];
  if (actor && Math.hypot(actor.x - sx, actor.y - sy) < 68) battle.selected = battle.enemies.indexOf(actor);
  return battle.enemies[battle.selected] || null;
}

export function fire() {
  if (!battle || battle.burstCooldown > 0) return false;
  const targetActor = battle.enemies[battle.selected];
  if (!alive(targetActor)) return false;
  battle.player.filter(alive).forEach((actor) => damage(targetActor, actor.guns * 1.25, actor));
  battle.burstCooldown = 1.25;
  emit('sfx', 'burst');
  return true;
}

export function retreat() {
  if (!battle) return null;
  return finish(false, true);
}

export function enemies() {
  if (!battle) return [];
  return battle.enemies.filter(alive).map((actor) => ({ hull: Math.max(0, Math.round(actor.hull)), maxHull: actor.maxHull, x: actor.x, y: actor.y, id: actor.id }));
}
