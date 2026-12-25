import type { NavigationMapKind, TappingInvertMode } from './types';

export type NavigationRegion = 'MENU' | 'PREV' | 'NEXT' | 'LEFT' | 'RIGHT';

export interface NormalizedRect {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export interface TapRegion {
  readonly rect: NormalizedRect;
  readonly type: NavigationRegion;
}

const CONSTANT_MENU_REGION: NormalizedRect = {
  left: 0,
  top: 0,
  right: 1,
  bottom: 0.05,
};

export function rectContains(
  rect: NormalizedRect,
  x: number,
  y: number,
): boolean {
  return x >= rect.left && x < rect.right && y >= rect.top && y < rect.bottom;
}

export function invertRect(
  rect: NormalizedRect,
  invertMode: TappingInvertMode,
): NormalizedRect {
  const horizontal = invertMode === 'horizontal' || invertMode === 'both';
  const vertical = invertMode === 'vertical' || invertMode === 'both';

  if (horizontal && vertical) {
    return {
      left: 1 - rect.right,
      top: 1 - rect.bottom,
      right: 1 - rect.left,
      bottom: 1 - rect.top,
    };
  }
  if (vertical) {
    return {
      left: rect.left,
      top: 1 - rect.bottom,
      right: rect.right,
      bottom: 1 - rect.top,
    };
  }
  if (horizontal) {
    return {
      left: 1 - rect.right,
      top: rect.top,
      right: 1 - rect.left,
      bottom: rect.bottom,
    };
  }
  return rect;
}

export function directionalRegion(
  region: NavigationRegion,
  isLtr: boolean,
): NavigationRegion {
  if (region !== 'LEFT' && region !== 'RIGHT') {
    return region;
  }
  if (isLtr) {
    return region === 'RIGHT' ? 'NEXT' : 'PREV';
  }
  return region === 'LEFT' ? 'NEXT' : 'PREV';
}

const L_REGIONS: readonly TapRegion[] = [
  { rect: { left: 0, top: 0.33, right: 0.33, bottom: 0.66 }, type: 'PREV' },
  { rect: { left: 0, top: 0, right: 1, bottom: 0.33 }, type: 'PREV' },
  { rect: { left: 0.66, top: 0.33, right: 1, bottom: 0.66 }, type: 'NEXT' },
  { rect: { left: 0, top: 0.66, right: 1, bottom: 1 }, type: 'NEXT' },
];

const RIGHT_AND_LEFT_REGIONS: readonly TapRegion[] = [
  { rect: { left: 0, top: 0, right: 0.25, bottom: 1 }, type: 'LEFT' },
  { rect: { left: 0.75, top: 0, right: 1, bottom: 1 }, type: 'RIGHT' },
];

const KINDLISH_REGIONS: readonly TapRegion[] = [
  { rect: { left: 0.33, top: 0.33, right: 1, bottom: 1 }, type: 'NEXT' },
  { rect: { left: 0, top: 0.33, right: 0.33, bottom: 1 }, type: 'PREV' },
];

const EDGE_REGIONS: readonly TapRegion[] = [
  { rect: { left: 0, top: 0, right: 0.33, bottom: 1 }, type: 'NEXT' },
  { rect: { left: 0.33, top: 0.66, right: 0.66, bottom: 1 }, type: 'PREV' },
  { rect: { left: 0.66, top: 0, right: 1, bottom: 1 }, type: 'NEXT' },
];

const MAP_REGIONS: Record<NavigationMapKind, readonly TapRegion[]> = {
  disabled: [],
  l_shaped: L_REGIONS,
  right_and_left: RIGHT_AND_LEFT_REGIONS,
  kindlish: KINDLISH_REGIONS,
  edge: EDGE_REGIONS,
};

/**
 * Resolve a normalized tap coordinate (0..1) into a reader action.
 * Matches ViewerNavigation.kt and its 5 shipped navigation maps.
 */
export function resolveTapAction(
  mapKind: NavigationMapKind,
  x: number,
  y: number,
  options: {
    readonly invertMode?: TappingInvertMode;
    readonly isLtr?: boolean;
  } = {},
): NavigationRegion {
  const invertMode = options.invertMode ?? 'none';
  const isLtr = options.isLtr ?? true;
  const regions = MAP_REGIONS[mapKind];

  for (const region of regions) {
    const rect =
      invertMode === 'none' ? region.rect : invertRect(region.rect, invertMode);
    if (rectContains(rect, x, y)) {
      return directionalRegion(region.type, isLtr);
    }
  }

  if (rectContains(CONSTANT_MENU_REGION, x, y)) {
    return 'MENU';
  }
  return 'MENU';
}
