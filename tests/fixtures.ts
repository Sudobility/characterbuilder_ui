import { vi } from 'vitest';
import type {
  UseFullBodySheetResult,
  UseVariationResult,
} from '@sudobility/characterbuilder_lib';
import type { GeneratedImage } from '@sudobility/characterbuilder_types';

/** A generated image with only what the components read. */
export function image(id: string): GeneratedImage {
  return { id } as GeneratedImage;
}

export function sheet(
  overrides: Partial<UseFullBodySheetResult> = {}
): UseFullBodySheetResult {
  return {
    fromSheet: false,
    instructions: '',
    setInstructions: vi.fn(),
    count: '1',
    setCount: vi.fn(),
    counts: ['1', '2'],
    clothing: [],
    maxClothing: 3,
    addClothing: vi.fn(),
    removeClothing: vi.fn(),
    busy: false,
    status: 'idle',
    count_n: 1,
    images: [],
    error: null,
    generate: vi.fn(),
    ...overrides,
  };
}

export function variation(
  overrides: Partial<UseVariationResult> = {}
): UseVariationResult {
  return {
    fields: [
      {
        key: 'hairLength',
        labelKey: 'variation.field.hairLength',
        options: ['short', 'long'],
        value: 'short',
      },
      {
        key: 'build',
        labelKey: 'variation.field.build',
        options: ['slim', 'athletic'],
        value: '',
      },
    ],
    setField: vi.fn(),
    age: '30',
    setAge: vi.fn(),
    count: '2',
    setCount: vi.fn(),
    counts: ['1', '2'],
    additionalPrompt: '',
    setAdditionalPrompt: vi.fn(),
    bigAgeJump: false,
    changedFields: [],
    suggestedNoteParts: [],
    busy: false,
    status: 'idle',
    count_n: 2,
    images: [],
    error: null,
    generate: vi.fn(),
    ...overrides,
  };
}
