/**
 * Start time, in seconds, of each walk-through step inside that locale's clip.
 * Step 1 starts at 0 so the page title is included. Later steps jump to their heading.
 * Filled by scripts/generate-step-read-aloud.mjs.
 */
export const WALK_CUES: Record<string, readonly number[]> = {
  "en": [
    0,
    26.419,
    44.309,
    57.252,
    101.08,
    114.257,
    152.486
  ],
  "es": [
    0,
    34.309,
    53.164,
    68.242,
    125.507,
    143.619,
    191.38
  ],
  "zh": [
    0,
    31.002,
    50.078,
    64.583,
    117.135,
    132.265,
    176.809
  ],
  "hi": [
    0,
    39.333,
    63.5,
    82.927,
    148.656,
    172.784,
    234.381
  ],
  "ar": [
    0,
    38.216,
    62.096,
    78.932,
    140.598,
    160.924,
    215.572
  ],
  "pt": [
    0,
    26.106,
    42.747,
    55.273,
    100.572,
    115.494,
    161.94
  ],
  "fr": [
    0,
    34.439,
    56.678,
    71.744,
    127.421,
    144.986,
    191.536
  ],
  "ja": [
    0,
    41.354,
    65.546,
    82.148,
    152.916,
    174.609,
    234.726
  ]
};

/** Seconds to seek before reading this walk step. Null means the cue is missing. */
export function walkCueStart(locale: string, step: number): number | null {
  if (!Number.isInteger(step) || step < 1) return null;
  if (step === 1) return 0;
  const cues = WALK_CUES[locale];
  const at = cues?.[step - 1];
  return typeof at === "number" && Number.isFinite(at) && at > 0 ? at : null;
}
