/**
 * Start time, in seconds, of each walk-through step inside that locale's clip.
 * Step 1 starts at 0 so the page title is included. Later steps jump to their heading.
 * Filled by scripts/generate-step-read-aloud.mjs.
 */
export const WALK_CUES: Record<string, readonly number[]> = {
  "en": [
    0,
    26.21,
    43.723,
    56.783,
    99.973,
    119.27,
    156.966
  ],
  "es": [
    0,
    34.309,
    53.164,
    68.242,
    125.507,
    151.575,
    199.335
  ],
  "zh": [
    0,
    31.002,
    48.541,
    63.046,
    115.364,
    138.268,
    182.604
  ],
  "hi": [
    0,
    39.307,
    63.474,
    82.901,
    148.63,
    184.406,
    244.588
  ],
  "ar": [
    0,
    38.216,
    62.096,
    78.932,
    140.598,
    172.486,
    227.135
  ],
  "pt": [
    0,
    26.106,
    42.747,
    55.273,
    100.572,
    124.401,
    170.859
  ],
  "fr": [
    0,
    34.1,
    56.339,
    71.406,
    127.083,
    152.981,
    199.531
  ],
  "ja": [
    0,
    41.354,
    65.546,
    82.148,
    152.916,
    184.518,
    244.635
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
