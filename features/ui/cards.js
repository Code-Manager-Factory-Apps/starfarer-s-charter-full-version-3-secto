import { s } from '../../shared/state.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export { esc };
export function renderStory(card, onReply) {
  const delayed = card.echo && s.log.some((entry) => entry.key === card.echo.key) ? `<div class="delayed-banner">${esc(card.echo.prose)}</div>` : '';
  const choices = card.replies.map((reply, index) => {
    const needs = reply.needs || {};
    const blocked = (needs.credits && s.credits < needs.credits) || (needs.glory && s.glory < needs.glory);
    const req = needs.credits ? `Needs Credits ${needs.credits}` : needs.glory ? `Needs Glory ${needs.glory}` : '';
    return `<button class="btn choice-btn" data-reply="${index}" ${blocked ? 'disabled' : ''}><span>${esc(reply.label)}</span>${blocked ? `<span class="gate-tag">${esc(req)}</span>` : ''}</button>`;
  }).join('');
  return `<div class="card-box">${delayed}<div class="card-title">${esc(card.title)}</div><p class="card-prose">${esc(card.prose)}</p><div class="choice-list">${choices}</div></div>`;
}
export function renderResult(result, next) {
  const labels = { credits: 'Credits', glory: 'Glory', hull: 'Hull', shield: 'Shield', earned: 'Trade/Bounty' };
  const pills = Object.entries(result.delta || {}).filter(([,v]) => v).map(([k,v]) => `<span class="delta-pill ${v > 0 ? 'delta-pos' : 'delta-neg'}">${v > 0 ? '+' : ''}${v} ${labels[k] || esc(k)}</span>`).join('');
  return `<div class="card-box"><div class="card-title">${esc(result.title)}</div><p class="card-prose">${esc(result.text)}</p>${pills ? `<div class="delta-grid">${pills}</div>` : ''}<button id="continue" class="btn btn-primary" data-next="${esc(next || '')}" type="button">Continue</button></div>`;
}
export function renderEnding(ending, result) {
  return `<div class="card-box"><div class="card-title">${esc(ending === 'granted' ? 'Charter Granted' : ending === 'lost' ? 'Lost in the Lanes' : ending === 'rich' ? 'Retired Rich' : 'Charter Review')}</div><p class="card-prose">${esc(result.text)}</p><div class="delayed-banner">What decided it: ${esc(result.reason)}</div>${ending === 'lost' || ending === 'rich' ? '' : `<button id="continue" class="btn btn-primary" data-ending="${esc(ending)}">${ending === 'granted' ? 'Continue chartering' : 'Continue'}</button>`}<button id="ending-new" class="btn btn-danger">New Game</button></div>`;
}
