// A small seeded random generator (mulberry32): one stream per session, so a seed
// always deals the same night. Used only for the background stars and the soft
// drift of the dial's glow; the puzzle itself is fixed, never random.

/** Make a generator that returns a number in [0, 1) on every call. */
export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick an integer in [min, max) from a generator. */
export function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min));
}
