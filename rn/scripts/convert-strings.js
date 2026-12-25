const fs = require('fs');
const path = require('path');

const DEFAULT_INPUT = path.resolve(
  __dirname,
  '../../constants/src/main/res/values/strings.xml',
);
const DEFAULT_OUTPUT = path.resolve(__dirname, '../src/i18n/en.json');

/**
 * Unescape XML entities and Android string resource escapes.
 * @param {string} value
 * @returns {string}
 */
function unescapeAndroidString(value) {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')
    .replace(/\\\\/g, '\\');
}

/**
 * Convert Android printf placeholders to i18next interpolation tokens.
 * @param {string} value
 * @returns {string}
 */
function convertPlaceholders(value) {
  let index = 0;
  return value.replace(
    /%%|%(\d+)\$(?:[sdif]|\.\d+f)|%(?:[sdif]|\.\d+f)/g,
    (match, pos) => {
      if (match === '%%') {
        return '%';
      }
      if (pos !== undefined) {
        return `{{arg${pos}}}`;
      }
      index += 1;
      return `{{arg${index}}}`;
    },
  );
}

/**
 * Parse Android strings.xml into a flat i18next JSON dictionary.
 * @param {string} xml
 * @returns {Record<string, string>}
 */
function parseStringsXml(xml) {
  const result = {};

  const stringRegex = /<string\s+([^>]*?)>([\s\S]*?)<\/string>/g;
  let match = stringRegex.exec(xml);
  while (match !== null) {
    const attrs = match[1];
    const body = match[2];
    const nameMatch = attrs.match(/name="([^"]+)"/);
    if (nameMatch) {
      result[nameMatch[1]] = convertPlaceholders(
        unescapeAndroidString(body.trim()),
      );
    }
    match = stringRegex.exec(xml);
  }

  const pluralsRegex = /<plurals\s+([^>]*?)>([\s\S]*?)<\/plurals>/g;
  let pluralMatch = pluralsRegex.exec(xml);
  while (pluralMatch !== null) {
    const attrs = pluralMatch[1];
    const body = pluralMatch[2];
    const nameMatch = attrs.match(/name="([^"]+)"/);
    if (nameMatch) {
      const baseName = nameMatch[1];
      const itemRegex = /<item\s+quantity="([^"]+)">([\s\S]*?)<\/item>/g;
      let itemMatch = itemRegex.exec(body);
      while (itemMatch !== null) {
        const quantity = itemMatch[1];
        const text = convertPlaceholders(
          unescapeAndroidString(itemMatch[2].trim()),
        );
        result[`${baseName}_${quantity}`] = text;
        itemMatch = itemRegex.exec(body);
      }
    }
    pluralMatch = pluralsRegex.exec(xml);
  }

  return Object.fromEntries(
    Object.entries(result).sort(([a], [b]) => a.localeCompare(b)),
  );
}

function main() {
  const inputPath = process.argv[2] || DEFAULT_INPUT;
  const outputPath = process.argv[3] || DEFAULT_OUTPUT;
  const xml = fs.readFileSync(inputPath, 'utf8');
  const dictionary = parseStringsXml(xml);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(dictionary, null, 2)}\n`);
  const count = Object.keys(dictionary).length;
  process.stdout.write(`Wrote ${count} translation keys to ${outputPath}\n`);
}

if (require.main === module) {
  main();
}

module.exports = {
  convertPlaceholders,
  parseStringsXml,
  unescapeAndroidString,
};
