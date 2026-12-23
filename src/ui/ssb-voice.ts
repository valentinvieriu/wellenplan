// A voice in SSB, tuned right or wrong. A voice is a ladder of tones: a deep
// one and its multiples. When the radio's own carrier is off, every tone moves
// by the same number of hertz, and they are no longer multiples of anything.
// The same ladder is drawn, and played with Web Audio on a click.

/** The deepest tone of the example's voice, in hertz. */
export const VOICE_HZ = 200;
const TONES = 15;
/** Three vowels by their resonances in hertz: "ah", "ee", "oh". */
const VOWELS = [
  [700, 1100, 2500],
  [300, 2200, 2900],
  [450, 850, 2500],
] as const;
const STRENGTHS = [1, 0.5, 0.2];

/** How strong a tone of `hz` is in a vowel. */
function strength(hz: number, vowel: readonly number[]): number {
  return vowel.reduce((sum, at, i) => sum + STRENGTHS[i] / (1 + ((hz - at) / 110) ** 2), 0.04);
}

/** The furthest the example goes off, up or down. No tone falls below zero. */
export const FURTHEST_HZ = 150;

/** The first tones of the voice: where they belong, where they are heard, how strong (0 to 1). */
export function voiceTones(shift: number, count = 8) {
  const tones = Array.from({ length: count }, (_, i) => (i + 1) * VOICE_HZ);
  const top = Math.max(...tones.map((hz) => strength(hz, VOWELS[0])));
  return tones.map((hz) => ({
    hz,
    heard: hz + shift,
    level: strength(hz, VOWELS[0]) / top,
  }));
}

/** One phrase: for each vowel its start, its end and the voice's pitch, in seconds and as a factor. */
const PHRASE = [
  { from: 0, to: 0.38, pitch: 1.02 },
  { from: 0.46, to: 0.8, pitch: 1.16 },
  { from: 0.9, to: 1.45, pitch: 0.88 },
] as const;
const PHRASE_SECONDS = 2;
const PHRASES = 5;
export const VOICE_SECONDS = PHRASE_SECONDS * PHRASES;

/**
 * Starts the voice in an audio context; it ends after VOICE_SECONDS. Returns
 * a function that moves it to another place while it plays, and one that ends it.
 */
export function voice(ctx: BaseAudioContext, shift: number) {
  const start = ctx.currentTime + 0.05;
  const end = start + VOICE_SECONDS;
  const out = new GainNode(ctx, { gain: 0.16 });
  out.connect(ctx.destination);
  // One source of hertz, added to the frequency of every tone.
  const offset = new ConstantSourceNode(ctx, { offset: shift });
  offset.start(start);
  offset.stop(end);

  for (let i = 0; i < TONES; i++) {
    const hz = (i + 1) * VOICE_HZ;
    const tone = new OscillatorNode(ctx, { frequency: hz });
    const level = new GainNode(ctx, { gain: 0 });
    offset.connect(tone.frequency);
    tone.connect(level).connect(out);
    for (let p = 0; p < PHRASES; p++) {
      const at = start + p * PHRASE_SECONDS;
      PHRASE.forEach(({ from, to, pitch }, v) => {
        const loud = strength(hz, VOWELS[v]);
        tone.frequency.setValueAtTime(hz * pitch, at + from);
        tone.frequency.linearRampToValueAtTime(hz * pitch * 0.94, at + to);
        level.gain.setValueAtTime(0, at + from);
        level.gain.linearRampToValueAtTime(loud, at + from + 0.06);
        level.gain.setValueAtTime(loud, at + to - 0.1);
        level.gain.linearRampToValueAtTime(0, at + to);
      });
    }
    tone.start(start);
    tone.stop(end);
  }

  return {
    tune: (hz: number) => offset.offset.setTargetAtTime(hz, ctx.currentTime, 0.02),
    /** Silent after about 60 ms; cutting a tone off in mid-swing would click. */
    fade: () => out.gain.setTargetAtTime(0, ctx.currentTime, 0.012),
  };
}
