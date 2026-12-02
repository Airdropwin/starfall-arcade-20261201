import { WIDTH, HEIGHT, FIXED_STEP, MAX_FRAME } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, stepWorld } from './world.js';
import { hashSeed } from './random.js';
import { renderGame } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const query = new URLSearchParams(location.search);
const seeded = Number(query.get('seed') || 1);
let world = createWorld(seeded);
let screen = stageShot(world, query.get('shot'));
let muted = false;
let accumulator = 0;
let previous = 0;
let readyFrames = 0;
const audio = createAudio();
const input = createInput(canvas, () => audio.resume());

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(WIDTH * dpr); canvas.height = Math.round(HEIGHT * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize); resize();
document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'play') screen = 'paused'; });

function freshRun() {
  world = createWorld(hashSeed(seeded, Math.floor(performance.now()))); screen = 'play'; accumulator = 0;
}

function handleEvents() {
  for (const event of world.events.splice(0)) {
    if (event.type === 'catch') audio.catch(event.combo);
    if (event.type === 'graze') audio.graze();
    if (event.type === 'shield') audio.shield();
    if (event.type === 'hit') audio.hit();
    if (event.type === 'clear') audio.clear();
    if (event.type === 'over') audio.over();
  }
}

function frame(now) {
  const elapsed = Math.min(MAX_FRAME, Math.max(0, (now - previous) / 1000 || 0));
  previous = now;
  input.sample();
  if (input.consume('mute')) { muted = !muted; audio.setMuted(muted); }
  if (input.consume('pause')) {
    if (screen === 'play') screen = 'paused'; else if (screen === 'paused') screen = 'play';
  }
  if (input.consume('confirm')) {
    if (screen === 'title' || screen === 'over') freshRun();
    else if (screen === 'paused') screen = 'play';
  }
  // A staged ?shot= scene is a still for the screenshot: never step it, so the
  // shards, rocks and banners stageShot placed stay exactly where they were put.
  if (screen === 'play' && !query.has('shot')) {
    accumulator += elapsed;
    while (accumulator >= FIXED_STEP) {
      stepWorld(world, FIXED_STEP, input.state); accumulator -= FIXED_STEP;
      if (world.ended) { screen = 'over'; break; }
    }
    handleEvents();
  }
  renderGame(ctx, world, screen, muted);
  if (query.has('shot')) {
    readyFrames++;
    if (readyFrames >= 2) window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
