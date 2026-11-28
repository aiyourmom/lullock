// Lullock's one puzzle: a ring of eight stars the player turns, slowly, until
// each star drifts into its guide and settles. Nothing here hurries: the ring
// glides, a star only settles when the ring is moving gently, and there is no
// way to fail. Settling a star deepens the night one step; settling all eight
// opens the breathing cue.
//
// A star belongs to one guide (star i to guide i). Guides sit at irregular
// angles, so each star needs the ring at its own angle, and the player turns
// the ring back and forth to catch them one by one. A settled star leaves the
// ring and stays at its guide, glowing.

import { BREATH, DIAL, NIGHT } from './tuning.js';

/** The guides' angles, in radians: one per star, spread unevenly around the ring,
 * so each star needs the ring at its own angle and the player turns back and
 * forth to catch them one by one. No star starts near its guide. */
export const GUIDE_ANGLES = [0.1, 1.585, 3.071, 4.556, 6.042, 1.244, 2.729, 4.215];

/** The ring must be turning no faster than this, in radians a second, to settle a star. */
export const SETTLE_MAX_SPEED = 0.25;

/** Wrap an angle difference into (-PI, PI]. */
export function wrapAngle(angle) {
  const twoPi = Math.PI * 2;
  let wrapped = angle % twoPi;
  if (wrapped <= -Math.PI) wrapped += twoPi;
  if (wrapped > Math.PI) wrapped -= twoPi;
  return wrapped;
}

/** A fresh night: no stars settled, the ring at rest, the sky still dusk. */
export function createWorld() {
  return {
    ringAngle: 0.3,
    ringSpeed: 0,
    stars: GUIDE_ANGLES.map((guideAngle, index) => ({
      relAngle: (index * Math.PI * 2) / DIAL.starCount,
      guideAngle,
      settled: false,
    })),
    phase: 'play',
    breathTime: 0,
    /** How many chimes have sounded; the sound layer reads it to fade the chime. */
    chimes: 0,
  };
}

/** How far the night has deepened, 0 at the first turn and 1 when all stars settle. */
export function progressOf(world) {
  const settled = world.stars.filter((star) => star.settled).length;
  return settled / DIAL.starCount;
}

/** The veil's darkness now, 0 (dusk) to 1 (deep night). */
export function veilOf(world) {
  return NIGHT.veilStart + (NIGHT.veilEnd - NIGHT.veilStart) * progressOf(world);
}

/** The ambient volume now, 1 at the first turn fading toward quiet. */
export function volumeOf(world) {
  return NIGHT.volumeStart + (NIGHT.volumeEnd - NIGHT.volumeStart) * progressOf(world);
}

/** Where star `index` sits right now: on the ring, or glowing at its guide. */
export function starAngle(world, index) {
  const star = world.stars[index];
  if (star.settled) return star.guideAngle;
  return wrapAngle(world.ringAngle + star.relAngle);
}

/**
 * Advance the world one fixed step. `turn` is -1 (counter-clockwise), 0, or 1
 * (clockwise), already scaled by the caller; the ring eases toward it, never
 * jumps. Returns true when a star settles on this step.
 */
export function stepWorld(world, dt, turn) {
  if (world.phase === 'breath') {
    world.breathTime += dt;
    return false;
  }
  const target = turn * DIAL.maxTurnSpeed;
  const ease = 1 - Math.exp(-dt * 3.5);
  world.ringSpeed += (target - world.ringSpeed) * ease;
  world.ringAngle = wrapAngle(world.ringAngle + world.ringSpeed * dt);
  let settledOne = false;
  for (let index = 0; index < world.stars.length; index += 1) {
    const star = world.stars[index];
    if (star.settled) continue;
    const gap = Math.abs(wrapAngle(star.guideAngle - (world.ringAngle + star.relAngle)));
    if (gap < DIAL.snapWindow && Math.abs(world.ringSpeed) < SETTLE_MAX_SPEED) {
      star.settled = true;
      world.chimes += 1;
      settledOne = true;
    }
  }
  if (world.stars.every((star) => star.settled)) {
    world.phase = 'breath';
    world.breathTime = 0;
  }
  return settledOne;
}

/** The breathing cue's state: which breath, in or out, and how far through it, 0 to 1. */
export function breathState(world) {
  const cycle = BREATH.inSeconds + BREATH.outSeconds;
  const total = BREATH.breaths * cycle;
  const time = Math.min(world.breathTime, total);
  const breath = Math.min(Math.floor(time / cycle) + 1, BREATH.breaths);
  const inCycle = time % cycle;
  if (inCycle < BREATH.inSeconds) {
    return { breath, phase: 'in', t: inCycle / BREATH.inSeconds, done: world.breathTime >= total };
  }
  return { breath, phase: 'out', t: (inCycle - BREATH.inSeconds) / BREATH.outSeconds, done: world.breathTime >= total };
}
