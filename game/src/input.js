// Feathered Fugitive — keyboard and mouse input, edge-triggered.
// One job: turn raw DOM events into "held" and "just pressed" answers the
// game asks once per frame, so a key never fires twice for one press.

export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.pressed = new Set();
    this.clicks = []; // {x, y, button} in canvas coordinates
    this.mouse = { x: 0, y: 0 };
    this.canvas = canvas;

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat) this.pressed.add(e.code);
      this.held.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.held.delete(e.code));
    window.addEventListener('blur', () => this.held.clear());

    const toCanvas = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (clientX - rect.left) * (canvas.width / rect.width),
        y: (clientY - rect.top) * (canvas.height / rect.height),
      };
    };
    canvas.addEventListener('pointerdown', (e) => {
      const p = toCanvas(e.clientX, e.clientY);
      this.mouse = p;
      this.clicks.push({ x: p.x, y: p.y, button: e.button });
      e.preventDefault();
    });
    canvas.addEventListener('pointermove', (e) => {
      this.mouse = toCanvas(e.clientX, e.clientY);
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  isDown(...codes) {
    return codes.some((c) => this.held.has(c));
  }

  wasPressed(...codes) {
    return codes.some((c) => this.pressed.has(c));
  }

  takeClicks() {
    const out = this.clicks;
    this.clicks = [];
    return out;
  }

  // Called at the end of each frame: edges live exactly one frame.
  endFrame() {
    this.pressed.clear();
  }
}
