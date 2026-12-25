const {
  convertPlaceholders,
  parseStringsXml,
  unescapeAndroidString,
} = require('../scripts/convert-strings');

describe('convert-strings script', () => {
  test('unescapes XML entities and Android escapes', () => {
    expect(unescapeAndroidString('It\\&apos;s &quot;fine&quot;\\nNext')).toBe(
      'It\'s "fine"\nNext',
    );
    expect(unescapeAndroidString("Can\\'t load")).toBe("Can't load");
  });

  test('converts positional and sequential placeholders', () => {
    expect(convertPlaceholders('Page %1$d of %2$d (100%%)')).toBe(
      'Page {{arg1}} of {{arg2}} (100%)',
    );
    expect(convertPlaceholders('Loaded %s in %.1f s')).toBe(
      'Loaded {{arg1}} in {{arg2}} s',
    );
  });

  test('parses strings and plurals into i18next keys', () => {
    const xml = `
      <resources>
        <string name="app_name">Neko</string>
        <string name="greeting" translatable="false">Hello %s</string>
        <plurals name="chapter_count">
          <item quantity="one">%d chapter</item>
          <item quantity="other">%d chapters</item>
        </plurals>
      </resources>
    `;

    expect(parseStringsXml(xml)).toEqual({
      app_name: 'Neko',
      chapter_count_one: '{{arg1}} chapter',
      chapter_count_other: '{{arg1}} chapters',
      greeting: 'Hello {{arg1}}',
    });
  });
});
