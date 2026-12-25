import type { ReaderUiItem } from './types';

export interface VisibleItemBounds {
  readonly index: number;
  readonly offset: number;
  readonly size: number;
}

/**
 * Port of WebtoonActiveItemResolver.kt.
 * Determines the active item index in a continuous vertical strip in O(N) time.
 */
export function resolveWebtoonActiveIndex(
  visibleItems: readonly VisibleItemBounds[],
  currentItems: readonly ReaderUiItem[],
  activeChapterId: string | null,
  viewportStartOffset: number,
  viewportEndOffset: number,
  firstVisibleIndex: number,
  firstVisibleScrollOffset: number,
): number {
  if (visibleItems.length === 0) {
    return firstVisibleIndex;
  }

  const viewportMiddle = (viewportStartOffset + viewportEndOffset) / 2;

  let firstCurrentItemIndex = -1;
  let lastCurrentItemIndex = -1;
  let lastCurrentItemBottom = Number.MIN_SAFE_INTEGER;

  let itemSpanningMiddleIndex = -1;
  let closestDistanceToMiddle = Number.MAX_SAFE_INTEGER;
  let closestItemIndex = -1;

  let closestNonPrecedingDistance = Number.MAX_SAFE_INTEGER;
  let closestNonPrecedingIndex = -1;

  let closestCurrentDistance = Number.MAX_SAFE_INTEGER;
  let closestCurrentIndex = -1;

  for (const bounds of visibleItems) {
    const itemIndex = bounds.index;
    const itemOffset = bounds.offset;
    const itemBottom = itemOffset + bounds.size;
    const itemMiddle = itemOffset + bounds.size / 2;
    const uiItem = currentItems[itemIndex];

    const isCurrentChapterPage =
      activeChapterId !== null &&
      uiItem !== undefined &&
      uiItem.type === 'page' &&
      uiItem.chapterId === activeChapterId;

    const dist = Math.abs(itemMiddle - viewportMiddle);

    if (isCurrentChapterPage) {
      if (firstCurrentItemIndex === -1) {
        firstCurrentItemIndex = itemIndex;
      }
      lastCurrentItemIndex = itemIndex;
      lastCurrentItemBottom = itemBottom;

      if (dist < closestCurrentDistance) {
        closestCurrentDistance = dist;
        closestCurrentIndex = itemIndex;
      }
    }

    if (firstCurrentItemIndex !== -1 && itemIndex >= firstCurrentItemIndex) {
      if (dist < closestNonPrecedingDistance) {
        closestNonPrecedingDistance = dist;
        closestNonPrecedingIndex = itemIndex;
      }
    }

    if (viewportMiddle >= itemOffset && viewportMiddle < itemBottom) {
      itemSpanningMiddleIndex = itemIndex;
    }

    if (dist < closestDistanceToMiddle) {
      closestDistanceToMiddle = dist;
      closestItemIndex = itemIndex;
    }
  }

  const hasCurrentChapterItems = firstCurrentItemIndex !== -1;

  if (
    hasCurrentChapterItems &&
    firstVisibleIndex === firstCurrentItemIndex &&
    firstVisibleScrollOffset === 0
  ) {
    return firstCurrentItemIndex;
  }

  const lastVisible = visibleItems[visibleItems.length - 1];
  const lastVisibleItemBottom = lastVisible.offset + lastVisible.size;
  const isScrolledToBottom =
    lastVisible.index === currentItems.length - 1 &&
    lastVisibleItemBottom <= viewportEndOffset;
  const isViewingPostChapterContent =
    lastVisible.index > lastCurrentItemIndex ||
    currentItems[lastVisible.index]?.type === 'transition';

  if (
    hasCurrentChapterItems &&
    isScrolledToBottom &&
    isViewingPostChapterContent
  ) {
    return lastVisible.index;
  }

  if (itemSpanningMiddleIndex !== -1) {
    const isPrecedingWhileChapterVisible =
      hasCurrentChapterItems && itemSpanningMiddleIndex < firstCurrentItemIndex;
    if (!isPrecedingWhileChapterVisible) {
      return itemSpanningMiddleIndex;
    }
  }

  if (hasCurrentChapterItems) {
    if (viewportMiddle >= lastCurrentItemBottom) {
      return closestNonPrecedingIndex !== -1
        ? closestNonPrecedingIndex
        : lastCurrentItemIndex;
    }
    return closestCurrentIndex;
  }

  return closestItemIndex;
}
