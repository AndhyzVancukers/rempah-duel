// Tiny synthesized sound effects: no audio files, just WebAudio tones
// shaped per event. Starts muted until the first click, as browsers ask.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}

export function playSound(kind) {
  if (kind === 'play') tone(520, 0.12, 'triangle', 0.1, 760);
  else if (kind === 'damage') tone(180, 0.22, 'sawtooth', 0.12, 70);
  else if (kind === 'shield') tone(340, 0.18, 'sine', 0.1, 520);
  else if (kind === 'heal') { tone(523, 0.16); setTimeout(() => tone(784, 0.22), 110); }
  else if (kind === 'poison') tone(300, 0.3, 'square', 0.05, 140);
  else if (kind === 'draw') tone(700, 0.09, 'triangle', 0.07, 980);
  else if (kind === 'synergy') { tone(659, 0.14); setTimeout(() => tone(988, 0.2), 90); }
  else if (kind === 'win') [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.32), i * 140));
  else if (kind === 'lose') [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.36), i * 170));
  else if (kind === 'turn') tone(440, 0.1, 'triangle', 0.06);
}
