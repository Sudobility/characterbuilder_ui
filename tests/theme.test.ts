// One source, the theme's colours: fails when a platform file or a literal
// colour comes back into the library.
/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';

const raw = import.meta.glob<string>('../src/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const sources = Object.entries(raw).map(([path, text]) => ({
  name: path.replace('../src/', ''),
  lines: text.split('\n'),
}));

/** `file:line: text` of every source line a pattern matches. */
function matches(pattern: RegExp): string[] {
  return sources.flatMap(({ name, lines }) =>
    lines.flatMap((line, i) =>
      pattern.test(line) ? [`${name}:${i + 1}: ${line.trim()}`] : []
    )
  );
}

const PALETTE =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const UTILITY =
  'bg|text|border|ring|ring-offset|outline|divide|from|via|to|fill|stroke|accent|caret|decoration|shadow|placeholder';

describe('theme colours', () => {
  it('has no hex, rgb() or hsl() colour', () => {
    expect(matches(/#[0-9a-fA-F]{3,8}\b/)).toEqual([]);
    expect(matches(/\b(rgba?|hsla?)\(/)).toEqual([]);
  });

  it('has no colour in a style object', () => {
    // `color: 'red'`, `backgroundColor: "#fff"`, `tintColor: …`
    expect(
      matches(/\b(\w+C|c)olor\s*:\s*['"`]/).filter(
        line => !line.startsWith('texts.ts:')
      )
    ).toEqual([]);
    expect(matches(/\bStyleSheet\b/)).toEqual([]);
  });

  it('has no literal palette class', () => {
    expect(
      matches(new RegExp(`\\b(${UTILITY})-(${PALETTE})-\\d{2,3}\\b`))
    ).toEqual([]);
  });

  it('uses black and white only for the scrims and marks drawn over an image', () => {
    const blackOrWhite = new RegExp(`\\b(${UTILITY})-(black|white)\\b`);
    const lines = matches(blackOrWhite);
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) {
      // The image tile and the clothing thumbnails, and nothing else.
      expect(line).toMatch(/^portrait\/(ImageTile|FullBodyPanel)\.tsx:/);
      const classes = line.match(new RegExp(blackOrWhite.source + '\\S*', 'g'));
      for (const name of classes ?? [])
        expect(name).toMatch(/^(bg-black\/\d+|text-white)\W*$/);
    }
  });
});

describe('one source', () => {
  it('has no per-platform file or folder', () => {
    const perPlatform = sources
      .map(({ name }) => name)
      .filter(
        name =>
          /^(platform|native|web)\//.test(name) ||
          /\.(web|native|ios|android|windows|macos)\.tsx?$/.test(name)
      );
    expect(perPlatform).toEqual([]);
  });

  it('imports no platform package', () => {
    expect(
      matches(
        /from ['"](react-native|react-dom|@sudobility\/components(-rn)?)(\/[^'"]*)?['"]/
      )
    ).toEqual([]);
  });
});
