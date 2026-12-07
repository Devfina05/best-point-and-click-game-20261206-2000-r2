// The Lantern of Pulau Kabut — sound, synthesized in code.
// No audio files: every sound is a few oscillators and a breath of noise
// through the Web Audio API. Audio starts only after a first gesture, so
// the game never complains on load; screenshots run silent.

export function createAudio() {
  return { ctx: null, muted: false, waveGain: null };
}

function ensure(audio) {
  if (audio.ctx) return audio.ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audio.ctx = new AC();
    // The sea, always: looped filtered noise, very quiet.
    const len = audio.ctx.sampleRate * 2;
    const buffer = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.0;
    }
    const src = audio.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = audio.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    audio.waveGain = audio.ctx.createGain();
    audio.waveGain.gain.value = 0.05;
    src.connect(filter).connect(audio.waveGain).connect(audio.ctx.destination);
    src.start();
  } catch {
    audio.ctx = null;
  }
  return audio.ctx;
}

function tone(audio, freq, dur, type, vol, when = 0, slideTo = null) {
  const ctx = ensure(audio);
  if (!ctx || audio.muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function unlockAudio(audio) {
  const ctx = ensure(audio);
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function playClick(audio) { tone(audio, 660, 0.07, 'triangle', 0.12); }
export function playStep(audio) { tone(audio, 190, 0.06, 'sine', 0.05); }
export function playPick(audio) {
  tone(audio, 523, 0.12, 'sine', 0.14);
  tone(audio, 784, 0.16, 'sine', 0.12, 0.07);
}
export function playUnlock(audio) {
  tone(audio, 392, 0.1, 'triangle', 0.14);
  tone(audio, 523, 0.12, 'triangle', 0.14, 0.08);
  tone(audio, 659, 0.2, 'triangle', 0.14, 0.16);
}
export function playPour(audio) {
  tone(audio, 300, 0.35, 'sine', 0.08, 0, 180);
  tone(audio, 520, 0.25, 'triangle', 0.05, 0.15);
}
export function playSpark(audio) {
  tone(audio, 1800, 0.05, 'square', 0.06);
  tone(audio, 2400, 0.08, 'square', 0.05, 0.04);
  tone(audio, 880, 0.5, 'sine', 0.16, 0.08, 1320);
}
export function playHorn(audio) {
  tone(audio, 174, 1.4, 'sawtooth', 0.1, 0, 174);
  tone(audio, 220, 1.4, 'sawtooth', 0.08, 0.05);
  tone(audio, 261, 1.2, 'sine', 0.1, 0.1);
}
export function playGull(audio) {
  tone(audio, 980, 0.12, 'sine', 0.05, 0, 1400);
  tone(audio, 1100, 0.1, 'sine', 0.04, 0.14, 900);
}
export function playSad(audio) {
  tone(audio, 330, 0.4, 'sine', 0.1, 0, 262);
  tone(audio, 262, 0.6, 'sine', 0.1, 0.35, 196);
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.waveGain) audio.waveGain.gain.value = audio.muted ? 0 : 0.05;
  return audio.muted;
}
