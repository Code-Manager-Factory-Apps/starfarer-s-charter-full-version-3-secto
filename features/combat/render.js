const hostile = '#f87171';
const friendly = '#38bdf8';
const patrol = '#34d399';
const gold = '#fbbf24';

function hullBar(ctx, x, y, width, value, max, color) {
  ctx.fillStyle = 'rgba(2, 6, 14, .82)';
  ctx.fillRect(x - width / 2, y, width, 5);
  ctx.fillStyle = color;
  ctx.fillRect(x - width / 2 + 1, y + 1, Math.max(0, (width - 2) * value / Math.max(1, max)), 3);
}

function ship(ctx, actor, t) {
  if (actor.hull <= 0) return;
  const isEnemy = actor.side === 'enemy';
  const isAlly = actor.side === 'ally';
  const color = isEnemy ? hostile : (isAlly ? patrol : friendly);
  const size = isEnemy ? 15 : (isAlly ? 16 : 17);
  const wobble = Math.sin(t * 0.0016 + actor.x * 0.1) * 1.5;
  ctx.save();
  ctx.translate(actor.x + wobble, actor.y);
  ctx.rotate(isEnemy ? Math.PI : 0);
  ctx.shadowColor = color;
  ctx.shadowBlur = actor.hit ? 22 : 12;
  ctx.fillStyle = actor.flash > 0.1 ? '#ffffff' : color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.77, size * 0.72);
  ctx.lineTo(0, size * 0.38);
  ctx.lineTo(-size * 0.77, size * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#dbeafe';
  ctx.globalAlpha = 0.78;
  ctx.beginPath();
  ctx.ellipse(0, -1, size * 0.2, size * 0.43, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  if (!isEnemy) {
    ctx.fillStyle = actor.disabled ? '#64748b' : 'rgba(56,189,248,.58)';
    ctx.beginPath();
    ctx.moveTo(-size * 0.28, size * 0.45);
    ctx.lineTo(0, size * (0.95 + Math.random() * 0.18));
    ctx.lineTo(size * 0.28, size * 0.45);
    ctx.fill();
  }
  ctx.restore();
  hullBar(ctx, actor.x, actor.y - size - 13, 39, actor.hull, actor.maxHull, color);
  if (actor.maxShield > 0 && actor.shield > 0) {
    ctx.strokeStyle = `rgba(125,211,252,${0.25 + 0.5 * actor.shield / actor.maxShield})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(actor.x, actor.y, size + 7, -Math.PI * 0.82, -Math.PI * 0.82 + Math.PI * 1.64 * actor.shield / actor.maxShield);
    ctx.stroke();
  }
  ctx.font = '9px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.fillText(isEnemy ? 'RAIDER' : (isAlly ? 'PATROL' : actor.fleetIndex === 0 ? 'FLAGSHIP' : `ESCORT ${actor.fleetIndex}`), actor.x, actor.y + size + 13);
}

function starfield(ctx, w, h, t) {
  const centerX = w / 2;
  const centerY = h / 2;
  const grad = ctx.createRadialGradient(centerX, centerY, 20, centerX, centerY, Math.max(w, h) * 0.72);
  grad.addColorStop(0, '#172640');
  grad.addColorStop(0.52, '#0b1325');
  grad.addColorStop(1, '#070b14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  for (let i = 0; i < 95; i += 1) {
    const x = (i * 97.31 + (i % 7) * 13) % w;
    const y = (i * 53.77 + (i % 11) * 19) % h;
    const twinkle = 0.34 + 0.38 * Math.sin(t * 0.001 + i * 1.7);
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = i % 9 === 0 ? '#7dd3fc' : '#cbd5e1';
    ctx.fillRect(x, y, i % 13 === 0 ? 2 : 1, i % 13 === 0 ? 2 : 1);
  }
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.13;
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1;
  for (let r = 95; r < Math.max(w, h); r += 110) {
    ctx.beginPath();
    ctx.ellipse(centerX, centerY + 28, r * 1.05, r * 0.56, -0.22, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBattle(ctx, w, h, t, battle) {
  starfield(ctx, w, h, t);
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(148,163,184,.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.min(w * 0.44, 230), Math.min(h * 0.29, 250), 0, 0, Math.PI * 2);
  ctx.stroke();
  battle.beams.forEach((beam) => {
    ctx.save();
    ctx.globalAlpha = Math.min(1, beam.ttl / 0.13);
    ctx.strokeStyle = beam.color;
    ctx.shadowColor = beam.color;
    ctx.shadowBlur = 15;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(beam.x1, beam.y1);
    ctx.lineTo(beam.x2, beam.y2);
    ctx.stroke();
    ctx.restore();
  });
  battle.sparks.forEach((spark) => {
    const progress = 1 - spark.ttl / 0.45;
    for (let i = 0; i < 7; i += 1) {
      const a = i * 0.897 + spark.seed;
      const d = progress * (5 + i * 2);
      ctx.globalAlpha = spark.ttl / 0.45;
      ctx.fillStyle = i % 2 ? '#fbbf24' : '#fb7185';
      ctx.fillRect(spark.x + Math.cos(a) * d, spark.y + Math.sin(a) * d, 2, 2);
    }
  });
  ctx.globalAlpha = 1;
  battle.allies.forEach((actor) => ship(ctx, actor, t));
  battle.player.forEach((actor) => ship(ctx, actor, t));
  battle.enemies.forEach((actor, index) => {
    ship(ctx, actor, t);
    if (actor.hull > 0 && index === battle.selected) {
      ctx.strokeStyle = gold;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(actor.x, actor.y, 27 + Math.sin(t * 0.006) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = gold;
      ctx.font = '10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TARGET LOCK', actor.x, actor.y - 36);
    }
  });
  ctx.restore();

  const top = 94;
  const title = battle.type === 'patrol' ? 'PATROL ENGAGEMENT' : 'RAIDER SKIRMISH';
  ctx.textAlign = 'center';
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.fillStyle = battle.type === 'patrol' ? patrol : hostile;
  ctx.fillText(title, cx, top);
  ctx.font = '10px system-ui, sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(`${battle.enemies.filter((a) => a.hull > 0).length} HOSTILE CONTACTS`, cx, top + 16);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(8,15,28,.76)';
  ctx.strokeStyle = 'rgba(148,163,184,.2)';
  ctx.beginPath();
  ctx.roundRect(16, h - 174, w - 32, 54, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.fillText('FLEET STATUS', 29, h - 153);
  ctx.font = '10px system-ui, sans-serif';
  const status = battle.player.map((a) => `${a.fleetIndex === 0 ? 'Flagship' : `Escort ${a.fleetIndex}`} ${Math.round(a.hull)} / ${Math.round(a.maxHull)} hull`).join('   ·   ');
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(status.slice(0, 110), 29, h - 135);
  ctx.fillStyle = '#64748b';
  ctx.fillText('Tap a raider to target · FIRE launches a coordinated burst', 29, h - 123);
}
