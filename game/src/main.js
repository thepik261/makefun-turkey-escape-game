// Turkey Run — bootstrap: wire the canvas, input and the animation loop.
// Supports ?shot=start|play|end|escaped&seed=N for deterministic screenshots.
import { makeGame } from './game.js';
import { makeInput } from './input.js';
import { ensureAudio, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const game = makeGame(canvas);

game.input = makeInput(canvas, {
  onAction() { ensureAudio(); },
  onPause() { game.togglePause(); },
  onMute() { game.setMuted(toggleMute()); },
  onRestart() {
    if (game.state.phase !== 'play') game.startRun();
  },
});

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 0) || undefined;
if (shot) {
  game.applyShot(shot, seed);
  // One still frame for the screenshot; the loop keeps the scene alive.
} else {
  // Idle title animation until the player starts.
}

function loop(now) {
  game.frame(now);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
