// Feathered Fugitive — bootstrap and the frame loop.
// One job: wire canvas, input, audio, game and renderer together, run the
// loop, route clicks to the on-screen buttons, and expose a small debug
// handle the maker's own playtests read.

import { VIEW } from './config.js';
import { AudioEngine } from './audio.js';
import { Input } from './input.js';
import { Game } from './game.js';
import { Renderer } from './render.js';
import { applyShotMode } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');

const audio = new AudioEngine();
const input = new Input(canvas);
const game = new Game(audio);
const renderer = new Renderer(ctx);

// The title screen runs a live demo behind it: the turkey runs on autopilot.
game.demo = true;
game.state = 'title';
game.autopilot = true;
applyShotMode(game, window.location.search);
if (game.state === 'title') {
  game.demo = true;
  game.autopilot = true;
}

function clickHit(button, c) {
  return c.x >= button.x && c.x <= button.x + button.w && c.y >= button.y && c.y <= button.y + button.h;
}

function handleClicks() {
  const clicks = input.takeClicks();
  if (clicks.length === 0) return;
  for (const c of clicks) {
    audio.unlock();
    const hit = renderer.buttons.find((b) => clickHit(b, c));
    if (hit) {
      audio.click();
      if (hit.id === 'start') game.startRun();
      else if (hit.id === 'restart') game.startRun();
      else if (hit.id === 'resume') game.togglePause();
      continue;
    }
    // A click anywhere else is a jump (or a dash on right-click) mid-run.
    if (game.state === 'playing') {
      if (c.button === 2) game.doDash();
      else if (c.y > 420) game.tryHide();
      else game.doJump();
    } else if (game.state === 'title') {
      game.startRun();
    }
  }
}

function handleKeys() {
  if (input.wasPressed('Enter', 'Space') && (game.state === 'title' || game.state === 'caught' || game.state === 'escaped')) {
    audio.unlock();
    game.startRun();
  }
  if (input.wasPressed('KeyR') && (game.state === 'caught' || game.state === 'escaped' || game.state === 'playing')) {
    audio.unlock();
    game.startRun();
  }
  if (input.wasPressed('KeyP', 'Escape')) game.togglePause();
  if (input.wasPressed('KeyM')) audio.toggleMute();
  if (input.wasPressed('KeyG')) audio.gobble();
}

let last = performance.now();
let frames = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  frames += 1;
  handleClicks();
  handleKeys();
  game.update(dt, input);
  renderer.draw(game, game.world, input.mouse);
  input.endFrame();
  requestAnimationFrame(loop);
}

// Debug handle for the maker's own playtests: state, score, and controls.
window.__turkeyGame = {
  game,
  state: () => game.state,
  score: () => game.score,
  distance: () => game.distance,
  lives: () => game.lives,
  gap: () => game.gap,
  frames: () => frames,
  start: () => game.startRun(),
  jump: () => game.doJump(),
  dash: () => game.doDash(),
};

requestAnimationFrame(loop);
