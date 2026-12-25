const SAVE_KEY = 'starfarers-charter-campaign';
const SAVE_VERSION = 1;

function freshState() {
  return {
    sector: 0,
    ship: { x: 0, y: 0, vx: 0, vy: 0, angle: -Math.PI / 2 },
    credits: 150,
    glory: 2,
    earned: 0,
    fleet: [{ name: 'Wayfarer', hull: 100, maxHull: 100, shield: 50, maxShield: 50, guns: 12, engine: 0 }],
    formation: 'wedge',
    flags: {},
    progress: {},
    cleared: {},
    log: [{ tag: 'Launch', text: 'Meridian is clear ahead. The charter lanes begin at the origin.', key: 'launch' }],
    contracts: [],
    granted: false,
    ending: null,
    pending: null,
    muted: false,
    started: false,
  };
}

export const s = freshState();

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const finite = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
const integer = (value, fallback = 0, max = Number.MAX_SAFE_INTEGER) => Math.max(0, Math.min(max, Math.trunc(finite(value, fallback))));

function cleanText(value, fallback = '') {
  return typeof value === 'string' ? value.slice(0, 12000) : fallback;
}

function cloneData(value) {
  if (Array.isArray(value)) return value.map(cloneData);
  if (isRecord(value)) {
    const copy = {};
    Object.entries(value).forEach(([key, item]) => {
      if (key !== '__proto__' && key !== 'constructor' && key !== 'prototype') copy[key] = cloneData(item);
    });
    return copy;
  }
  if (typeof value === 'string' || typeof value === 'boolean' || value === null) return value;
  return Number.isFinite(value) ? value : null;
}

function cleanMap(value, mode) {
  if (!isRecord(value)) return {};
  const result = {};
  Object.entries(value).forEach(([key, item]) => {
    if (key.length > 100 || key === '__proto__') return;
    if (mode === 'boolean') result[key] = Boolean(item);
    else if (mode === 'integer') result[key] = integer(item);
    else result[key] = cloneData(item);
  });
  return result;
}

function cleanShip(value, fallback) {
  if (!isRecord(value)) return { ...fallback };
  const maxHull = Math.max(1, integer(value.maxHull, fallback.maxHull, 100000));
  const maxShield = integer(value.maxShield, fallback.maxShield, 100000);
  return {
    name: cleanText(value.name, fallback.name).slice(0, 48) || fallback.name,
    hull: Math.min(maxHull, integer(value.hull, fallback.hull, 100000)),
    maxHull,
    shield: Math.min(maxShield, integer(value.shield, fallback.shield, 100000)),
    maxShield,
    guns: integer(value.guns, fallback.guns, 100000),
    engine: integer(value.engine, fallback.engine, 100000),
  };
}

function cleanPending(value) {
  if (!isRecord(value) || !isRecord(value.result)) return null;
  const delta = {};
  if (isRecord(value.result.delta)) {
    Object.entries(value.result.delta).forEach(([key, amount]) => {
      if (Number.isFinite(Number(amount))) delta[key] = Math.trunc(Number(amount));
    });
  }
  const result = {
    title: cleanText(value.result.title),
    text: cleanText(value.result.text),
    delta,
  };
  if (!result.title && !result.text) return null;
  return { result, next: cleanText(value.next).slice(0, 100) };
}

function normalize(raw) {
  if (!isRecord(raw)) return null;
  const defaults = freshState();
  const ships = Array.isArray(raw.fleet) ? raw.fleet.slice(0, 3) : defaults.fleet;
  const fleet = ships.map((ship, index) => cleanShip(ship, defaults.fleet[index] || {
    name: `Escort ${index}`, hull: 100, maxHull: 100, shield: 50, maxShield: 50, guns: 8, engine: 0,
  }));
  if (!fleet.length) fleet.push({ ...defaults.fleet[0] });
  const ship = isRecord(raw.ship) ? raw.ship : defaults.ship;
  const sector = integer(raw.sector, defaults.sector, 2);
  const log = Array.isArray(raw.log) ? raw.log.slice(-500).filter(isRecord).map((entry) => ({
    tag: cleanText(entry.tag, 'Log').slice(0, 48),
    text: cleanText(entry.text).slice(0, 2000),
    key: cleanText(entry.key).slice(0, 100),
  })) : defaults.log;
  const contracts = Array.isArray(raw.contracts) ? raw.contracts.slice(0, 100).map(cloneData) : [];
  const cleared = cleanMap(raw.cleared, 'boolean');
  for (const key of Object.keys(cleared)) {
    if (/^(skirmish|patrol)-[0-2]$/.test(key)) {
      if (cleared[key]) cleared[key.replace('-', '')] = true;
      delete cleared[key];
    }
  }
  const ending = raw.ending === null || raw.ending === undefined ? null : cleanText(raw.ending, '').slice(0, 40) || null;
  return {
    sector,
    ship: { x: finite(ship.x), y: finite(ship.y), vx: finite(ship.vx), vy: finite(ship.vy), angle: finite(ship.angle, -Math.PI / 2) },
    credits: integer(raw.credits, defaults.credits),
    glory: integer(raw.glory, defaults.glory),
    earned: integer(raw.earned, defaults.earned),
    fleet,
    formation: raw.formation === 'line' ? 'line' : 'wedge',
    flags: cleanMap(raw.flags, 'boolean'),
    progress: cleanMap(raw.progress, 'integer'),
    cleared,
    log,
    contracts,
    granted: Boolean(raw.granted),
    ending,
    pending: cleanPending(raw.pending),
    muted: Boolean(raw.muted),
    started: Boolean(raw.started),
  };
}

function replaceState(next) {
  Object.keys(s).forEach((key) => delete s[key]);
  Object.assign(s, next);
}

function restore() {
  try {
    const storage = globalThis.localStorage;
    if (!storage) return;
    const serialized = storage.getItem(SAVE_KEY);
    if (!serialized) return;
    const envelope = JSON.parse(serialized);
    if (!isRecord(envelope) || envelope.version !== SAVE_VERSION) return;
    const restored = normalize(envelope.state);
    if (restored) replaceState(restored);
  } catch {
    // Storage can be disabled or contain malformed data; the fresh campaign remains usable.
  }
}

export function save() {
  try {
    const storage = globalThis.localStorage;
    if (!storage) return false;
    storage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_VERSION, state: s }));
    return true;
  } catch {
    return false;
  }
}

export function reset() {
  replaceState(freshState());
  save();
  return s;
}

export function apply(delta) {
  if (!isRecord(delta)) return {};
  const actual = {};
  const fields = ['credits', 'glory', 'earned'];
  fields.forEach((field) => {
    if (!Object.hasOwn(delta, field) || !Number.isFinite(Number(delta[field]))) return;
    const before = integer(s[field]);
    const after = Math.max(0, before + Math.trunc(Number(delta[field])));
    s[field] = after;
    actual[field] = after - before;
  });
  const flagship = s.fleet[0];
  ['hull', 'shield'].forEach((field) => {
    if (!Object.hasOwn(delta, field) || !Number.isFinite(Number(delta[field])) || !flagship) return;
    const maximum = field === 'hull' ? flagship.maxHull : flagship.maxShield;
    const before = integer(flagship[field]);
    const after = Math.max(0, Math.min(maximum, before + Math.trunc(Number(delta[field]))));
    flagship[field] = after;
    actual[field] = after - before;
  });
  return actual;
}

restore();
