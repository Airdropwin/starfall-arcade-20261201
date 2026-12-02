export function createInput(canvas, onWake) {
  const keys = new Set();
  const state = { left: false, right: false, pointerX: null, pointerActive: false, confirm: false, pause: false, mute: false };
  const down = (event) => {
    if (['ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    keys.add(event.key.toLowerCase()); onWake();
    if (event.key === ' ' || event.key === 'Enter') state.confirm = true;
    if (event.key.toLowerCase() === 'p' || event.key === 'Escape') state.pause = true;
    if (event.key.toLowerCase() === 'm') state.mute = true;
  };
  const up = (event) => keys.delete(event.key.toLowerCase());
  const pointer = (event) => {
    const box = canvas.getBoundingClientRect();
    state.pointerX = (event.clientX - box.left) / box.width * 960;
    state.pointerActive = true; onWake();
  };
  const click = () => { state.confirm = true; state.pointerActive = true; onWake(); };
  window.addEventListener('keydown', down); window.addEventListener('keyup', up);
  canvas.addEventListener('pointermove', pointer); canvas.addEventListener('pointerdown', click);
  return {
    state,
    sample() {
      state.left = keys.has('arrowleft') || keys.has('a');
      state.right = keys.has('arrowright') || keys.has('d');
      if (state.left || state.right) state.pointerActive = false;
      return state;
    },
    consume(name) { const value = state[name]; state[name] = false; return value; },
  };
}
