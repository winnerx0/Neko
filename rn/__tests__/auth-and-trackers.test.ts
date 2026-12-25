import { err, ok } from 'neverthrow';

import { createAppError } from '../src/core/result';
import {
  buildMangaDexAuthUrl,
  createMangaDexAuthManager,
} from '../src/data/network/mangadex/auth';
import { createMemorySecureStore } from '../src/data/preferences/store';
import {
  combinedTrackStatus,
  getTrackerById,
  isValidTrackerId,
  TRACKER_REGISTRY,
  TrackerId,
} from '../src/data/trackers/types';

describe('MangaDex auth and trackers', () => {
  test('buildMangaDexAuthUrl encodes PKCE S256 parameters', () => {
    const url = buildMangaDexAuthUrl('challenge123', 'neko://mangadex-auth');
    expect(url).toContain('client_id=neko');
    expect(url).toContain('code_challenge=challenge123');
    expect(url).toContain('code_challenge_method=S256');
    expect(url).toContain('redirect_uri=neko%3A%2F%2Fmangadex-auth');
  });

  test('authManager coalesces concurrent token refreshes into one call', async () => {
    const secureStore = createMemorySecureStore();
    let refreshCalls = 0;

    const manager = createMangaDexAuthManager(secureStore, {
      clientId: 'neko',
      redirectUri: 'neko://mangadex-auth',
      onRefreshToken: async () => {
        refreshCalls += 1;
        await new Promise<void>(resolve => setTimeout(resolve, 10));
        return ok({
          access_token: 'new-access',
          refresh_token: 'new-refresh',
          expires_in: 900,
        });
      },
    });

    await manager.saveSession(
      {
        access_token: 'expired-access',
        refresh_token: 'old-refresh',
        expires_in: 1,
      },
      0,
    );

    const [a, b] = await Promise.all([
      manager.refreshIfNeeded(false, 100_000),
      manager.refreshIfNeeded(false, 100_000),
    ]);

    expect(refreshCalls).toBe(1);
    expect(a._unsafeUnwrap()).toBe('new-access');
    expect(b._unsafeUnwrap()).toBe('new-access');
  });

  test('authManager clears session and sets unexpectedLogout on auth error', async () => {
    const secureStore = createMemorySecureStore();
    const manager = createMangaDexAuthManager(secureStore, {
      clientId: 'neko',
      redirectUri: 'neko://mangadex-auth',
      onRefreshToken: async () =>
        err(
          createAppError('auth', 'Invalid refresh token', { statusCode: 401 }),
        ),
    });

    await manager.saveSession(
      { access_token: 'old', refresh_token: 'revoked', expires_in: 1 },
      0,
    );

    const res = await manager.refreshIfNeeded(true, 100_000);
    expect(res.isErr() && res.error.kind).toBe('auth');
    expect((await manager.getAccessToken())._unsafeUnwrap()).toBeNull();
    expect(await manager.consumeUnexpectedLogout()).toBe(true);
    expect(await manager.consumeUnexpectedLogout()).toBe(false);
  });

  test('TRACKER_REGISTRY preserves shipped IDs and combinedTrackStatus rules', () => {
    expect(TRACKER_REGISTRY).toHaveLength(6);
    expect(isValidTrackerId(TrackerId.MANGABAKA)).toBe(true);
    expect(isValidTrackerId(99)).toBe(false);

    const mdlist = getTrackerById(TrackerId.MDLIST)!.statuses;
    expect(combinedTrackStatus(mdlist, [1, 2], 1)).toBe(2);
    expect(combinedTrackStatus(mdlist, [2], 6)).toBe(6);
    expect(combinedTrackStatus(mdlist, [4, 1], 4)).toBe(1);
  });
});
