/**
 * Helpers that turn what `@sudobility/characterbuilder_lib` describes without
 * owning any copy (a `LocalizedText` key, a field's `labelKey`) into the
 * library's texts.
 */
import type { LocalizedText } from '@sudobility/characterbuilder_lib';
import {
  fill,
  plural,
  type CharacterbuilderTexts,
  type GenerationTexts,
} from './texts';

/**
 * The text of a `generationStatusLabel` / `generationErrorLabel` result. The
 * lib's keys are `<panel>.status.enqueuing|queued|rendering`,
 * `<panel>.generate` (with `count`) and `<panel>.error.insufficient` (with
 * `required`, `balance`); a `{ text }` (a server message) is shown as it is.
 * `null` in, `null` out. A key outside that set is returned unchanged.
 */
export function generationText(
  text: LocalizedText | null,
  texts: GenerationTexts
): string | null {
  if (text == null) return null;
  if ('text' in text) return text.text;
  const params = text.params ?? {};
  const key = text.key.slice(text.key.indexOf('.') + 1);
  switch (key) {
    case 'status.enqueuing':
      return texts.statusEnqueuing;
    case 'status.queued':
      return texts.statusQueued;
    case 'status.rendering':
      return texts.statusRendering;
    case 'generate':
      return plural(
        Number(params.count ?? 0),
        texts.generateOne,
        texts.generateOther,
        params
      );
    case 'error.insufficient':
      return fill(texts.insufficient, params);
    default:
      return text.key;
  }
}

/**
 * The label of a variation field from its lib `labelKey`
 * (`variation.field.hairLength`). An unknown key is returned unchanged.
 */
export function variationFieldLabel(
  labelKey: string,
  texts: CharacterbuilderTexts['variationFields']
): string {
  const name = labelKey.slice(labelKey.lastIndexOf('.') + 1);
  return (texts as Record<string, string | undefined>)[name] ?? labelKey;
}
