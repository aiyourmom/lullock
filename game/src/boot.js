// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The session moves between three screens: title, play
// and the closing breath. Leaving the tab pauses nothing — there is no timer
// to lose — but the sound fades with the tab, as a lullaby should.
//
// ?seed=N fixes the background stars. ?shot=start|late|breath (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { STEP } from './tuning.js';
import { createRandom } from './random.js';
import { breathState, createWorld, stepWorld, volumeOf } from './dial.js';
import { createInput } from './input.js';
import { createRenderer } from './draw.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const sound = createSound();

function runShot(name) {
  const scene = stageShot(name);
  const renderer = createRenderer(canvas, createRandom(seed));
  let painted = 0;
  function paint() {
    renderer.draw(scene.world, scene.screen, false, 12);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  const renderer = createRenderer(canvas, createRandom(seed));
  const world = createWorld();
  let screen = 'title';
  let accumulator = 0;
  let last = performance.now();
  let announcedSettled = 0;

  function announce(message) {
    status.textContent = message;
  }

  function begin() {
    screen = 'play';
    sound.start();
    announce('Playing. Turn the ring slowly to settle the stars.');
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (input.takeConfirm() && (screen === 'title' || (screen === 'breath' && breathState(world).done))) {
      if (screen === 'title') begin();
      else {
        const fresh = createWorld();
        world.ringAngle = fresh.ringAngle;
        world.ringSpeed = 0;
        world.stars = fresh.stars;
        world.phase = 'play';
        world.breathTime = 0;
        world.chimes = 0;
        announcedSettled = 0;
        screen = 'play';
        announce('Playing. Turn the ring slowly to settle the stars.');
      }
    }
    if (input.takeMute()) {
      sound.toggleMute();
      announce(sound.isMuted() ? 'Sound off.' : 'Sound on.');
    }
    if (screen === 'play') {
      while (accumulator >= STEP) {
        const settled = stepWorld(world, STEP, input.turn());
        if (settled) {
          sound.chime(volumeOf(world));
          announcedSettled += 1;
          announce(`Star ${announcedSettled} of 8 settled. The night deepens.`);
        }
        accumulator -= STEP;
        if (world.phase === 'breath') {
          screen = 'breath';
          announce('All eight stars settled. Breathe with the circle.');
          break;
        }
      }
    } else if (screen === 'breath') {
      while (accumulator >= STEP) {
        stepWorld(world, STEP, 0);
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    sound.setVolume(screen === 'play' || screen === 'breath' ? volumeOf(world) : 0.4);
    renderer.draw(world, screen, sound.isMuted(), now / 1000);
  }

  announce('Lullock. Press Space or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
