import {
  createMemoryKeyValueStore,
  createMemorySecureStore,
  createPreferencesHelper,
} from '../src/data/preferences/store';

describe('preferences and secure stores', () => {
  test('PreferencesHelper uses expected defaults and persists updates', () => {
    const kv = createMemoryKeyValueStore();
    const prefs = createPreferencesHelper(kv);

    expect(prefs.nightMode()).toBe(-1);
    expect(prefs.shouldAutoUpdate()).toBe(true);
    expect(prefs.openLinksInBrowser()).toBe(false);

    prefs.setNightMode(2);
    prefs.setThumbnailQuality(1);
    prefs.setOpenLinksInBrowser(true);
    prefs.setDateFormat('yyyy-MM-dd');
    prefs.setShouldAutoUpdate(false);

    expect(prefs.nightMode()).toBe(2);
    expect(prefs.thumbnailQuality()).toBe(1);
    expect(prefs.openLinksInBrowser()).toBe(true);
    expect(prefs.dateFormat()).toBe('yyyy-MM-dd');
    expect(prefs.shouldAutoUpdate()).toBe(false);
  });

  test('MemorySecureStore stores, reads, and deletes secrets', async () => {
    const store = createMemorySecureStore();

    expect((await store.getSecret('track_token_1'))._unsafeUnwrap()).toBeNull();
    await store.setSecret('track_token_1', 'secret-token');
    expect((await store.getSecret('track_token_1'))._unsafeUnwrap()).toBe(
      'secret-token',
    );
    await store.deleteSecret('track_token_1');
    expect((await store.getSecret('track_token_1'))._unsafeUnwrap()).toBeNull();
  });
});
