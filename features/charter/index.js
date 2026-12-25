import { sectors } from '../../shared/constants.js';
import { s, apply } from '../../shared/state.js';
import { emit } from '../../shared/events.js';
import { endings } from './endings.js';

export { endings };

const MAX_FLEET = 3;
const MAX_ACTIVE_CONTRACTS = 3;
const CHARTER_CONTRACTS_REQUIRED = 3;
const CHARTER_EARNED_REQUIRED = 800;

const PLANETS = Object.freeze(
  sectors.reduce((acc, sector) => {
    sector.markers.forEach((marker) => {
      if (marker.type === 'planet') acc[marker.id] = marker;
    });
    return acc;
  }, {}),
);

const SHIPYARDS = Object.freeze({
  tinker: { name: 'Sparrow Scout', cost: 180, hull: 80, shield: 40, guns: 10, engine: 1 },
  spindle: { name: 'Kestrel Corvette', cost: 260, hull: 110, shield: 60, guns: 14, engine: 1 },
  forge: { name: 'Bastion Frigate', cost: 340, hull: 140, shield: 80, guns: 18, engine: 1 },
});

const UPGRADE_TRACKS = Object.freeze({
  guns: { stat: 'guns', step: 1, baseCost: 60, stepCost: 35, maxTier: 5, label: 'Guns', unit: '', effectText: '+1 Guns' },
  shield: { stat: 'maxShield', currentStat: 'shield', step: 10, baseCost: 55, stepCost: 30, maxTier: 5, label: 'Shields', unit: '', effectText: '+10 Shield' },
  hull: { stat: 'maxHull', currentStat: 'hull', step: 15, baseCost: 50, stepCost: 30, maxTier: 5, label: 'Hull', unit: '', effectText: '+15 Hull' },
  engine: { stat: 'engine', step: 15, baseCost: 55, stepCost: 35, maxTier: 5, label: 'Engine', unit: '%', effectText: '+15% Thrust' },
});

const CONTRACT_CATALOG = Object.freeze([
  {
    id: 'c_kepler_tinker',
    kind: 'delivery',
    title: "Sealed Relay Pouch → Tinker's Yard",
    issuer: 'kepler',
    target: 'tinker',
    turnIn: 'tinker',
    rewardCredits: 180,
    rewardGlory: 4,
    summary: "Deliver Kepler Reach's encrypted relay pouch to Tinker's Yard.",
  },
  {
    id: 'c_kepler_vespera',
    kind: 'survey',
    title: 'Atmospheric Survey: Vespera',
    issuer: 'kepler',
    target: 'vespera',
    turnIn: 'kepler',
    rewardCredits: 200,
    rewardGlory: 5,
    summary: 'Land at Vespera to record upper-cloud telemetry, then report back to Kepler Reach.',
  },
  {
    id: 'c_tinker_raiders',
    kind: 'bounty',
    title: 'Bounty: Redwake Raiders (Kepler)',
    issuer: 'tinker',
    target: 'skirmish0',
    turnIn: 'tinker',
    rewardCredits: 220,
    rewardGlory: 6,
    summary: "Clear the Kepler Raider Skirmish Beacon and turn in at Tinker's Yard.",
  },
  {
    id: 'c_vespera_lumen',
    kind: 'delivery',
    title: 'Starlight Lenses → Lumen',
    issuer: 'vespera',
    target: 'lumen',
    turnIn: 'lumen',
    rewardCredits: 260,
    rewardGlory: 6,
    summary: 'Carry calibrated observatory lenses through the east gate to Lumen.',
  },
  {
    id: 'c_lumen_spindle',
    kind: 'delivery',
    title: 'Cryo-Core Manifest → Spindle',
    issuer: 'lumen',
    target: 'spindle',
    turnIn: 'spindle',
    rewardCredits: 220,
    rewardGlory: 5,
    summary: 'Deliver replacement cryo-core seals from Lumen to Spindle.',
  },
  {
    id: 'c_lumen_mere',
    kind: 'survey',
    title: 'Deep-Trench Survey: Mere',
    issuer: 'lumen',
    target: 'mere',
    turnIn: 'lumen',
    rewardCredits: 240,
    rewardGlory: 6,
    summary: 'Land on Mere to log tidal beacon readings, then return to Lumen.',
  },
  {
    id: 'c_mere_patrol',
    kind: 'bounty',
    title: 'Patrol Support: Veyra Drift',
    issuer: 'mere',
    target: 'patrol1',
    turnIn: 'mere',
    rewardCredits: 300,
    rewardGlory: 8,
    summary: 'Reinforce the Veyra Drift Sector Patrol Beacon and report back to Mere.',
  },
  {
    id: 'c_ash_haven',
    kind: 'delivery',
    title: 'Refined Slag Samples → Haven',
    issuer: 'ash',
    target: 'haven',
    turnIn: 'haven',
    rewardCredits: 260,
    rewardGlory: 6,
    summary: 'Transport sealed mineral cores from Ash to Haven.',
  },
  {
    id: 'c_haven_forge',
    kind: 'survey',
    title: 'Thermal Foundry Survey: Forge',
    issuer: 'haven',
    target: 'forge',
    turnIn: 'haven',
    rewardCredits: 280,
    rewardGlory: 7,
    summary: 'Inspect orbital output at Forge and deliver the ledger to Haven.',
  },
  {
    id: 'c_ash_raiders',
    kind: 'bounty',
    title: 'Bounty: Cinder Corsairs',
    issuer: 'ash',
    target: 'skirmish2',
    turnIn: 'ash',
    rewardCredits: 340,
    rewardGlory: 9,
    summary: 'Eliminate the Cinder Verge Raider Skirmish wing and claim the bounty at Ash.',
  },
]);

function addLog(tag, text, key = '') {
  s.log.push({ tag, text, key });
  if (s.log.length > 500) s.log.splice(0, s.log.length - 500);
}

function repairCost(ship) {
  const missing = Math.max(0, ship.maxHull - ship.hull);
  return missing > 0 ? Math.max(10, Math.ceil(missing * 0.5)) : 0;
}

function upgradeTier(key) {
  return Math.max(0, Math.trunc(Number(s.progress[`upg:${key}`]) || 0));
}

function upgradeCost(track, tier) {
  return track.baseCost + tier * track.stepCost;
}

function uniqueEscortName(baseName) {
  const existing = new Set(s.fleet.map((ship) => ship.name));
  if (!existing.has(baseName)) return baseName;
  let index = 2;
  while (existing.has(`${baseName} ${index}`)) index += 1;
  return `${baseName} ${index}`;
}

function activeContracts() {
  return s.contracts.filter((c) => c.status === 'active' || c.status === 'ready');
}

function completedContractCount() {
  return s.contracts.filter((c) => c.status === 'completed').length;
}

export function offers(planetId) {
  const planet = PLANETS[planetId];
  if (!planet) return [];
  const list = [];

  s.fleet.forEach((ship, index) => {
    const missing = Math.max(0, ship.maxHull - ship.hull);
    const cost = repairCost(ship);
    if (missing <= 0) {
      list.push({
        id: `repair:${index}`,
        label: `Repair ${ship.name} (Full Hull)`,
        blocked: 'Hull already at full integrity',
      });
    } else {
      list.push({
        id: `repair:${index}`,
        label: `Repair ${ship.name} (+${missing} Hull) — ${cost} Cr`,
        blocked: s.credits < cost ? `Needs Credits ${cost}` : '',
      });
    }
  });

  const yard = SHIPYARDS[planetId];
  if (yard) {
    let escortBlocked = '';
    if (s.fleet.length >= MAX_FLEET) escortBlocked = `Fleet at maximum capacity (${MAX_FLEET}/${MAX_FLEET})`;
    else if (s.credits < yard.cost) escortBlocked = `Needs Credits ${yard.cost}`;
    list.push({
      id: 'escort',
      label: `Commission ${yard.name} (Hull ${yard.hull}, Shield ${yard.shield}, Guns ${yard.guns}) — ${yard.cost} Cr`,
      blocked: escortBlocked,
    });

    const flagship = s.fleet[0];
    if (flagship) {
      Object.entries(UPGRADE_TRACKS).forEach(([key, track]) => {
        const tier = upgradeTier(key);
        const cur = flagship[track.stat];
        if (tier >= track.maxTier) {
          list.push({
            id: `upgrade:${key}`,
            label: `Upgrade ${track.label} (${cur}${track.unit} · Max Tier)`,
            blocked: 'Upgrade at maximum tier',
          });
          return;
        }
        const cost = upgradeCost(track, tier);
        const next = cur + track.step;
        list.push({
          id: `upgrade:${key}`,
          label: `Upgrade ${track.label} (${cur}${track.unit} → ${next}${track.unit}, ${track.effectText}) — ${cost} Cr`,
          blocked: s.credits < cost ? `Needs Credits ${cost}` : '',
        });
      });
    }
  }

  s.contracts.forEach((contract) => {
    if (contract.status === 'ready' && contract.turnIn === planetId) {
      list.push({
        id: `contract:turnin:${contract.id}`,
        label: `Turn In: ${contract.title} (+${contract.rewardCredits} Cr, +${contract.rewardGlory} Glory)`,
        blocked: '',
      });
    }
  });

  const activeCount = activeContracts().length;
  CONTRACT_CATALOG.forEach((tpl) => {
    if (tpl.issuer !== planetId) return;
    const existing = s.contracts.find((c) => c.id === tpl.id);
    if (existing && (existing.status === 'active' || existing.status === 'ready' || existing.status === 'completed')) {
      return;
    }
    const kindLabel = tpl.kind === 'delivery' ? 'Delivery' : tpl.kind === 'survey' ? 'Survey' : 'Bounty';
    list.push({
      id: `contract:accept:${tpl.id}`,
      label: `Accept ${kindLabel}: ${tpl.title} (+${tpl.rewardCredits} Cr, +${tpl.rewardGlory} Glory)`,
      blocked: activeCount >= MAX_ACTIVE_CONTRACTS ? `Contract slate full (${MAX_ACTIVE_CONTRACTS} active max)` : '',
    });
  });

  activeContracts().forEach((contract) => {
    list.push({
      id: `contract:abandon:${contract.id}`,
      label: `Abandon Contract: ${contract.title}`,
      blocked: '',
    });
  });

  return list;
}

function buyRepair(planet, indexText) {
  const index = Number(indexText);
  if (!Number.isInteger(index) || index < 0 || index >= s.fleet.length) return null;
  const ship = s.fleet[index];
  const missing = Math.max(0, ship.maxHull - ship.hull);
  if (missing <= 0) return null;
  const cost = repairCost(ship);
  if (s.credits < cost) return null;

  const creditDelta = apply({ credits: -cost });
  let delta = creditDelta;
  if (index === 0) {
    const repairDelta = apply({ hull: missing, shield: ship.maxShield - ship.shield });
    delta = { ...creditDelta, ...repairDelta };
  } else {
    ship.hull = ship.maxHull;
    ship.shield = ship.maxShield;
  }

  addLog('Repair', `Repaired ${ship.name} at ${planet.name} for ${cost} Credits.`, `repair_${planet.id}`);
  emit('sfx', 'repair');
  emit('toast', `${ship.name} repaired`);
  return {
    title: 'Hull Repaired',
    text: `Dockyard welders seal the fractures along ${ship.name}’s plating and top off the shield capacitors at ${planet.name}.`,
    delta,
  };
}

function buyEscort(planet) {
  const yard = SHIPYARDS[planet.id];
  if (!yard || s.fleet.length >= MAX_FLEET || s.credits < yard.cost) return null;

  const delta = apply({ credits: -yard.cost });
  const name = uniqueEscortName(yard.name);
  s.fleet.push({
    name,
    hull: yard.hull,
    maxHull: yard.hull,
    shield: yard.shield,
    maxShield: yard.shield,
    guns: yard.guns,
    engine: yard.engine,
  });

  addLog('Fleet', `Commissioned ${name} at ${planet.name}.`, `escort_${s.fleet.length}`);
  emit('sfx', 'buy');
  emit('toast', `${name} joined fleet (${s.fleet.length}/${MAX_FLEET})`);
  return {
    title: 'Escort Commissioned',
    text: `${name} clears the ${planet.name} gantry and takes station in ${s.formation} formation beside ${s.fleet[0].name}.`,
    delta,
  };
}

function buyUpgrade(planet, key) {
  const yard = SHIPYARDS[planet.id];
  const track = UPGRADE_TRACKS[key];
  const flagship = s.fleet[0];
  if (!yard || !track || !flagship) return null;

  const tier = upgradeTier(key);
  if (tier >= track.maxTier) return null;
  const cost = upgradeCost(track, tier);
  if (s.credits < cost) return null;

  const creditDelta = apply({ credits: -cost });
  s.progress[`upg:${key}`] = tier + 1;
  const before = flagship[track.stat];
  flagship[track.stat] += track.step;
  const after = flagship[track.stat];

  let statDelta = {};
  if (track.currentStat) {
    statDelta = apply({ [track.currentStat]: track.step });
  }

  addLog('Shipyard', `Upgraded ${track.label} (${before}${track.unit} → ${after}${track.unit}) at ${planet.name}.`, `upg_${key}_${tier + 1}`);
  emit('sfx', 'buy');
  emit('toast', `${track.label} ${after}${track.unit}`);
  return {
    title: `${track.label} Upgraded`,
    text: `${planet.name} riggers install tier ${tier + 1} ${track.label.toLowerCase()} refits on ${flagship.name}, raising capacity from ${before}${track.unit} to ${after}${track.unit}.`,
    delta: { ...creditDelta, ...statDelta },
  };
}

function acceptContract(planet, contractId) {
  const tpl = CONTRACT_CATALOG.find((item) => item.id === contractId && item.issuer === planet.id);
  if (!tpl) return null;
  if (activeContracts().length >= MAX_ACTIVE_CONTRACTS) return null;

  const existingIndex = s.contracts.findIndex((c) => c.id === tpl.id);
  if (existingIndex !== -1) {
    const existing = s.contracts[existingIndex];
    if (existing.status === 'active' || existing.status === 'ready' || existing.status === 'completed') return null;
    s.contracts.splice(existingIndex, 1);
  }

  s.contracts.push({
    id: tpl.id,
    kind: tpl.kind,
    title: tpl.title,
    issuer: tpl.issuer,
    target: tpl.target,
    turnIn: tpl.turnIn,
    rewardCredits: tpl.rewardCredits,
    rewardGlory: tpl.rewardGlory,
    status: 'active',
    progress: 0,
    goal: 1,
    summary: tpl.summary,
  });

  addLog('Charter', `Accepted contract: ${tpl.title}.`, `accept_${tpl.id}`);
  emit('sfx', 'charter');
  emit('toast', `Contract accepted: ${tpl.title}`);
  reconcileBounties();
  return {
    title: 'Contract Accepted',
    text: `${tpl.summary} Reward on completion: ${tpl.rewardCredits} Credits and ${tpl.rewardGlory} Glory.`,
    delta: {},
  };
}

function turnInContract(planet, contractId) {
  const contract = s.contracts.find((c) => c.id === contractId);
  if (!contract || contract.status !== 'ready' || contract.turnIn !== planet.id) return null;

  contract.status = 'completed';
  const actual = apply({
    credits: contract.rewardCredits,
    earned: contract.rewardCredits,
    glory: contract.rewardGlory,
  });

  addLog('Charter', `Honoured ${contract.title} (+${actual.credits} Cr, +${actual.glory} Glory).`, `done_${contract.id}`);
  emit('sfx', 'charter');
  emit('toast', `Contract honoured (+${actual.credits} Cr)`);
  return {
    title: 'Contract Honoured',
    text: `The factor at ${planet.name} verifies your charter seal for ${contract.title} and clears the payout immediately.`,
    delta: { credits: actual.credits, glory: actual.glory },
  };
}

function abandonContract(contractId) {
  const contract = s.contracts.find((c) => c.id === contractId);
  if (!contract || (contract.status !== 'active' && contract.status !== 'ready')) return null;

  contract.status = 'abandoned';
  addLog('Charter', `Abandoned contract: ${contract.title}.`, `abandon_${contract.id}`);
  emit('sfx', 'click');
  emit('toast', 'Contract abandoned');
  return {
    title: 'Contract Abandoned',
    text: `You strike ${contract.title} from your active charter slate, freeing a slot for new postings.`,
    delta: {},
  };
}

export function buy(planetId, id) {
  const planet = PLANETS[planetId];
  if (!planet || typeof id !== 'string') return null;

  if (id.startsWith('repair:')) return buyRepair(planet, id.slice(7));
  if (id === 'escort') return buyEscort(planet);
  if (id.startsWith('upgrade:')) return buyUpgrade(planet, id.slice(8));
  if (id.startsWith('contract:accept:')) return acceptContract(planet, id.slice(16));
  if (id.startsWith('contract:turnin:')) return turnInContract(planet, id.slice(16));
  if (id.startsWith('contract:abandon:')) return abandonContract(id.slice(17));
  return null;
}

export function reconcileBounties() {
  for (const contract of s.contracts) {
    if (contract.kind === 'bounty' && contract.status === 'active' && s.cleared[contract.target]) {
      advance(contract.target.replace(/\d+$/, ''), contract.target);
    }
  }
}

export function advance(kind, id) {
  if (typeof id !== 'string' || !id) return;
  s.contracts.forEach((contract) => {
    if (contract.status !== 'active' || contract.target !== id) return;
    const isVisit = kind === 'land' && (contract.kind === 'delivery' || contract.kind === 'survey');
    const isCombat = (kind === 'skirmish' || kind === 'patrol') && contract.kind === 'bounty';
    if (!isVisit && !isCombat) return;

    contract.progress = contract.goal;
    contract.status = 'ready';
    const turnInName = PLANETS[contract.turnIn]?.name || contract.turnIn;
    addLog('Charter', `${contract.title} objective complete — turn in at ${turnInName}.`, `ready_${contract.id}`);
    emit('toast', `${contract.title} ready for turn-in`);
  });
}

export function verdict() {
  const flagship = s.fleet[0];
  if (!flagship || flagship.hull <= 0) return 'lost';
  if (!s.granted && completedContractCount() >= CHARTER_CONTRACTS_REQUIRED && s.earned >= CHARTER_EARNED_REQUIRED) {
    return 'granted';
  }
  return null;
}
