/**
 * Start time, in seconds, of each walk-through step inside that locale's clip.
 * Step 1 starts at 0 so the page title is included. Later steps jump to their heading.
 * Filled by scripts/generate-step-read-aloud.mjs.
 */
export const WALK_CUES: Record<string, readonly number[]> = {
  "en": [
    0,
    26.328,
    43.697,
    56.822,
    100.546,
    120.026,
    158.151
  ],
  "es": [
    0,
    34.309,
    53.164,
    68.242,
    125.507,
    151.158,
    198.919
  ],
  "zh": [
    0,
    31.002,
    48.541,
    63.046,
    115.364,
    138.671,
    183.007
  ],
  "hi": [
    0,
    38.279,
    62.445,
    81.872,
    147.602,
    182.318,
    242.5
  ],
  "ar": [
    0,
    38.216,
    62.096,
    78.932,
    140.598,
    173.02,
    227.669
  ],
  "pt": [
    0,
    26.106,
    42.747,
    55.273,
    100.572,
    124.192,
    170.651
  ],
  "fr": [
    0,
    34.1,
    56.339,
    71.406,
    127.083,
    153.515,
    200.065
  ],
  "ja": [
    0,
    41.354,
    65.546,
    82.148,
    152.942,
    184.427,
    244.518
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
