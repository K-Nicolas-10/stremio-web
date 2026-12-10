/**
 * Universal Stremio Theme Metadata Parser & Formatter
 *
 * Compatible with Stremio Enhanced's JSDoc metadata grammar (@name, @description,
 * @author, @version, @updateUrl, @source, @license, @homepage, @requirements)
 * while supporting Universal Theme Spec v1.0 extension tags (@mode, @accent,
 * @swatches, @tags, @effects).
 */

export const REQUIRED_METADATA_KEYS = ['name', 'description', 'author', 'version'];

export const SUPPORTED_METADATA_KEYS = [
  'name',
  'description',
  'author',
  'version',
  'updateUrl',
  'source',
  'license',
  'homepage',
  'requirements',
  'mode',
  'accent',
  'swatches',
  'tags',
  'effects',
];

function parseListValue(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed || trimmed.toLowerCase() === 'none') return [];
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((v) => String(v).trim()).filter(Boolean);
      }
    } catch {
      // Fall through to comma-delimited parser
    }
  }
  return trimmed
    .replace(/^\[|\]$/g, '')
    .split(',')
    .map((item) => item.trim().replace(/^['"]|['"]$/g, ''))
    .filter(Boolean);
}

/**
 * Extracts Stremio Enhanced + Universal Spec metadata from a CSS comment header.
 * Returns null if no JSDoc block is present.
 */
export function parseMetadataFromCss(cssText) {
  if (typeof cssText !== 'string') return null;
  const blockMatch = cssText.match(/\/\*\*([\s\S]*?)\*\//);
  if (!blockMatch) return null;

  const meta = {};
  const tagRegex = /@(\w+)\s+([^\n\r]+)/g;

  for (const [, rawKey, rawValue] of blockMatch[1].matchAll(tagRegex)) {
    if (!SUPPORTED_METADATA_KEYS.includes(rawKey)) continue;
    if (meta[rawKey] !== undefined) continue;

    const value = rawValue.replace(/\*\/$/, '').trim();
    if (rawKey === 'requirements' || rawKey === 'swatches' || rawKey === 'tags' || rawKey === 'effects') {
      meta[rawKey] = parseListValue(value);
    } else {
      meta[rawKey] = value;
    }
  }

  return Object.keys(meta).length > 0 ? meta : null;
}

/**
 * Formats a theme metadata object into a clean Stremio Enhanced JSDoc header block.
 */
export function formatMetadataHeader(theme) {
  const lines = ['/**'];
  const push = (key, val) => {
    if (val === undefined || val === null) return;
    if (Array.isArray(val)) {
      if (val.length === 0) return;
      lines.push(` * @${key} ${val.join(', ')}`);
      return;
    }
    const str = String(val).trim();
    if (str) lines.push(` * @${key} ${str}`);
  };

  push('name', theme.name);
  push('description', theme.description);
  push('author', theme.author);
  push('version', theme.version || '1.0.0');
  push('license', theme.license || 'MIT');
  push('updateUrl', theme.updateUrl);
  push('source', theme.source);
  push('homepage', theme.homepage);
  push('mode', theme.mode || 'dark');
  push('accent', theme.accent || (theme.swatches && theme.swatches[2]));
  push('swatches', theme.swatches);
  push('tags', theme.tags);

  if (theme.effects && typeof theme.effects === 'object') {
    const enabledEffects = Object.entries(theme.effects)
      .filter(([, enabled]) => Boolean(enabled))
      .map(([k]) => k);
    push('effects', enabledEffects.length ? enabledEffects : ['none']);
  }

  lines.push(' */');
  return lines.join('\n');
}
