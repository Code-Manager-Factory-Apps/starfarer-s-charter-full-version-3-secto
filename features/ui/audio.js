import { s } from '../../shared/state.js';

let ctx = null;
const tones = { click: [420, .045], unlock: [520, .06], laser: [760, .07], burst: [310, .16], battle: [180, .2], jump: [240, .34], repair: [640, .12], buy: [560, .1], charter: [880, .22], toast: [520, .08] };
export function sound(name) {
  if (s.muted) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const [freq, duration] = tones[name] || tones.click;
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = name === 'battle' ? 'sawtooth' : 'sine'; osc.frequency.value = freq;
    gain.gain.setValueAtTime(.035, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + duration);
    osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + duration);
  } catch { /* Audio is optional when unavailable or blocked. */ }
}
