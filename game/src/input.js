// Lullock's input: drag the ring with the mouse or a finger, or hold an arrow
// key to turn it. The ring never jumps — dragging sets a gentle target speed
// and the world eases toward it. Space or a click confirms (begin, begin again);
// M toggles the sound.

/** The turn speed a full drag or a held key asks for, as a share of the max.
 * A held key must stay under the settle speed (0.25 rad/s), or keyboard-only
 * play could never settle a star: 0.35 x 0.55 = 0.19 rad/s, gentle by design. */
const DRAG_TURN = 0.8;
const KEY_TURN = 0.35;

/** Wire the canvas and the keyboard. Returns the turn to apply this frame. */
export function createInput(canvas) {
  let keys = 0;
  let dragging = false;
  let dragTurn = 0;
  let lastX = 0;
  let confirmPressed = false;
  let mutePressed = false;

  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastX = event.clientX;
    dragTurn = 0;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const delta = event.clientX - lastX;
    lastX = event.clientX;
    dragTurn = Math.max(-1, Math.min(1, (delta / 14) * DRAG_TURN));
  });
  function endDrag() {
    dragging = false;
    dragTurn = 0;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.key === 'ArrowLeft') keys -= 1;
    if (event.key === 'ArrowRight') keys += 1;
    if (event.key === ' ') {
      confirmPressed = true;
      event.preventDefault();
    }
    if (event.key === 'm' || event.key === 'M') mutePressed = true;
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft') keys += 1;
    if (event.key === 'ArrowRight') keys -= 1;
  });

  /** The turn for this frame, -1 to 1, from drag or keys, whichever is stronger. */
  function turn() {
    const keyTurn = Math.max(-1, Math.min(1, keys)) * KEY_TURN;
    return Math.abs(dragTurn) > Math.abs(keyTurn) ? dragTurn : keyTurn;
  }

  /** True once when Space is pressed or the canvas is clicked to begin. */
  function takeConfirm() {
    const pressed = confirmPressed;
    confirmPressed = false;
    return pressed;
  }

  /** True once when M is pressed: the sound toggle. */
  function takeMute() {
    const pressed = mutePressed;
    mutePressed = false;
    return pressed;
  }

  /** The canvas click itself also confirms: listen once per press here. */
  canvas.addEventListener('click', () => {
    confirmPressed = true;
  });

  return { turn, takeConfirm, takeMute };
}
