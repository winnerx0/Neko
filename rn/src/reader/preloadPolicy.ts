import type { ReaderUiItem } from './types';

export const MAX_MEMORY_PRELOAD_PAGES = 10;

export interface PreloadWindow {
  readonly startIndex: number;
  readonly endIndex: number;
  readonly urls: readonly string[];
}

/**
 * Computes a bounded preload window ahead of and behind the active reader index.
 */
export function computePreloadWindow(
  activeIndex: number,
  items: readonly ReaderUiItem[],
  preloadAmount: number,
  options: { readonly isWebtoon?: boolean; readonly isRtl?: boolean } = {},
): PreloadWindow {
  if (items.length === 0) {
    return { startIndex: 0, endIndex: -1, urls: [] };
  }

  const capped = Math.max(0, Math.min(preloadAmount, MAX_MEMORY_PRELOAD_PAGES));
  const clampedActive = Math.max(0, Math.min(activeIndex, items.length - 1));
  const ahead = options.isWebtoon ? capped : Math.ceil(capped * 0.75);
  const behind = options.isWebtoon ? 1 : Math.floor(capped * 0.25);

  const forwardStart = options.isRtl
    ? clampedActive - ahead
    : clampedActive - behind;
  const forwardEnd = options.isRtl
    ? clampedActive + behind
    : clampedActive + ahead;

  const startIndex = Math.max(0, forwardStart);
  const endIndex = Math.min(items.length - 1, forwardEnd);

  const urls: string[] = [];
  for (let i = startIndex; i <= endIndex; i += 1) {
    const item = items[i];
    if (item && item.type === 'page') {
      urls.push(item.page.imageUrl);
    }
  }

  return { startIndex, endIndex, urls };
}
