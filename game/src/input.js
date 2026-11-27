// Gobble Run — keyboard and mouse input.
// Keys are tracked by code so layout does not matter. Clicks are tested
// against the button rectangles the renderer registers each frame.
export function makeInput(canvas, onAction) {
  const input = {
    keys: Object.create(null),
    pressed: Object.create(null),
    mouse: { x: -1, y: -1 },
    hover: null,
    buttons: [],
  };

  const GAME_KEYS = [
    'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyP', 'KeyM', 'KeyR', 'Enter',
  ];

  window.addEventListener('keydown', (e) => {
    if (GAME_KEYS.includes(e.code)) e.preventDefault();
    if (!e.repeat) {
      input.pressed[e.code] = true;
      onAction('key', e.code);
    }
    input.keys[e.code] = true;
  });
  window.addEventListener('keyup', (e) => {
    input.keys[e.code] = false;
  });
  window.addEventListener('blur', () => {
    input.keys = Object.create(null);
  });

  function toGameCoords(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toGameCoords(e);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.hover = null;
    for (const b of input.buttons) {
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        input.hover = b.id;
      }
    }
  });
  canvas.addEventListener('click', (e) => {
    const p = toGameCoords(e);
    for (const b of input.buttons) {
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        onAction('click', b.id);
        return;
      }
    }
    onAction('click', null);
  });

  input.isDown = (...codes) => codes.some((c) => input.keys[c]);
  input.wasPressed = (code) => {
    const hit = !!input.pressed[code];
    input.pressed[code] = false;
    return hit;
  };
  input.clearPressed = () => {
    input.pressed = Object.create(null);
  };
  return input;
}
