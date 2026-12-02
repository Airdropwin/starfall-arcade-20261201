import { HEIGHT, WIDTH, PLAYER_Y, PLAYER_SPEED, PLAYER_RADIUS, GRAZE_RADIUS, START_LIVES, SHARD_SCORE, GRAZE_SCORE, MAX_COMBO, WAVE_SECONDS } from './config.js';
import { makeRandom } from './random.js';

export function createWorld(seed = 1) {
  const random = makeRandom(seed);
  const world = {
    random, time: 0, score: 0, best: Number(localStorage.getItem('starfall-best') || 0), lives: START_LIVES,
    wave: 1, combo: 1, playerX: WIDTH / 2, shards: [], rocks: [], pickups: [], particles: [], comets: [],
    spawnClock: 0, waveClock: 0, invulnerable: 0, shield: 0, slow: 0, wind: 0, gustClock: 0,
    banner: 0, hitFlash: 0, message: '', messageTime: 0, events: [], ended: false,
  };
  world.emit = (type, data = {}) => world.events.push({ type, ...data });
  return world;
}

function burst(world, x, y, color, count = 8) {
  for (let i = 0; i < count; i++) {
    const angle = world.random.range(0, Math.PI * 2);
    const speed = world.random.range(35, 145);
    world.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.45, color });
  }
}

function spawn(world) {
  const r = world.random;
  const x = r.range(50, WIDTH - 50);
  const speed = 135 + world.wave * 13;
  if (r.next() < 0.63) {
    world.shards.push({ x, y: -25, r: 13, vx: r.range(-18, 18), vy: speed, phase: r.range(0, 7), zig: world.wave >= 3 && r.next() < 0.45, grazed: false });
  } else {
    const big = world.wave < 5 || r.next() < 0.58;
    world.rocks.push({ x, y: -26, r: big ? 19 : 12, vx: r.range(-30, 30), vy: speed * (big ? 0.8 : 1.15), big, split: false, angle: r.range(0, 6) });
  }
  if (r.next() < 0.045) {
    const kinds = ['shield', 'slow'];
    world.pickups.push({ x: r.range(45, WIDTH - 45), y: -20, kind: r.pick(kinds), vy: speed * 0.7, r: 12 });
  }
}

function collide(world, dt) {
  const px = world.playerX, py = PLAYER_Y;
  for (let i = world.shards.length - 1; i >= 0; i--) {
    const s = world.shards[i];
    if (Math.hypot(s.x - px, s.y - py) < s.r + PLAYER_RADIUS) {
      world.shards.splice(i, 1); world.combo = Math.min(MAX_COMBO, world.combo + 1);
      world.score += SHARD_SCORE * world.combo; burst(world, s.x, s.y, '#ffd35c', 10); world.emit('catch', { combo: world.combo });
    } else if (!s.grazed && Math.hypot(s.x - px, s.y - py) < s.r + GRAZE_RADIUS) {
      s.grazed = true; world.score += GRAZE_SCORE; world.message = 'GRAZE!'; world.messageTime = 0.65;
      world.emit('graze');
    }
    if (s.y > HEIGHT + 24) { world.shards.splice(i, 1); world.combo = 1; }
  }
  if (world.invulnerable <= 0) {
    for (let i = world.rocks.length - 1; i >= 0; i--) {
      const rock = world.rocks[i];
      if (Math.hypot(rock.x - px, rock.y - py) < rock.r + PLAYER_RADIUS - 4) {
        if (world.shield > 0) { world.shield = 0; world.rocks.splice(i, 1); world.emit('shield'); burst(world, px, py, '#72d9ff', 16); }
        else {
          world.lives--; world.invulnerable = 1.5; world.hitFlash = 0.32; world.combo = 1;
          world.message = 'Cinder rock hit!'; world.messageTime = 1.2; world.emit('hit'); burst(world, px, py, '#ff646f', 18);
          world.rocks.splice(i, 1);
          if (world.lives <= 0) {
            world.ended = true; world.best = Math.max(world.best, world.score);
            localStorage.setItem('starfall-best', String(world.best)); world.emit('over');
          }
        }
        break;
      }
    }
  }
  for (let i = world.pickups.length - 1; i >= 0; i--) {
    const item = world.pickups[i];
    if (Math.hypot(item.x - px, item.y - py) < item.r + 25) {
      if (item.kind === 'shield') world.shield = 1; else world.slow = 5;
      world.pickups.splice(i, 1); world.message = item.kind === 'shield' ? 'SHIELD CHARGED' : 'SLOW FIELD'; world.messageTime = 1;
      burst(world, item.x, item.y, item.kind === 'shield' ? '#72d9ff' : '#b58aff', 12);
    }
  }
}

export function stepWorld(world, dt, controls) {
  if (world.ended) return;
  world.time += dt; world.waveClock += dt; world.invulnerable = Math.max(0, world.invulnerable - dt);
  world.hitFlash = Math.max(0, world.hitFlash - dt); world.messageTime = Math.max(0, world.messageTime - dt);
  world.banner = Math.max(0, world.banner - dt); world.slow = Math.max(0, world.slow - dt);
  const move = (controls.right ? 1 : 0) - (controls.left ? 1 : 0);
  if (controls.pointerActive && controls.pointerX !== null) world.playerX += (controls.pointerX - world.playerX) * Math.min(1, dt * 16);
  else world.playerX += move * PLAYER_SPEED * dt;
  world.playerX = Math.max(34, Math.min(WIDTH - 34, world.playerX));
  if (world.wave >= 7) {
    world.gustClock -= dt;
    if (world.gustClock <= 0) { world.wind = world.random.range(-90, 90); world.gustClock = world.random.range(3.2, 5.5); }
  } else world.wind = 0;
  world.spawnClock -= dt;
  if (world.spawnClock <= 0) { spawn(world); world.spawnClock = Math.max(0.24, 0.86 - world.wave * 0.055); }
  if (world.waveClock >= WAVE_SECONDS + world.wave * 1.5) {
    world.waveClock = 0; world.wave++; world.banner = 2; world.score += 100; world.emit('clear', { wave: world.wave - 1 });
  }
  const slow = world.slow > 0 ? 0.5 : 1;
  for (const shard of world.shards) {
    shard.phase += dt * 3; shard.x += (shard.vx + (shard.zig ? Math.sin(shard.phase) * 100 : 0) + world.wind) * dt;
    shard.y += shard.vy * slow * dt;
  }
  for (let i = world.rocks.length - 1; i >= 0; i--) {
    const rock = world.rocks[i]; rock.angle += dt * 0.8; rock.x += rock.vx * dt; rock.y += rock.vy * slow * dt;
    if (world.wave >= 5 && rock.big && !rock.split && rock.y > HEIGHT * 0.5) {
      rock.split = true; rock.big = false; rock.r = 13;
      world.rocks.push({ ...rock, x: rock.x - 13, vx: -125, vy: rock.vy * 1.3, big: false, split: true });
      world.rocks.push({ ...rock, x: rock.x + 13, vx: 125, vy: rock.vy * 1.3, big: false, split: true });
      world.rocks.splice(i, 1);
    }
  }
  for (const item of world.pickups) item.y += item.vy * slow * dt;
  for (let i = world.comets.length - 1; i >= 0; i--) {
    const comet = world.comets[i]; comet.x += comet.vx * dt; comet.y += comet.vy * dt;
    if (Math.hypot(comet.x - world.playerX, comet.y - PLAYER_Y) < 34) { world.score += 50; world.comets.splice(i, 1); world.message = '+50 COMET'; world.messageTime = 0.8; world.emit('catch', { combo: 5 }); }
    else if (comet.x < -60 || comet.x > WIDTH + 60) world.comets.splice(i, 1);
  }
  if (world.random.next() < dt * 0.012) world.comets.push({ x: -30, y: world.random.range(100, 420), vx: 300, vy: 0, r: 12 });
  for (const particle of world.particles) { particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.life -= dt; particle.vy += 50 * dt; }
  world.particles = world.particles.filter((p) => p.life > 0);
  world.shards = world.shards.filter((s) => s.y < HEIGHT + 40);
  world.rocks = world.rocks.filter((r) => r.y < HEIGHT + 50);
  world.pickups = world.pickups.filter((p) => p.y < HEIGHT + 30);
  collide(world, dt);
}
