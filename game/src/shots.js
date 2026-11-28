// The screenshot scenes behind ?shot=start|late|breath. Each one plays the real
// rules forward from a fresh world, steered by a gentle autopilot that turns
// the ring toward the nearest unsettled star slowly enough to settle it, so
// the frame is what a real session looks like at that point, and the same seed
// always gives the same frame.

import { STEP } from './tuning.js';
import { createWorld, progressOf, starAngle, stepWorld, wrapAngle } from './dial.js';

/** The autopilot never asks for more than this share of a full turn. */
const PILOT_TURN = 0.42;
/** Steps of simulation the autopilot may spend on one scene. */
const MAX_STEPS = 60 * 240;

/**
 * Turn toward the nearest unsettled star's guide, gently: full turn when far,
 * a slow drift when close, so the ring is under the settle speed at the guide.
 */
function autopilot(world) {
  let bestGap = Infinity;
  let bestTurn = 0;
  for (let index = 0; index < world.stars.length; index += 1) {
    const star = world.stars[index];
    if (star.settled) continue;
    const gap = wrapAngle(star.guideAngle - starAngle(world, index));
    if (Math.abs(gap) < Math.abs(bestGap)) {
      bestGap = gap;
      bestTurn = Math.max(-PILOT_TURN, Math.min(PILOT_TURN, gap * 1.6));
    }
  }
  return bestTurn;
}

/** Play forward until `target` stars have settled (or the step cap), then stop. */
function playUntilSettled(world, target) {
  for (let step = 0; step < MAX_STEPS && progressOf(world) * 8 < target; step += 1) {
    stepWorld(world, STEP, autopilot(world));
  }
  return world;
}

/**
 * Set a fresh world to the named scene and return the screen to draw over it:
 * start (fresh, bright), late (six stars settled, the night deep), or breath
 * (all eight settled, mid-way through the first slow breath in).
 */
export function stageShot(name) {
  const world = createWorld();
  if (name === 'late') {
    playUntilSettled(world, 6);
    return { world, screen: 'play' };
  }
  if (name === 'breath') {
    playUntilSettled(world, 8);
    world.breathTime = 2.0;
    return { world, screen: 'breath' };
  }
  return { world, screen: 'play' };
}
