// Vowel Drift — synthesised WebAudio sounds. No audio files, no network:
// every sound is an oscillator (and a little noise) built at play time.
let context = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

// Created lazily on the first user gesture; in screenshot mode it is never
// created, so staged shots stay silent.
export function ensureAudio() {
  if (context) return context;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    context = new AudioContextClass();
  } catch {
    context = null;
  }
  return context;
}

function tone(frequency, durationMs, type, gainValue, whenMs = 0) {
  if (muted || !context) return;
  try {
    const start = context.currentTime + whenMs / 1000;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationMs / 1000);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + durationMs / 1000 + 0.05);
  } catch {
    // Sound is garnish: a failure here must never break the game.
  }
}

// A soft click for typing a letter.
export function playKey() {
  tone(660, 45, 'triangle', 0.05);
}

// A rising two-note chime for a solved word.
export function playCorrect() {
  tone(523.25, 120, 'sine', 0.12);
  tone(783.99, 220, 'sine', 0.12, 110);
}

// A low buzz for a wrong guess.
export function playWrong() {
  tone(160, 200, 'sawtooth', 0.07);
  tone(110, 240, 'sawtooth', 0.06, 60);
}

// A bright arpeggio for the end of a game.
export function playWin() {
  [523.25, 659.25, 783.99, 1046.5].forEach((frequency, i) => {
    tone(frequency, 220, 'sine', 0.1, i * 130);
  });
}

// A short tick when the clock drops under ten seconds.
export function playTick() {
  tone(880, 40, 'square', 0.03);
}
