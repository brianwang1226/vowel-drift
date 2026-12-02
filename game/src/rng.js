// Vowel Drift — seeded randomness, so a screenshot run replays exactly.
// Mulberry32: small, fast, and good enough for picking words and shuffling.
export function makeRng(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fisher-Yates shuffle that draws only from the given rng.
export function shuffle(rng, items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

// Pick one item from a list with the rng, without repeating the last pick.
export function pick(rng, items, avoid) {
  if (items.length === 1) return items[0];
  let choice = items[Math.floor(rng() * items.length)];
  let guard = 0;
  while (choice === avoid && guard < 20) {
    choice = items[Math.floor(rng() * items.length)];
    guard += 1;
  }
  return choice;
}
