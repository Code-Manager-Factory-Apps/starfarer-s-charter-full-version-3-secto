import { s, save, reset, apply } from '../../shared/state.js';
import { sectors, rank } from '../../shared/constants.js';
import { on, emit } from '../../shared/events.js';
import * as flight from '../flight/index.js';
import * as combat from '../combat/index.js';
import * as charter from '../charter/index.js';
import { decks as storyDecks } from '../stories/index.js';
import { decks as frontierDecks } from '../frontier/index.js';
import { sound } from './audio.js';
import { renderStory, renderResult, renderEnding, esc } from './cards.js';
import { fleetPanel, servicesPanel, logPanel, howtoPanel } from './panels.js';

const $ = (id) => document.getElementById(id);
const combinedDecks = { ...storyDecks, ...frontierDecks };
let mode = 'flight'; let activeMarker = null; let battleType = ''; let lastSave = 0; let toastTimer; let ended = false;
const overlays = ['overlay-briefing', 'overlay-card', 'overlay-fleet', 'overlay-menu'];
function show(id) { overlays.forEach((key) => $(key)?.classList.toggle('open', key === id)); flight.clearInput(); }
function modalOpen() { return overlays.some((id) => $(id)?.classList.contains('open')); }
function toast(text) { const el = $('toast'); el.textContent = text; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1900); }
function openCard(title, sub, html) { $('card-overlay-title').textContent = title; $('card-overlay-sub').textContent = sub; $('card-body').innerHTML = html; mode = 'card'; show('overlay-card'); save(); }
function openResult(result, next) { s.pending = { result, next }; save(); openCard(result.title || 'Outcome', 'Decision recorded', renderResult(result, next)); }
function markers() { return sectors[s.sector]?.markers || []; }
function showEnding(verdict) {
  s.pending = null;
  s.ending = verdict;
  if (verdict === 'granted') s.granted = true;
  ended = true;
  $('btn-depart-top').hidden = true;
  openCard(verdict === 'rich' ? 'Retirement' : 'Charter Review', 'A turning point in the lanes', renderEnding(verdict, charter.endings[verdict]));
}
function checkEnding() {
  if (s.ending || mode === 'battle') return;
  const verdict = charter.verdict();
  if (verdict) showEnding(verdict);
}
function newGame() {
  combat.clearBattle();
  $('combat-bar').classList.remove('visible');
  $('menu-subpanel').innerHTML = '';
  $('btn-depart-top').hidden = false;
  activeMarker = null;
  battleType = '';
  reset();
  ended = false;
  mode = 'flight';
  show('overlay-briefing');
}
function makeDelta(reply) { const actual = apply(reply.delta || {}); return actual; }
function showStory(marker, deck, index) {
  const card = deck[index];
  if (!card) { openServices(marker); return; }
  activeMarker = marker;
  $('card-body').innerHTML = renderStory(card);
  $('card-overlay-title').textContent = marker.name;
  $('card-overlay-sub').textContent = `Decision ${index + 1} of ${deck.length}`;
  mode = 'card'; show('overlay-card');
  $('card-body').querySelectorAll('[data-reply]').forEach((button) => button.addEventListener('click', () => {
    const reply = card.replies[Number(button.dataset.reply)]; if (!reply) return;
    if ((reply.needs?.credits && s.credits < reply.needs.credits) || (reply.needs?.glory && s.glory < reply.needs.glory)) return;
    if (reply.flag) { s.flags[reply.flag] = true; s.log.push({ tag: 'Memory', text: reply.note || reply.label, key: reply.flag }); }
    s.progress[marker.id] = index + 1;
    const delta = makeDelta(reply); const result = { title: 'Outcome', text: reply.text, delta };
    if (index + 1 >= deck.length && marker.type !== 'planet') s.cleared[marker.id] = true;
    const finishedDeck = index + 1 >= deck.length;
    const next = marker.type === 'planet' && finishedDeck ? 'port' : marker.type === 'event' && finishedDeck ? 'flight' : marker.id;
    save(); openResult(result, next);
    checkEnding();
  }));
}
function openServices(marker) {
  activeMarker = marker; mode = 'port';
  openCard(`${marker.name} · Port`, 'Services and contract desk', `${servicesPanel(marker.id)}<button id="depart-port" class="btn btn-primary">Depart Orbit</button>`);
  $('depart-port').addEventListener('click', closeCard);
  $('card-body').querySelectorAll('[data-offer]').forEach((button) => button.addEventListener('click', () => {
    if (button.disabled) return;
    const result = charter.buy(marker.id, button.dataset.offer);
    if (!result) { toast('That service is no longer available'); return; }
    save(); openResult(result, 'port'); checkEnding();
  }));
}
function encounter(marker) {
  if (!marker) return;
  activeMarker = marker;
  if (marker.type === 'planet') {
    charter.advance('land', marker.id);
    save();
    const deck = combinedDecks[marker.id] || [];
    if (s.progress[marker.id] >= deck.length && deck.length) { openServices(marker); return; }
    if (!deck.length) { openServices(marker); return; }
    showStory(marker, deck, s.progress[marker.id] || 0); return;
  }
  if (marker.type === 'event') {
    const deck = combinedDecks[marker.id] || [];
    if (deck.length) showStory(marker, deck, s.progress[marker.id] || 0);
    else { s.cleared[marker.id] = true; openCard(marker.name, 'Signal resolved', '<div class="card-box"><p class="card-prose">The signal fades from the scanner.</p><button id="continue" class="btn btn-primary">Continue</button></div>'); }
    return;
  }
  if (marker.type === 'skirmish' || marker.type === 'patrol') {
    if (s.cleared[marker.id]) { toast('This beacon is already cleared'); return; }
    openCard(marker.name, 'Engagement decision', `<div class="card-box"><div class="card-title">${marker.type === 'patrol' ? 'Patrol under fire' : 'Raider wing detected'}</div><p class="card-prose">${marker.type === 'patrol' ? 'A sector patrol is fighting three raiders. Joining puts your fleet under sustained fire; escorts improve the odds.' : 'Two raiders are holding near the beacon. Your flagship can take this pair on, and your fleet will fire together.'}</p><div class="choice-list"><button id="battle-join" class="btn btn-primary">${marker.type === 'patrol' ? 'Join the patrol' : 'Engage raiders'}</button><button id="battle-pass" class="btn">Pass and continue</button></div></div>`);
    $('battle-join').onclick = () => startBattle(marker.type);
    $('battle-pass').onclick = closeCard;
  }
}
function closeCard() { if (ended) return; mode = 'flight'; activeMarker = null; s.pending = null; save(); show(null); }
function startBattle(type) { if (!combat.start(type)) { toast('This beacon is already cleared'); return; } battleType = type; mode = 'battle'; $('combat-status').textContent = type === 'patrol' ? 'Patrol Engagement' : 'Raiders Engaging'; $('combat-bar').classList.add('visible'); show(null); }
function finishBattle(result) { $('combat-bar').classList.remove('visible'); mode = 'flight'; if (result?.title === 'Raiders driven off') charter.advance(battleType, `${battleType}${s.sector}`); openResult(result || { title: 'Battle ended', text: 'Engagement complete.', delta: {} }, 'flight'); checkEnding(); }
function updateHud() {
  const ship = s.fleet[0]; $('hud-sector-name').textContent = sectors[s.sector]?.name || 'Kepler Sector'; $('hud-speed').textContent = `${Math.round(Math.hypot(s.ship.vx, s.ship.vy))} m/s`;
  $('hud-credits').textContent = s.credits; $('hud-glory').textContent = s.glory; $('hud-rank').textContent = rank(s.glory);
  $('hud-hull').textContent = ship?.hull ?? 0; $('hud-shield').textContent = Math.round(ship?.shield ?? 0);
  $('bar-hull').style.width = `${ship ? 100 * ship.hull / ship.maxHull : 0}%`; $('bar-shield').style.width = `${ship ? 100 * ship.shield / ship.maxShield : 0}%`;
  const done = s.contracts.filter((c) => c.status === 'completed').length; $('charter-progress').textContent = `${done}/3 contracts · ${s.earned}/800 Cr`;
  const near = flight.near(); const land = $('btn-land'); land.classList.toggle('ready', Boolean(near)); land.title = near ? `${near.type === 'planet' ? 'Dock' : 'Open'} · ${near.name}` : 'No nearby signal';
  if (mode === 'battle') $('combat-status').textContent = `${battleType === 'patrol' ? 'Patrol' : 'Raider'} · ${combat.enemies().length} hostile contacts`;
}
function drawBattleClick(event) { if (mode !== 'battle') return; const rect = $('space').getBoundingClientRect(); combat.target(event.clientX - rect.left - rect.width / 2, event.clientY - rect.top - rect.height / 2); }
function bind() {
  flight.bind(); on('sfx', sound); on('toast', toast);
  $('btn-start-game').onclick = () => { s.started = true; save(); show(null); mode = 'flight'; sound('unlock'); };
  $('btn-land').onclick = () => { if (!modalOpen() && mode !== 'battle') encounter(flight.near()); };
  $('btn-fire').onclick = () => mode === 'battle' ? combat.fire() : flight.fire(); $('btn-retreat').onclick = () => finishBattle(combat.retreat());
  $('btn-fleet').onclick = () => {
    $('fleet-count-sub').textContent = `Fleet ${s.fleet.length}/3`;
    $('fleet-body').innerHTML = fleetPanel();
    show('overlay-fleet');
  };
  $('fleet-body').onclick = (event) => {
    if (!event.target.closest('#btn-toggle-formation')) return;
    s.formation = s.formation === 'wedge' ? 'line' : 'wedge';
    save();
    $('fleet-body').innerHTML = fleetPanel();
  };
  $('btn-close-fleet').onclick = () => show(null);
  $('btn-menu').onclick = () => {
    const fighting = mode === 'battle';
    $('menu-battle').disabled = fighting || Boolean(s.cleared[`skirmish${s.sector}`]);
    $('menu-review').disabled = fighting || s.granted;
    $('menu-retire').disabled = fighting || s.granted || s.credits < 2500;
    $('menu-retire').textContent = s.granted ? 'Retirement unavailable · Charter granted' : s.credits >= 2500 ? 'Retire Rich' : 'Retire Rich · Needs 2,500 Credits';
    $('menu-sound').textContent = `Sound: ${s.muted ? 'OFF' : 'ON'}`;
    show('overlay-menu');
  };
  $('btn-close-menu').onclick = $('menu-resume').onclick = () => { show(null); $('menu-subpanel').innerHTML = ''; };
  $('menu-sound').onclick = () => { s.muted = !s.muted; save(); $('menu-sound').textContent = `Sound: ${s.muted ? 'OFF' : 'ON'}`; if (!s.muted) sound('click'); };
  $('menu-log').onclick = () => { $('menu-subpanel').innerHTML = logPanel(); };
  $('menu-howto').onclick = () => { $('menu-subpanel').innerHTML = howtoPanel(); };
  $('menu-battle').onclick = () => startBattle('skirmish');
  $('menu-review').onclick = () => {
    if (!s.granted && mode !== 'battle') showEnding(charter.verdict() || 'refused');
  };
  $('menu-retire').onclick = () => {
    if (s.credits >= 2500 && !s.granted && mode !== 'battle') showEnding('rich');
  };
  $('menu-newgame').onclick = () => { $('menu-subpanel').innerHTML = `<div class="card-box"><div class="card-title">Confirm New Charter?</div><p class="card-prose">This resets your fleet, credits, decisions, contracts, and Captain's Log.</p><button id="btn-confirm-reset" class="btn btn-danger">Confirm Reset</button><button id="btn-cancel-reset" class="btn">Cancel</button></div>`; $('btn-confirm-reset').onclick = newGame; $('btn-cancel-reset').onclick = () => { $('menu-subpanel').innerHTML = ''; }; };
  $('btn-depart-top').onclick = closeCard;
  $('card-body').addEventListener('click', (event) => {
    if (event.target.closest('#continue')) {
      if (ended) {
        if (s.ending !== 'granted' && s.ending !== 'refused') return;
        s.ending = null;
        ended = false;
        $('btn-depart-top').hidden = false;
        closeCard();
        return;
      }
      const pending = s.pending; s.pending = null; save();
      if (pending?.next === 'port' && activeMarker) openServices(activeMarker);
      else if (pending?.next && pending.next !== 'flight' && activeMarker) { const deck = combinedDecks[activeMarker.id] || []; showStory(activeMarker, deck, s.progress[activeMarker.id] || 0); }
      else { mode = 'flight'; show(null); }
    }
    if (event.target.closest('#ending-new')) newGame();
  });
  $('space').addEventListener('pointerdown', drawBattleClick);
  window.addEventListener('keydown', (event) => { if (event.code === 'KeyE' && !modalOpen()) $('btn-land').click(); if (event.code === 'KeyF' && !modalOpen()) $('btn-fleet').click(); if (event.code === 'Space' && !modalOpen()) { event.preventDefault(); $('btn-fire').click(); } });
  window.__GAME__ = { getState: () => ({ ...JSON.parse(JSON.stringify(s)), mode, markers: markers().map((m) => ({ ...m })), currentMarkers: markers().map((m) => ({ ...m })) }), setPos: (x, y) => { if (mode !== 'flight') return false; s.ship.x = Number(x) || 0; s.ship.y = Number(y) || 0; s.ship.vx = 0; s.ship.vy = 0; save(); return true; }, getNearPlanet: () => flight.near(), getEnemies: () => combat.enemies() };
}
function frame(dt, t) {
  const canvas = $('space'); const rect = canvas.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) { canvas.width = Math.round(rect.width * dpr); canvas.height = Math.round(rect.height * dpr); }
  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!modalOpen() && mode === 'flight') flight.step(dt);
  if (mode === 'battle' && !modalOpen()) { const result = combat.tick(dt); if (result) finishBattle(result); }
  if (mode === 'battle') combat.draw(ctx, rect.width, rect.height, t); else flight.draw(ctx, rect.width, rect.height, t);
  updateHud();
  if (mode === 'flight' && t - lastSave > 4) { lastSave = t; save(); }
  if (!ended) checkEnding();
}
export function mount() {
  bind();
  charter.reconcileBounties();
  if (s.started && !s.pending && !s.ending) show(null);
  if (s.pending && !s.ending) {
    activeMarker = markers().find((m) => m.id === s.pending.next) || null;
    if (s.pending.next === 'port') {
      activeMarker = markers().filter((m) => m.type === 'planet').sort((a, b) => Math.hypot(s.ship.x - a.x, s.ship.y - a.y) - Math.hypot(s.ship.x - b.x, s.ship.y - b.y))[0] || null;
    }
    openCard(s.pending.result.title, 'Decision recorded', renderResult(s.pending.result, s.pending.next));
  }
  if (s.ending) showEnding(s.ending);
  let last = performance.now();
  const loop = (now) => { const dt = Math.min(.05, (now - last) / 1000); last = now; frame(dt, now / 1000); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  return { frame };
}
