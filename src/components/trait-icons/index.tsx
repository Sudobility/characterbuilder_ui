import type { ReactNode } from 'react';
import type { FaceSpec } from '@sudobility/characterbuilder_types';
import {
  makeTraitRegistry,
  FAMILY_ACCENT,
  type SvgPrimitives,
} from '@sudobility/characterbuilder_lib';
import { cn } from '../../ui';

/**
 * Registry of detailed line-art for FaceSpec trait options, keyed by trait → option
 * value. The geometry lives once in `@sudobility/characterbuilder_lib`; this web
 * wrapper injects the DOM SVG primitives so it renders as native `<path>`/`<circle>`
 * elements. Every glyph is the inner SVG of a 0 0 48 48 canvas, stroked in
 * `currentColor` so it adapts to the active (light/dark) theme.
 */
const WEB_PRIMITIVES: SvgPrimitives = {
  Path: 'path',
  Circle: 'circle',
  Rect: 'rect',
  Ellipse: 'ellipse',
  G: 'g',
};

const REGISTRY: Partial<Record<keyof FaceSpec, Record<string, ReactNode>>> =
  makeTraitRegistry(WEB_PRIMITIVES);

export function hasTraitIcon(trait: string, value: string): boolean {
  return Boolean(REGISTRY[trait as keyof FaceSpec]?.[value]);
}

/** A trait option's illustration, or null when none exists yet. */
export function TraitIcon({
  trait,
  value,
  size = 22,
  className,
}: {
  trait: string;
  value: string;
  size?: number;
  className?: string;
}) {
  const node = REGISTRY[trait as keyof FaceSpec]?.[value];
  if (!node) return null;
  const accent = FAMILY_ACCENT[trait as keyof FaceSpec];
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={cn('shrink-0', !accent && 'text-theme-text-primary', className)}
      style={accent ? { color: accent } : undefined}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {node}
    </svg>
  );
}

/**
 * A Select option's content: the trait illustration (when available) followed by
 * its label. Used inside `SelectItem`, whose children are mirrored into the trigger
 * by Radix, so the chosen option's icon shows there too.
 */
export function TraitOption({
  trait,
  value,
  label,
}: {
  trait: string;
  value: string;
  label: string;
}) {
  return (
    <span className="flex items-center gap-2">
      <TraitIcon trait={trait} value={value} />
      <span>{label}</span>
    </span>
  );
}
