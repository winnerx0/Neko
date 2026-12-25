import {
  directionalRegion,
  invertRect,
  resolveTapAction,
} from '../src/reader/navigation';

describe('reader tap navigation maps', () => {
  test('right_and_left respects LTR and RTL direction', () => {
    expect(resolveTapAction('right_and_left', 0.1, 0.5, { isLtr: true })).toBe(
      'PREV',
    );
    expect(resolveTapAction('right_and_left', 0.9, 0.5, { isLtr: true })).toBe(
      'NEXT',
    );
    expect(resolveTapAction('right_and_left', 0.5, 0.5, { isLtr: true })).toBe(
      'MENU',
    );

    expect(resolveTapAction('right_and_left', 0.1, 0.5, { isLtr: false })).toBe(
      'NEXT',
    );
    expect(resolveTapAction('right_and_left', 0.9, 0.5, { isLtr: false })).toBe(
      'PREV',
    );
  });

  test('l_shaped, kindlish, edge, and disabled maps return expected actions', () => {
    expect(resolveTapAction('l_shaped', 0.5, 0.1)).toBe('PREV');
    expect(resolveTapAction('l_shaped', 0.5, 0.5)).toBe('MENU');
    expect(resolveTapAction('l_shaped', 0.5, 0.8)).toBe('NEXT');

    expect(resolveTapAction('kindlish', 0.5, 0.1)).toBe('MENU');
    expect(resolveTapAction('kindlish', 0.1, 0.5)).toBe('PREV');
    expect(resolveTapAction('kindlish', 0.8, 0.8)).toBe('NEXT');

    expect(resolveTapAction('edge', 0.1, 0.5)).toBe('NEXT');
    expect(resolveTapAction('edge', 0.5, 0.8)).toBe('PREV');
    expect(resolveTapAction('edge', 0.5, 0.5)).toBe('MENU');

    expect(resolveTapAction('disabled', 0.1, 0.5)).toBe('MENU');
    expect(resolveTapAction('disabled', 0.9, 0.9)).toBe('MENU');
  });

  test('invertRect and tapping inversion swap horizontal and vertical regions', () => {
    const flipped = invertRect(
      { left: 0, top: 0, right: 0.25, bottom: 0.3 },
      'both',
    );
    expect(flipped.left).toBeCloseTo(0.75);
    expect(flipped.right).toBeCloseTo(1);
    expect(flipped.top).toBeCloseTo(0.7);
    expect(flipped.bottom).toBeCloseTo(1);

    expect(
      resolveTapAction('l_shaped', 0.5, 0.1, { invertMode: 'vertical' }),
    ).toBe('NEXT');
    expect(directionalRegion('MENU', false)).toBe('MENU');
  });
});
