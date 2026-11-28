// Lullock's sound: nothing recorded, nothing fetched — two soft oscillators
// through a low-pass filter, made by WebAudio and faded as the night deepens.
// The browser only lets sound start after a gesture, so the pad begins on the
// player's first turn and the chime on the first star that settles.

/** The pad's two voices, a fifth apart, low and warm. */
const PAD_FREQUENCIES = [110, 164.81];

/** A settle chime, one soft note, quieter with every star. */
const CHIME_FREQUENCY = 660;

/** Make the sound layer. It stays silent until start() is called from a gesture. */
export function createSound() {
  let context = null;
  let master = null;
  let padGain = null;
  let muted = false;
  let started = false;

  function start() {
    if (started) return;
    started = true;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (AudioContext === undefined) return;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      filter.connect(master);
      padGain = context.createGain();
      padGain.gain.value = 0.5;
      padGain.connect(filter);
      for (const frequency of PAD_FREQUENCIES) {
        const voice = context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = frequency;
        voice.connect(padGain);
        voice.start();
      }
      const lfo = context.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.08;
      const lfoGain = context.createGain();
      lfoGain.gain.value = 0.12;
      lfo.connect(lfoGain);
      lfoGain.connect(padGain.gain);
      lfo.start();
    } catch {
      context = null;
    }
  }

  /** Set the pad's loudness, 0 to 1: called every frame from the night's volume. */
  function setVolume(level) {
    if (context === null || master === null) return;
    const target = muted ? 0 : level * 0.35;
    master.gain.setTargetAtTime(target, context.currentTime, 1.2);
  }

  /** One soft chime when a star settles, fading with the night. */
  function chime(level) {
    if (context === null || master === null || muted) return;
    try {
      const voice = context.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = CHIME_FREQUENCY;
      const gain = context.createGain();
      const peak = 0.12 * (1 - level * 0.6);
      gain.gain.setValueAtTime(0, context.currentTime);
      gain.gain.linearRampToValueAtTime(peak, context.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 2.2);
      voice.connect(gain);
      gain.connect(master);
      voice.start();
      voice.stop(context.currentTime + 2.3);
    } catch {
      // A chime that cannot play is a silence, never an error the player sees.
    }
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  function isMuted() {
    return muted;
  }

  return { start, setVolume, chime, toggleMute, isMuted };
}
