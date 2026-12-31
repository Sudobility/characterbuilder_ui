import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CHARACTERBUILDER_TEXTS as T,
  fill,
  generationText,
  mergeTexts,
  plural,
  variationFieldLabel,
} from '../src';

describe('generationText', () => {
  it('maps the lib keys onto the panel texts', () => {
    expect(generationText(null, T.variation)).toBeNull();
    expect(generationText({ text: 'Server said no' }, T.variation)).toBe(
      'Server said no'
    );
    expect(
      generationText({ key: 'variation.status.enqueuing' }, T.variation)
    ).toBe('Enqueuing…');
    expect(generationText({ key: 'fullBody.status.queued' }, T.fullBody)).toBe(
      'Queued…'
    );
    expect(
      generationText({ key: 'fullBody.status.rendering' }, T.fullBody)
    ).toBe('Rendering…');
    expect(
      generationText(
        { key: 'variation.generate', params: { count: 1 } },
        T.variation
      )
    ).toBe('Generate 1 variation (1 credit)');
    expect(
      generationText(
        { key: 'fullBody.generate', params: { count: 3 } },
        T.fullBody
      )
    ).toBe('Generate 3 character sheets (3 credits)');
    expect(
      generationText(
        {
          key: 'variation.error.insufficient',
          params: { required: 4, balance: 1 },
        },
        T.variation
      )
    ).toBe('Not enough credits (need 4, have 1).');
    expect(generationText({ key: 'variation.other' }, T.variation)).toBe(
      'variation.other'
    );
  });
});

describe('variationFieldLabel', () => {
  it('reads the field name off the lib key', () => {
    expect(
      variationFieldLabel('variation.field.skinTone', T.variationFields)
    ).toBe('Skin tone');
    expect(variationFieldLabel('variation.field.nope', T.variationFields)).toBe(
      'variation.field.nope'
    );
  });
});

describe('texts helpers', () => {
  it('fills, pluralises and merges', () => {
    expect(fill('{a} and {b}', { a: 1 })).toBe('1 and {b}');
    expect(plural(1, '{count} one', '{count} many')).toBe('1 one');
    expect(plural(2, '{count} one', '{count} many')).toBe('2 many');
    expect(mergeTexts(undefined)).toBe(T);
    const merged = mergeTexts({ editor: { any: 'Tout' } });
    expect(merged.editor.any).toBe('Tout');
    expect(merged.editor.letCastingDecide).toBe('Let casting decide');
    expect(merged.imageTile).toBe(T.imageTile);
  });
});
