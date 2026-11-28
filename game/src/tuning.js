// Lullock tuning: every number and colour in one place. The playfield is a fixed
// 1280x800 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size. Nothing here moves fast: the whole session is slow
// on purpose, and every value that changes with progress changes smoothly.

export const FIELD = { width: 1280, height: 800 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The dial: one ring the player turns, eight stars to settle into their guides. */
export const DIAL = {
  centreX: 640,
  centreY: 400,
  outerRadius: 250,
  innerRadius: 150,
  starCount: 8,
  /** The fastest the ring may turn, radians a second: slow on purpose. */
  maxTurnSpeed: 0.55,
  /** How close a star must come to its guide, in radians, to settle. */
  snapWindow: 0.075,
  /** How far a settled star may drift from its guide before it un-settles: never. */
  guideGlow: 26,
};

/** Night deepening: how the scene dims and the sound quiets as stars settle. */
export const NIGHT = {
  /** Veil darkness at rest (no stars settled) and at full settle, 0 to 1. */
  veilStart: 0.0,
  veilEnd: 0.62,
  /** Ambient volume at rest and at full settle, 0 to 1. */
  volumeStart: 0.5,
  volumeEnd: 0.08,
  /** How many background stars appear as the night deepens. */
  skyStars: 90,
};

/** The closing breathing cue: seconds per slow breath in and out, and how many breaths. */
export const BREATH = {
  inSeconds: 4,
  outSeconds: 6,
  breaths: 3,
};

export const PALETTE = {
  duskTop: '#2e3a5e',
  duskBottom: '#7a6a8f',
  nightTop: '#0a0e22',
  nightBottom: '#1b2340',
  ring: '#8d97c4',
  ringDim: '#5a5f8c',
  guide: '#c9b98a',
  star: '#ffe9a8',
  starSettled: '#ffd66e',
  moon: '#f4ead0',
  text: '#f2ede1',
  muted: '#b9b4c8',
  breath: '#cfe0ff',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
