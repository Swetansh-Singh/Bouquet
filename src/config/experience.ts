export const EXPERIENCE_CONFIG = {
  // Living vectorized reveal text
  messageLead: 'I love you',
  messageName: 'Chayanika',

  // Reserved secret message — replace this string whenever you're ready
  secretMessage:
    'Even in the deepest dark, a single touch from you turns everything into light.',

  // Prompts per phase (ultra-minimal, whisper-soft)
  prompts: {
    idle: 'Touch the dark',
    phase1: 'Touch again to bloom',
    phase2: 'One last touch',
  },

  // High-contrast Dark Obsidian + Punchy Neon Crimson Red palette
  colors: {
    background: 0x020103,
    obsidian: 0x090103,
    deepGlass: 0x26020a,
    neonCrimson: 0xe60023,
    neonRose: 0xff1638,
    neonHotCore: 0xc80022,
    neonRimRed: 0xff2848,
    stemNeon: 0x0ea874,
    stemSecondary: 0x16d993,
    fingerLight: 0xff1c3a,
  },

  // Interaction & timing tuning (frame-rate independent for 120 Hz)
  interaction: {
    phaseCooldownSec: 0.55,
    secretHoldDurationSec: 1.15,
    maxDpr: 2.0,
    minDpr: 1.15,
  },
} as const;
