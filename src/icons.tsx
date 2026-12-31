/**
 * The icons the components draw, by name. A host app may hand in its own set
 * once (`CharacterbuilderUiProvider icons`); a name it leaves out falls back
 * to a text glyph.
 *
 * The defaults are glyphs rather than the contract's icons: the contract has
 * no download arrow, and a host on `@sudobility/ui` 0.0.1 has no icon
 * components at all.
 */
import type { ComponentType } from 'react';
import { Text } from '@sudobility/ui/components';

/**
 * Any component that takes a `className` (size and colour) and an optional
 * accessible label: the contract's icons, heroicons or inline SVG on the web,
 * Svg icons on React Native.
 */
export type IconComponent = ComponentType<{
  className?: string;
  'aria-label'?: string;
}>;

/** Every icon the components ask for. */
export type CharacterbuilderIconName =
  /** The selected mark of an image tile and of a hairstyle. */
  | 'check'
  /** An image tile's download button. */
  | 'download'
  /** Removes a clothing photo. */
  | 'close';

/** A text glyph, for a name the contract has no icon for. */
export function glyph(char: string): IconComponent {
  const Glyph: IconComponent = ({ className, 'aria-label': label }) => (
    <Text as='span' className={className} aria-label={label}>
      {char}
    </Text>
  );
  Glyph.displayName = `Glyph(${char})`;
  return Glyph;
}

export const DEFAULT_CHARACTERBUILDER_ICONS: Record<
  CharacterbuilderIconName,
  IconComponent
> = {
  check: glyph('\u2713'),
  download: glyph('\u2193'),
  close: glyph('\u2715'),
};
