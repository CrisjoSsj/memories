import type { Template } from "./templates";

// Music is synthesized live so every template has its own score with no audio files to license or download.
const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD_S = 0.12;
const BEATS_PER_BAR = 4;
const MASTER_VOLUME = 0.32;
const FADE_S = 1.5;
// While a guest video speaks, the score drops under it.
const DUCKED_VOLUME = 0.06;
const DUCK_RAMP_S = 0.6;

function midiToHz(note: number): number {
  return 440 * Math.pow(2, (note - 69) / 12);
}

export type Score = { stop: () => void; duck: (isDucked: boolean) => void };

export function playScore(music: Template["music"]): Score {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, ctx.currentTime);
  master.gain.linearRampToValueAtTime(MASTER_VOLUME, ctx.currentTime + FADE_S);

  const delay = ctx.createDelay();
  const feedback = ctx.createGain();
  delay.delayTime.value = (60 / music.bpm) * 0.75;
  feedback.gain.value = 0.28;
  delay.connect(feedback).connect(delay);
  master.connect(ctx.destination);
  delay.connect(master);

  const beat = 60 / music.bpm;
  const step = beat / music.notesPerBeat;
  const stepsPerBar = BEATS_PER_BAR * music.notesPerBeat;
  let nextTime = ctx.currentTime + 0.1;
  let stepIndex = 0;

  function voice(
    freq: number,
    start: number,
    length: number,
    type: OscillatorType,
    level: number,
  ) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    env.gain.setValueAtTime(0, start);
    env.gain.linearRampToValueAtTime(level, start + Math.min(0.04, length / 4));
    env.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(env);
    env.connect(master);
    env.connect(delay);
    osc.start(start);
    osc.stop(start + length + 0.05);
  }

  function scheduleStep(time: number) {
    const bar = Math.floor(stepIndex / stepsPerBar);
    const chord = music.chords[bar % music.chords.length];
    const inBar = stepIndex % stepsPerBar;
    if (inBar === 0) {
      const barLength = beat * BEATS_PER_BAR;
      chord.forEach((note) =>
        voice(midiToHz(note), time, barLength, "sine", 0.06),
      );
      voice(midiToHz(chord[0] - 12), time, barLength, "sine", 0.12);
    }
    const arpNote =
      chord[inBar % chord.length] + (inBar >= stepsPerBar / 2 ? 12 : 0);
    voice(midiToHz(arpNote), time, step * 1.8, music.wave, 0.09);
    stepIndex++;
  }

  const timer = window.setInterval(() => {
    while (nextTime < ctx.currentTime + SCHEDULE_AHEAD_S) {
      scheduleStep(nextTime);
      nextTime += step;
    }
  }, LOOKAHEAD_MS);

  return {
    duck(isDucked: boolean) {
      const target = isDucked ? DUCKED_VOLUME : MASTER_VOLUME;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(target, ctx.currentTime + DUCK_RAMP_S);
    },
    stop() {
      window.clearInterval(timer);
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + FADE_S);
      window.setTimeout(() => void ctx.close(), FADE_S * 1000 + 100);
    },
  };
}
