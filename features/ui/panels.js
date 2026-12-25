import { s } from '../../shared/state.js';
import { offers } from '../charter/index.js';
import { esc } from './cards.js';

export function fleetPanel() {
  const rows = s.fleet.map((ship, i) => `<div class="ship-row"><div><strong>${esc(ship.name)}${i === 0 ? ' · Flagship' : ''}</strong><div class="ship-stats">Hull ${ship.hull}/${ship.maxHull} · Shield ${Math.round(ship.shield)}/${ship.maxShield} · Guns ${ship.guns}</div></div></div>`).join('');
  return `<div class="card-box"><div class="card-title">Active Squadron (Fleet ${s.fleet.length}/3)</div>${rows}<button id="btn-toggle-formation" class="btn btn-primary">Formation: ${esc(s.formation)} · Change</button></div>`;
}
export function servicesPanel(planetId) {
  const list = offers(planetId);
  const items = list.map((o) => `<button class="btn" data-offer="${esc(o.id)}" ${o.blocked ? 'disabled' : ''}><span>${esc(o.label)}</span>${o.blocked ? `<span class="gate-tag">${esc(o.blocked)}</span>` : ''}</button>`).join('');
  return `<div class="card-box"><div class="card-title">Port Services &amp; Charter Board</div><p class="card-prose">Repairs, refits, and contract postings are handled at this dock. A completed objective must be turned in at its named port.</p><div class="choice-list">${items || '<p class="card-prose">No services are posted here.</p>'}</div></div>`;
}
export function logPanel() {
  const entries = s.log.slice().reverse().map((entry) => `<div class="log-entry"><div class="log-tag">${esc(entry.tag)}</div>${esc(entry.text)}</div>`).join('');
  const contracts = s.contracts.map((c) => `<div class="log-entry"><div class="log-tag">${esc(c.status)} · Charter</div>${esc(c.title)} — ${esc(c.summary)}</div>`).join('');
  return `<div class="card-box"><div class="card-title">Captain's Log</div>${contracts}${entries || 'No entries yet.'}</div>`;
}
export function howtoPanel() {
  return `<div class="card-box"><div class="card-title">How to Play</div><p class="card-prose">Drag the joystick to steer and thrust; release to coast. LAND docks at a nearby planet or opens an event and battle prompt. Choose a reply on each story card, then Continue. Gated choices show the credits or Glory they need. The Fleet panel lists your squadron and formation. Shipyards sell escorts and upgrades; repair docks restore damaged hulls for Credits. Fly into east or west jump gates to change sectors and return through the opposite gate. Tap an enemy in battle to target it; FIRE launches a coordinated volley and Retreat exits with damage intact. Honour three charter contracts and earn 800 trade or bounty Credits for the Charter.</p></div>`;
}
