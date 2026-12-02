import { WIDTH, HEIGHT, PLAYER_Y, COLORS } from './config.js';

const rounded = (ctx, x, y, w, h, r) => {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
};

function background(ctx, world) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#080d25'); sky.addColorStop(0.62, '#111b3a'); sky.addColorStop(1, '#201a3c');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  for (let layer = 0; layer < 2; layer++) {
    const count = layer ? 52 : 34; const speed = layer ? 15 : 34; const size = layer ? 1.1 : 1.8;
    for (let i = 0; i < count; i++) {
      const x = (i * 173 + (i % 5) * 31) % WIDTH;
      const y = ((i * 97 + world.time * speed * (i % 4 + 1)) % (HEIGHT + 30)) - 15;
      ctx.globalAlpha = layer ? 0.35 : 0.7; ctx.fillStyle = i % 7 === 0 ? '#94eaff' : '#d9e7ff';
      ctx.beginPath(); ctx.arc(x, y, size, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  const glow = ctx.createRadialGradient(480, 360, 20, 480, 360, 440);
  glow.addColorStop(0, 'rgba(88,94,180,0.12)'); glow.addColorStop(1, 'rgba(7,11,29,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function shard(ctx, item, time) {
  ctx.save(); ctx.translate(item.x, item.y); ctx.rotate(time * 1.7 + item.phase * 0.2);
  ctx.shadowColor = '#ffd35c'; ctx.shadowBlur = 17;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 - Math.PI / 2; const r = i % 2 ? 7 : 15;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fillStyle = '#ffcd4e'; ctx.fill(); ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(2, 0); ctx.lineTo(-7, 5); ctx.closePath(); ctx.fillStyle = '#fff1ac'; ctx.fill();
  ctx.restore();
}

function cinder(ctx, rock) {
  ctx.save(); ctx.translate(rock.x, rock.y); ctx.rotate(rock.angle);
  const points = 9; ctx.beginPath();
  for (let i = 0; i < points; i++) {
    const a = i / points * Math.PI * 2; const r = rock.r * (i % 2 ? 0.77 : 1.08);
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fillStyle = '#77374e'; ctx.strokeStyle = '#e36b70'; ctx.lineWidth = 2; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-rock.r * 0.45, -rock.r * 0.15); ctx.lineTo(0, -rock.r * 0.58); ctx.lineTo(rock.r * 0.48, 0);
  ctx.strokeStyle = 'rgba(255,165,122,0.65)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
}

function skiff(ctx, world) {
  const x = world.playerX, blink = world.invulnerable > 0 && Math.floor(world.time * 16) % 2 === 0;
  if (blink) return;
  ctx.save(); ctx.translate(x, PLAYER_Y);
  if (world.shield) { ctx.strokeStyle = 'rgba(99,231,255,.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -3, 43, 27, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.shadowColor = '#76dcff'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.moveTo(-34, 0); ctx.quadraticCurveTo(-18, 22, 0, 17); ctx.quadraticCurveTo(21, 18, 35, 0);
  ctx.lineTo(21, 8); ctx.quadraticCurveTo(0, 14, -22, 7); ctx.closePath();
  ctx.fillStyle = '#2e6689'; ctx.strokeStyle = '#9cecff'; ctx.lineWidth = 2; ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.moveTo(-5, -4); ctx.lineTo(-5, -42); ctx.lineTo(18, -8); ctx.closePath();
  ctx.fillStyle = '#d7f6f5'; ctx.fill(); ctx.strokeStyle = '#77bacc'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-7, -5); ctx.lineTo(-7, -37); ctx.lineTo(-25, -8); ctx.closePath(); ctx.fillStyle = '#64b7c8'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, -2, 4, 0, Math.PI * 2); ctx.fillStyle = '#ffd35c'; ctx.fill(); ctx.restore();
}

function hud(ctx, world) {
  ctx.textBaseline = 'top';
  rounded(ctx, 22, 18, 175, 88, 14); ctx.fillStyle = 'rgba(9,15,37,.82)'; ctx.fill();
  ctx.font = '700 16px system-ui'; ctx.fillStyle = '#9db3d9'; ctx.fillText('HULL', 38, 30);
  ctx.font = '26px system-ui'; ctx.fillStyle = '#ff7f8c'; ctx.fillText('♥ '.repeat(world.lives).trim() || '—', 36, 48);
  ctx.font = '12px system-ui'; ctx.fillStyle = '#9db3d9'; ctx.fillText('BEST ' + String(world.best).padStart(5, '0'), 39, 91);
  rounded(ctx, 376, 15, 208, 82, 16); ctx.fillStyle = 'rgba(9,15,37,.75)'; ctx.fill();
  ctx.textAlign = 'center'; ctx.font = '700 13px system-ui'; ctx.fillStyle = '#a9bbda'; ctx.fillText('SCORE', 480, 25);
  ctx.font = '700 39px system-ui'; ctx.fillStyle = '#fff2c5'; ctx.fillText(String(world.score).padStart(6, '0'), 480, 42);
  ctx.font = '700 16px system-ui'; ctx.fillStyle = COLORS.gold; ctx.fillText('COMBO  x' + world.combo, 480, 110);
  ctx.textAlign = 'right'; ctx.font = '700 18px system-ui'; ctx.fillStyle = '#c5d9ff'; ctx.fillText('WAVE  ' + String(world.wave).padStart(2, '0'), 930, 34);
  if (world.shield) { ctx.font = '700 13px system-ui'; ctx.fillStyle = '#72d9ff'; ctx.fillText('SHIELD READY', 930, 60); }
  if (world.wind) { ctx.textAlign = 'center'; ctx.font = '700 15px system-ui'; ctx.fillStyle = '#8ceaff'; ctx.fillText('GUST!  ' + (world.wind < 0 ? '←' : '→'), 480, 145); }
  if (world.messageTime > 0) { ctx.textAlign = 'center'; ctx.font = '700 19px system-ui'; ctx.fillStyle = world.message.includes('Cinder') ? '#ff8990' : '#fff0ad'; ctx.fillText(world.message, 480, 154); }
  if (world.banner > 0) {
    ctx.textAlign = 'center'; ctx.font = '700 31px system-ui'; ctx.fillStyle = '#fff2c5';
    ctx.shadowColor = '#ffd35c'; ctx.shadowBlur = 22; ctx.fillText('WAVE ' + (world.wave - 1) + ' CLEAR   +100', 480, 250); ctx.shadowBlur = 0;
  }
  ctx.textAlign = 'left';
}

function panel(ctx, title, subtitle, hint) {
  ctx.fillStyle = 'rgba(4,8,24,.78)'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  rounded(ctx, 174, 155, 612, 330, 26); ctx.fillStyle = 'rgba(18,29,62,.9)'; ctx.fill();
  ctx.strokeStyle = 'rgba(130,208,255,.4)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 46px system-ui'; ctx.fillStyle = '#fff0bf'; ctx.shadowColor = '#ffc84d'; ctx.shadowBlur = 20; ctx.fillText(title, 480, 222); ctx.shadowBlur = 0;
  ctx.font = '600 20px system-ui'; ctx.fillStyle = '#a9eaff'; ctx.fillText(subtitle, 480, 274);
  ctx.font = '16px system-ui'; ctx.fillStyle = '#e0e8ff'; ctx.fillText(hint, 480, 343);
  ctx.font = '14px system-ui'; ctx.fillStyle = '#9cafd2'; ctx.fillText('← → / A D or mouse to steer     •     P / Esc pause     •     M mute', 480, 396);
  ctx.textAlign = 'left';
}

export function renderGame(ctx, world, screen, muted = false) {
  background(ctx, world);
  for (const s of world.shards) shard(ctx, s, world.time);
  for (const r of world.rocks) cinder(ctx, r);
  for (const item of world.pickups) {
    const color = item.kind === 'shield' ? '#72e8ff' : '#b58aff';
    ctx.save(); ctx.translate(item.x, item.y); ctx.shadowColor = color; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc(0, 0, item.r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); ctx.shadowBlur = 0;
    ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#101832'; ctx.fillText(item.kind === 'shield' ? 'S' : '◌', 0, 1); ctx.restore();
  }
  for (const comet of world.comets) {
    const grad = ctx.createLinearGradient(comet.x - 50, comet.y, comet.x + 12, comet.y);
    grad.addColorStop(0, 'rgba(102,225,255,0)'); grad.addColorStop(1, '#b5f8ff');
    ctx.strokeStyle = grad; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(comet.x - 50, comet.y); ctx.lineTo(comet.x, comet.y); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(comet.x, comet.y, 8, 0, Math.PI * 2); ctx.fill();
  }
  for (const p of world.particles) { ctx.globalAlpha = Math.max(0, p.life / 0.45); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, 3, 3); }
  ctx.globalAlpha = 1; skiff(ctx, world); hud(ctx, world);
  if (world.hitFlash > 0) { ctx.fillStyle = 'rgba(255,45,65,' + (world.hitFlash * 0.42) + ')'; ctx.fillRect(0, 0, WIDTH, HEIGHT); }
  if (screen === 'title') panel(ctx, 'STARFALL HARVEST', 'Catch the shards. Dodge the rocks.', 'A quiet sky. A hungry skiff. How long can you keep the streak?');
  if (screen === 'paused') panel(ctx, 'PAUSED', 'The starfield is holding its breath.', 'Press P or Esc to return to the harvest.');
  if (screen === 'over') {
    panel(ctx, 'GAME OVER', 'FINAL SCORE  ' + String(world.score).padStart(6, '0') + '     •     BEST  ' + world.best, 'WAVE REACHED  ' + world.wave);
    ctx.textAlign = 'center'; ctx.font = '700 17px system-ui'; ctx.fillStyle = '#ffd35c'; ctx.fillText('PRESS SPACE OR CLICK TO PLAY AGAIN', 480, 454); ctx.textAlign = 'left';
  }
  if (muted) { ctx.textAlign = 'right'; ctx.font = '12px system-ui'; ctx.fillStyle = '#93a6c7'; ctx.fillText('MUTED', 930, 92); }
}
