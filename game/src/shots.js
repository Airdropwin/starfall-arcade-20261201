export function stageShot(world, shot) {
  if (!shot) return 'title';
  if (shot === 'start') {
    world.time = 5.4; world.playerX = 480; world.best = 5220;
    world.shards = [{ x: 190, y: 150, r: 13, phase: 0.2 }, { x: 775, y: 278, r: 13, phase: 1.2 }];
    world.rocks = [{ x: 660, y: 180, r: 18, angle: 0.4 }];
    return 'title';
  }
  world.playerX = 480;
  world.score = shot === 'end' ? 2840 : shot === 'storm' ? 1860 : 430;
  world.best = Math.max(5220, world.score + 480);
  world.combo = shot === 'storm' ? 5 : shot === 'play' ? 3 : 1;
  world.wave = shot === 'storm' ? 8 : shot === 'play' ? 2 : 6;
  world.lives = shot === 'end' ? 0 : shot === 'storm' ? 2 : 3;
  world.time = 12.4; world.waveClock = 8; world.banner = shot === 'storm' ? 0 : 0;
  world.wind = shot === 'storm' ? 72 : 0; world.gustClock = 3.8;
  world.message = shot === 'end' ? 'Cinder rock hit!' : shot === 'play' ? 'GRAZE!' : '';
  world.messageTime = shot === 'play' ? 0.5 : 0;
  if (shot === 'end') { world.ended = true; world.score = 2840; world.best = 5220; }
  if (shot === 'play') {
    world.shards = [
      { x: 220, y: 284, r: 13, phase: 0.4, zig: false }, { x: 627, y: 188, r: 13, phase: 1.4, zig: false },
      { x: 771, y: 376, r: 13, phase: 2.4, zig: false }, { x: 370, y: 120, r: 13, phase: 0.9, zig: false },
    ];
    world.rocks = [{ x: 540, y: 320, r: 19, angle: 0.4 }, { x: 824, y: 255, r: 15, angle: 1.2 }];
  }
  if (shot === 'storm') {
    world.shards = Array.from({ length: 15 }, (_, i) => ({
      x: 60 + (i * 173) % 840, y: 55 + (i * 83) % 500, r: 13, phase: i * 0.7, zig: i % 2 === 0,
    }));
    world.rocks = Array.from({ length: 9 }, (_, i) => ({
      x: 92 + (i * 107) % 780, y: 80 + (i * 59) % 400, r: i % 3 ? 13 : 20, angle: i * 0.31,
    }));
    world.pickups = [{ x: 310, y: 322, kind: 'shield', r: 12 }, { x: 692, y: 205, kind: 'slow', r: 12 }];
    world.banner = 1.7;
  }
  if (shot === 'end') {
    world.shards = [{ x: 205, y: 250, r: 13, phase: 0.5 }, { x: 752, y: 330, r: 13, phase: 1.5 }];
    world.rocks = [{ x: 580, y: 516, r: 20, angle: 0.7 }];
  }
  return shot === 'end' ? 'over' : 'play';
}
