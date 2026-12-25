export interface SettingsSectionDescriptor {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly keywords: readonly string[];
}

/**
 * Mirrors all shipped settings screens in org.nekomanga.presentation.screens.settings.screens.
 */
export const SETTINGS_SECTIONS: readonly SettingsSectionDescriptor[] = [
  {
    id: 'general',
    title: 'General',
    description: 'Language, date format, links, and startup tab',
    keywords: ['language', 'date', 'browser', 'tab', 'start'],
  },
  {
    id: 'appearance',
    title: 'Appearance',
    description: 'Theme mode, AMOLED dark mode, and tablet navigation',
    keywords: ['theme', 'dark', 'light', 'amoled', 'side rail'],
  },
  {
    id: 'library',
    title: 'Library',
    description: 'Categories, display modes, and automatic updates',
    keywords: ['category', 'categories', 'update', 'refresh', 'repair'],
  },
  {
    id: 'reader',
    title: 'Reader',
    description: 'Reading mode, tap zones, preload, and color filters',
    keywords: ['pager', 'webtoon', 'rtl', 'ltr', 'tap', 'preload', 'grayscale'],
  },
  {
    id: 'downloads',
    title: 'Downloads',
    description: 'Storage folder, concurrency, and auto-delete rules',
    keywords: ['offline', 'storage', 'saf', 'wifi', 'delete'],
  },
  {
    id: 'tracking',
    title: 'Tracking',
    description: 'MDList, MyAnimeList, AniList, Kitsu, MangaUpdates, MangaBaka',
    keywords: ['mal', 'anilist', 'kitsu', 'mangaupdates', 'mangabaka', 'sync'],
  },
  {
    id: 'mangadex',
    title: 'MangaDex',
    description: 'Account login, data saver, and blocked scanlators',
    keywords: ['oauth', 'login', 'data saver', 'scanlator', 'group'],
  },
  {
    id: 'merge',
    title: 'Merge Sources',
    description:
      'Komga, Suwayomi, Toonily, Weeb Central, Comix, Atsumaru, Kagane, MangaBall, Project Suki',
    keywords: [
      'komga',
      'suwayomi',
      'comix',
      'weebcentral',
      'kagane',
      'toonily',
    ],
  },
  {
    id: 'data_storage',
    title: 'Data & Storage',
    description: 'Create and restore .tachibk backups, clear caches',
    keywords: ['backup', 'restore', 'tachibk', 'protobuf', 'cache'],
  },
  {
    id: 'security',
    title: 'Security',
    description: 'Biometric lock and Incognito mode',
    keywords: ['biometric', 'fingerprint', 'lock', 'incognito'],
  },
  {
    id: 'advanced',
    title: 'Advanced',
    description: 'DoH provider, verbose logging, and network diagnostics',
    keywords: ['doh', 'dns', 'logging', 'cloudflare', 'webview'],
  },
  {
    id: 'debug',
    title: 'Debug',
    description: 'Schema version, cache inspection, and diagnostics',
    keywords: ['debug', 'schema', 'sqlite', 'logs'],
  },
  {
    id: 'about',
    title: 'About',
    description: 'Version, licenses, and self-updater',
    keywords: ['version', 'license', 'updater', 'github'],
  },
];

export function filterSettingsSections(
  query: string,
): readonly SettingsSectionDescriptor[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return SETTINGS_SECTIONS;
  }
  return SETTINGS_SECTIONS.filter(
    section =>
      section.title.toLowerCase().includes(normalized) ||
      section.description.toLowerCase().includes(normalized) ||
      section.keywords.some(k => k.includes(normalized)),
  );
}
