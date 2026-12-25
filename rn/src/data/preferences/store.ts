import { err, ok, type Result } from 'neverthrow';

import { createAppError, type AppError } from '../../core/result';
import { PreferenceKeys } from './keys';

export interface KeyValueStore {
  getString(key: string): string | undefined;
  setString(key: string, value: string): void;
  getNumber(key: string): number | undefined;
  setNumber(key: string, value: number): void;
  getBoolean(key: string): boolean | undefined;
  setBoolean(key: string, value: boolean): void;
  delete(key: string): void;
}

export interface SecureStore {
  getSecret(key: string): Promise<Result<string | null, AppError>>;
  setSecret(key: string, value: string): Promise<Result<void, AppError>>;
  deleteSecret(key: string): Promise<Result<void, AppError>>;
}

export function createMemoryKeyValueStore(): KeyValueStore {
  const strings = new Map<string, string>();
  const numbers = new Map<string, number>();
  const booleans = new Map<string, boolean>();

  return {
    getString: key => strings.get(key),
    setString: (key, value) => {
      strings.set(key, value);
    },
    getNumber: key => numbers.get(key),
    setNumber: (key, value) => {
      numbers.set(key, value);
    },
    getBoolean: key => booleans.get(key),
    setBoolean: (key, value) => {
      booleans.set(key, value);
    },
    delete: key => {
      strings.delete(key);
      numbers.delete(key);
      booleans.delete(key);
    },
  };
}

export function createMemorySecureStore(): SecureStore {
  const secrets = new Map<string, string>();

  return {
    async getSecret(key) {
      return ok(secrets.get(key) ?? null);
    },
    async setSecret(key, value) {
      secrets.set(key, value);
      return ok(undefined);
    },
    async deleteSecret(key) {
      secrets.delete(key);
      return ok(undefined);
    },
  };
}

/**
 * Creates a react-native-mmkv backed store at runtime.
 * Loaded lazily so unit tests run without native JSI bindings.
 */
export function createMmkvStore(id: string = 'neko-prefs'): KeyValueStore {
  const mmkvModule = require('react-native-mmkv') as {
    createMMKV?: (config: { id: string }) => {
      getString: (key: string) => string | undefined;
      getNumber: (key: string) => number | undefined;
      getBoolean: (key: string) => boolean | undefined;
      set: (key: string, value: string | number | boolean) => void;
      remove?: (key: string) => void;
      delete?: (key: string) => void;
    };
  };

  if (!mmkvModule.createMMKV) {
    throw new Error('react-native-mmkv createMMKV export is unavailable');
  }

  const mmkv = mmkvModule.createMMKV({ id });
  return {
    getString: key => mmkv.getString(key),
    setString: (key, value) => mmkv.set(key, value),
    getNumber: key => mmkv.getNumber(key),
    setNumber: (key, value) => mmkv.set(key, value),
    getBoolean: key => mmkv.getBoolean(key),
    setBoolean: (key, value) => mmkv.set(key, value),
    delete: key => {
      if (mmkv.remove) {
        mmkv.remove(key);
      } else if (mmkv.delete) {
        mmkv.delete(key);
      }
    },
  };
}

/**
 * Creates a react-native-keychain backed secret store for OAuth tokens and passwords.
 */
export function createKeychainStore(
  servicePrefix: string = 'org.nekomanga.neko',
): SecureStore {
  const keychain = require('react-native-keychain') as {
    getGenericPassword: (options: {
      service: string;
    }) => Promise<false | { username: string; password: string }>;
    setGenericPassword: (
      username: string,
      password: string,
      options: { service: string },
    ) => Promise<false | { service: string }>;
    resetGenericPassword: (options: { service: string }) => Promise<boolean>;
  };

  const serviceFor = (key: string) => `${servicePrefix}.${key}`;

  return {
    async getSecret(key) {
      try {
        const result = await keychain.getGenericPassword({
          service: serviceFor(key),
        });
        return ok(result ? result.password : null);
      } catch (cause) {
        return err(
          createAppError('storage', `Failed to read secret ${key}`, { cause }),
        );
      }
    },

    async setSecret(key, value) {
      try {
        await keychain.setGenericPassword(key, value, {
          service: serviceFor(key),
        });
        return ok(undefined);
      } catch (cause) {
        return err(
          createAppError('storage', `Failed to store secret ${key}`, { cause }),
        );
      }
    },

    async deleteSecret(key) {
      try {
        await keychain.resetGenericPassword({ service: serviceFor(key) });
        return ok(undefined);
      } catch (cause) {
        return err(
          createAppError('storage', `Failed to delete secret ${key}`, {
            cause,
          }),
        );
      }
    },
  };
}

export interface PreferencesHelper {
  nightMode(): number;
  setNightMode(value: number): void;
  thumbnailQuality(): number;
  setThumbnailQuality(value: number): void;
  openLinksInBrowser(): boolean;
  setOpenLinksInBrowser(value: boolean): void;
  dateFormat(): string;
  setDateFormat(value: string): void;
  shouldAutoUpdate(): boolean;
  setShouldAutoUpdate(value: boolean): void;
}

export function createPreferencesHelper(
  store: KeyValueStore,
): PreferencesHelper {
  return {
    nightMode: () => store.getNumber(PreferenceKeys.nightMode) ?? -1,
    setNightMode: value => store.setNumber(PreferenceKeys.nightMode, value),
    thumbnailQuality: () =>
      store.getNumber(PreferenceKeys.thumbnailQuality) ?? 0,
    setThumbnailQuality: value =>
      store.setNumber(PreferenceKeys.thumbnailQuality, value),
    openLinksInBrowser: () =>
      store.getBoolean(PreferenceKeys.openLinksInBrowser) ?? false,
    setOpenLinksInBrowser: value =>
      store.setBoolean(PreferenceKeys.openLinksInBrowser, value),
    dateFormat: () => store.getString(PreferenceKeys.dateFormat) ?? '',
    setDateFormat: value => store.setString(PreferenceKeys.dateFormat, value),
    shouldAutoUpdate: () =>
      store.getBoolean(PreferenceKeys.shouldAutoUpdate) ?? true,
    setShouldAutoUpdate: value =>
      store.setBoolean(PreferenceKeys.shouldAutoUpdate, value),
  };
}
