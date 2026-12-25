export type ParsedDeepLink =
  | { readonly type: 'manga'; readonly id: string }
  | { readonly type: 'chapter'; readonly id: string }
  | { readonly type: 'group'; readonly id: string }
  | { readonly type: 'list'; readonly id: string }
  | { readonly type: 'author'; readonly id: string }
  | {
      readonly type: 'tracker_manga';
      readonly tracker:
        | 'anilist'
        | 'myanimelist'
        | 'mangaupdates'
        | 'mangabaka';
      readonly id: string;
    }
  | {
      readonly type: 'oauth_callback';
      readonly provider: 'mangadex' | 'myanimelist' | 'anilist' | 'mangabaka';
      readonly code: string | null;
      readonly rawUrl: string;
    }
  | { readonly type: 'unknown'; readonly rawUrl: string };

function extractQueryParam(query: string, name: string): string | null {
  const clean = query.startsWith('?') ? query.slice(1) : query;
  for (const pair of clean.split('&')) {
    if (!pair) {
      continue;
    }
    const eqIdx = pair.indexOf('=');
    const key = eqIdx === -1 ? pair : pair.slice(0, eqIdx);
    if (decodeURIComponent(key) === name) {
      return eqIdx === -1 ? '' : decodeURIComponent(pair.slice(eqIdx + 1));
    }
  }
  return null;
}

/**
 * Parses URLs matching intent filters in app/src/main/AndroidManifest.xml.
 */
export function parseDeepLink(rawUrl: string): ParsedDeepLink {
  const match = rawUrl.match(
    /^([a-z][a-z0-9+.-]*):\/\/([^/?#]+)([^?#]*)(\?[^#]*)?/i,
  );
  if (!match) {
    return { type: 'unknown', rawUrl };
  }

  const scheme = match[1].toLowerCase();
  const host = match[2].toLowerCase();
  const pathname = match[3] || '/';
  const query = match[4] || '';
  const segments = pathname.split('/').filter(Boolean);

  if (scheme === 'neko') {
    const code = extractQueryParam(query, 'code');
    if (host === 'mangadex-auth' || host === 'mangadex-auth-debug') {
      return { type: 'oauth_callback', provider: 'mangadex', code, rawUrl };
    }
    if (host === 'myanimelist-auth') {
      return { type: 'oauth_callback', provider: 'myanimelist', code, rawUrl };
    }
    if (host === 'anilist-auth') {
      return { type: 'oauth_callback', provider: 'anilist', code, rawUrl };
    }
    if (host === 'mangabaka-auth') {
      return { type: 'oauth_callback', provider: 'mangabaka', code, rawUrl };
    }
    return { type: 'unknown', rawUrl };
  }

  if (scheme === 'https' || scheme === 'http') {
    if (host === 'mangadex.org' && segments.length >= 2) {
      const [section, id] = segments;
      if (section === 'manga' || section === 'title') {
        return { type: 'manga', id };
      }
      if (section === 'chapter') {
        return { type: 'chapter', id };
      }
      if (section === 'group') {
        return { type: 'group', id };
      }
      if (section === 'list') {
        return { type: 'list', id };
      }
      if (section === 'author') {
        return { type: 'author', id };
      }
    }
    if (host === 'anilist.co' && segments[0] === 'manga' && segments[1]) {
      return { type: 'tracker_manga', tracker: 'anilist', id: segments[1] };
    }
    if (host === 'myanimelist.net' && segments[0] === 'manga' && segments[1]) {
      return {
        type: 'tracker_manga',
        tracker: 'myanimelist',
        id: segments[1],
      };
    }
    if (
      host === 'www.mangaupdates.com' &&
      segments[0] === 'series' &&
      segments[1]
    ) {
      return {
        type: 'tracker_manga',
        tracker: 'mangaupdates',
        id: segments[1],
      };
    }
    if (host === 'mangabaka.org' && segments[0]) {
      return { type: 'tracker_manga', tracker: 'mangabaka', id: segments[0] };
    }
  }

  return { type: 'unknown', rawUrl };
}
