// Turkey Run — keyboard, mouse and touch input. One object the game loop
// polls; jump is edge-triggered so a held key cannot double-jump forever.
export function makeInput(canvas, hooks) {
  const input = {
    jumpPressed: false,
    duckHeld: false,
    consumeJump() {
      const j = this.jumpPressed;
      this.jumpPressed = false;
      return j;
    },
  };

  function onJump() {
    input.jumpPressed = true;
    hooks.onAction();
  }

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      onJump();
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      input.duckHeld = true;
      hooks.onAction();
    } else if (e.code === 'KeyP') {
      hooks.onPause();
    } else if (e.code === 'KeyM') {
      hooks.onMute();
    } else if (e.code === 'KeyR' || e.code === 'Enter') {
      hooks.onRestart();
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown' || e.code === 'KeyS') input.duckHeld = false;
  });
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    onJump();
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  return input;
}
