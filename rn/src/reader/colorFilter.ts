/**
 * Color filter matrices ported verbatim from ReaderColorFilter.kt.
 * Values follow the standard 4x5 RGBA color matrix layout.
 */
export const INVERTED_MATRIX: readonly number[] = [
  -1, 0, 0, 0, 255, 0, -1, 0, 0, 255, 0, 0, -1, 0, 255, 0, 0, 0, 1, 0,
];

export const GRAYSCALE_MATRIX: readonly number[] = [
  0.213, 0.715, 0.072, 0, 0, 0.213, 0.715, 0.072, 0, 0, 0.213, 0.715, 0.072, 0,
  0, 0, 0, 0, 1, 0,
];

export const INVERTED_GRAYSCALE_MATRIX: readonly number[] = [
  -0.213, -0.715, -0.072, 0, 255, -0.213, -0.715, -0.072, 0, 255, -0.213,
  -0.715, -0.072, 0, 255, 0, 0, 0, 1, 0,
];

export function getReaderColorMatrix(
  grayscale: boolean,
  invertedColors: boolean,
): readonly number[] | null {
  if (grayscale && invertedColors) {
    return INVERTED_GRAYSCALE_MATRIX;
  }
  if (grayscale) {
    return GRAYSCALE_MATRIX;
  }
  if (invertedColors) {
    return INVERTED_MATRIX;
  }
  return null;
}

/**
 * Returns dimming overlay alpha (0..0.75) for negative brightness offsets.
 */
export function getDimmingOverlayOpacity(brightnessOffset: number): number {
  if (brightnessOffset >= 0) {
    return 0;
  }
  return Math.min(0.75, Math.abs(brightnessOffset));
}
