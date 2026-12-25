import { createComixCipher } from '../src/data/sources/merged/comixCipher';
import {
  EXTERNAL_HANDLERS,
  MERGED_SOURCES,
} from '../src/data/sources/merged/registry';

function identitySbox(): number[] {
  return Array.from({ length: 256 }, (_, i) => i);
}

describe('merged sources, external handlers, and ComixCipher', () => {
  test('registers all 9 merged sources and 6 external handlers', () => {
    expect(MERGED_SOURCES).toHaveLength(9);
    expect(EXTERNAL_HANDLERS).toHaveLength(6);

    const comix = MERGED_SOURCES.find(s => s.name === 'Comix');
    expect(comix?.requiresNativeDescrambler).toBe(true);
    expect(comix?.requiresWebViewWaf).toBe(true);
  });

  test('ComixCipher sign and decrypt round-trip cleanly', () => {
    const cipher = createComixCipher({
      sboxes: [identitySbox(), identitySbox(), identitySbox()],
      keys: [
        [3, 7, 11],
        [5, 13],
        [17, 19, 23],
      ],
    });

    const signed = cipher.sign('/api/v1/manga/test', 'page=1');
    expect(signed).toBeTruthy();
    expect(cipher.decrypt(signed)).toBe('/manga/test?page=1');
  });

  test('ComixCipher rejects invalid cipher material', () => {
    expect(() => createComixCipher({ sboxes: [[]], keys: [[1]] })).toThrow(
      'Invalid Comix cipher material',
    );
  });
});
