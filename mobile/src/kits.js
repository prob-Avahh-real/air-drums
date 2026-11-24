/**
 * Drum kit definitions — pad ids, labels, and per-kit timbre profiles.
 */
export const PADS = [
  { id: 'kick', label: '底鼓', short: 'Kick' },
  { id: 'snare', label: '军鼓', short: 'Snare' },
  { id: 'hihat', label: '踩镲', short: 'Hat' },
  { id: 'tom', label: '通鼓', short: 'Tom' },
  { id: 'crash', label: '吊镲', short: 'Crash' },
  { id: 'ride', label: '叮叮镲', short: 'Ride' },
];

/**
 * Kit profiles tweak synth parameters (pitch, noise, decay).
 * Values are relative multipliers / offsets consumed by AudioEngine.
 */
export const KITS = [
  {
    id: 'rock',
    label: '摇滚',
    color: '#e85d4c',
    profile: {
      kickPitch: 55,
      kickDecay: 0.45,
      snareNoise: 0.85,
      snareTone: 185,
      hatDecay: 0.08,
      tomPitch: 120,
      crashDecay: 1.4,
      rideDecay: 0.9,
      brightness: 1.0,
    },
  },
  {
    id: 'jazz',
    label: '爵士',
    color: '#c4a35a',
    profile: {
      kickPitch: 48,
      kickDecay: 0.55,
      snareNoise: 0.55,
      snareTone: 210,
      hatDecay: 0.14,
      tomPitch: 140,
      crashDecay: 1.8,
      rideDecay: 1.3,
      brightness: 0.85,
    },
  },
  {
    id: 'electro',
    label: '电子',
    color: '#4ecdc4',
    profile: {
      kickPitch: 62,
      kickDecay: 0.32,
      snareNoise: 1.0,
      snareTone: 240,
      hatDecay: 0.05,
      tomPitch: 95,
      crashDecay: 0.9,
      rideDecay: 0.6,
      brightness: 1.25,
    },
  },
  {
    id: 'latin',
    label: '拉丁',
    color: '#f4a261',
    profile: {
      kickPitch: 70,
      kickDecay: 0.28,
      snareNoise: 0.7,
      snareTone: 260,
      hatDecay: 0.1,
      tomPitch: 160,
      crashDecay: 1.1,
      rideDecay: 0.75,
      brightness: 1.1,
    },
  },
];

export function padByIndex(i) {
  const n = PADS.length;
  return PADS[((i % n) + n) % n];
}

export function kitByIndex(i) {
  const n = KITS.length;
  return KITS[((i % n) + n) % n];
}
