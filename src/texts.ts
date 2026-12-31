/**
 * Every string the components show, in English. A host app overrides any of
 * them through `CharacterbuilderUiProvider texts` (usually built from its
 * i18n); the components never import an i18n library.
 *
 * Texts are grouped by area. A text that takes values uses `{name}`
 * placeholders and is filled with `fill()`; a count-dependent text is a
 * `<key>One` / `<key>Other` pair chosen with `plural()`.
 *
 * Not here: what `@sudobility/characterbuilder_lib` supplies as data (trait
 * and option labels of `FEATURE_GROUPS`, hairstyle names and groups, country
 * names, the ancestry taxonomy).
 */

/** The button and error texts every generation panel has. */
export interface GenerationTexts {
  /** The generate button while the job is being enqueued. */
  statusEnqueuing: string;
  /** The generate button while the job is waiting. */
  statusQueued: string;
  /** The generate button while the job renders. */
  statusRendering: string;
  /** The generate button, idle, for one image: `{count}`. */
  generateOne: string;
  /** The generate button, idle, for several images: `{count}`. */
  generateOther: string;
  /** Not enough credits: `{required}`, `{balance}`. */
  insufficient: string;
}

export interface CharacterbuilderTexts {
  imageTile: {
    /** Accessible name of a selectable tile that is selected. */
    selected: string;
    /** Accessible name of a selectable tile that is not selected. */
    select: string;
    /** Accessible name of a tile that opens the image. */
    view: string;
    /** Accessible name of the download button. */
    download: string;
    /** Shown when the image could not be loaded. */
    unavailable: string;
  };
  variation: GenerationTexts & {
    heading: string;
    blurb: string;
    ageLabel: string;
    /** Placeholder of a field left as it is. */
    keepPlaceholder: string;
    bigAgeJumpHelp: string;
    countLabel: string;
    imageNoteLabel: string;
    imageNotePlaceholder: string;
    imageNoteHelp: string;
    additionalPromptLabel: string;
    additionalPromptPlaceholder: string;
    resultsTitle: string;
    /** Part of the suggested note: `{age}`. */
    noteAge: string;
    /** Part of the suggested note: `{value}` `{trait}`. */
    noteTrait: string;
  };
  /** The traits a variation can change, by `useVariation` field key. */
  variationFields: {
    hairLength: string;
    hairStyle: string;
    hairTexture: string;
    hairColor: string;
    hairDensity: string;
    greying: string;
    facialHair: string;
    facialHairDensity: string;
    skinTone: string;
    build: string;
  };
  fullBody: GenerationTexts & {
    /** Heading from a headshot. */
    headingNew: string;
    /** Heading from an existing sheet. */
    headingReclothe: string;
    blurbNew: string;
    blurbReclothe: string;
    instructionsLabel: string;
    instructionsPlaceholder: string;
    clothingLabel: string;
    /** `{max}` photos. */
    clothingHelp: string;
    /** Accessible name of a clothing photo: `{index}`. */
    clothingAlt: string;
    removePhoto: string;
    addPhoto: string;
    countLabel: string;
    resultsTitle: string;
  };
  editor: {
    /** An unset option or slider. */
    any: string;
    /** Clears a slider. */
    letCastingDecide: string;
  };
  ancestry: {
    /** The picker's label, unless the component is given one. */
    label: string;
    /** The "no demographic" option and the placeholder. */
    any: string;
    searchPlaceholder: string;
    empty: string;
  };
  lookalike: {
    label: string;
    low: string;
    medium: string;
    high: string;
    lowDescription: string;
    mediumDescription: string;
    highDescription: string;
  };
  hairstyle: {
    title: string;
    /** Under the title while the reference photo's hairstyle is kept. */
    fromPhoto: string;
    /** Under the title while no style is chosen. */
    letCastingDecide: string;
    clearStyle: string;
    keepFromPhoto: string;
    mensStyles: string;
    womensStyles: string;
    allStyles: string;
    search: string;
    country: string;
    allCountries: string;
    /** The category that shows every group. */
    allGroups: string;
    empty: string;
    details: string;
    detailsPlaceholder: string;
    /** Accessible name of the men's / women's / all switch. */
    collection: string;
    /** Accessible name of the category buttons. */
    categories: string;
    /** Accessible name of the catalog's choices. */
    select: string;
  };
  head: {
    approvedTitle: string;
    approvedDescription: string;
  };
  wizard: {
    /** Accessible name of the scrolling step. */
    stepOptions: string;
    /** Accessible name of the action bar. */
    stepActions: string;
  };
}

export const DEFAULT_CHARACTERBUILDER_TEXTS: CharacterbuilderTexts = {
  imageTile: {
    selected: 'Selected',
    select: 'Select image',
    view: 'View image',
    download: 'Download image',
    unavailable: 'unavailable',
  },
  variation: {
    heading: 'Generate variations',
    blurb:
      "Change what a person can change — age, build, hair, grooming, skin tone — and we'll make a new headshot of the same face. Bone structure stays fixed.",
    ageLabel: 'Age (years)',
    keepPlaceholder: 'Keep',
    bigAgeJumpHelp:
      'Large age change — generated from the traits (not pinned to the original photo) so the age can move.',
    countLabel: 'Number of images',
    imageNoteLabel: 'Image note',
    imageNotePlaceholder: 'What changed in this variation',
    imageNoteHelp: 'Suggested from the changed traits; you can edit it.',
    additionalPromptLabel: 'Additional Prompt',
    additionalPromptPlaceholder: 'Extra details for the image generator',
    resultsTitle: 'New variations (added to this character):',
    statusEnqueuing: 'Enqueuing…',
    statusQueued: 'Queued…',
    statusRendering: 'Rendering…',
    generateOne: 'Generate {count} variation ({count} credit)',
    generateOther: 'Generate {count} variations ({count} credits)',
    insufficient: 'Not enough credits (need {required}, have {balance}).',
    noteAge: 'At {age} years old',
    noteTrait: '{value} {trait}',
  },
  variationFields: {
    hairLength: 'Hair length',
    hairStyle: 'Hair style',
    hairTexture: 'Hair texture (curl)',
    hairColor: 'Hair color',
    hairDensity: 'Hair thickness',
    greying: 'Greying',
    facialHair: 'Facial hair',
    facialHairDensity: 'Facial hair density',
    skinTone: 'Skin tone',
    build: 'Build',
  },
  fullBody: {
    headingNew: 'Full-body character sheet',
    headingReclothe: 'New sheet — change clothing',
    blurbNew:
      'Make a full-body character sheet of this person — front, side and back views on one plain-background sheet. Describe what you want, mostly the clothing. Their face and build stay the same.',
    blurbReclothe:
      'Generate another character sheet of this person with different clothing — the face, body and pose stay the same. Describe the outfit and/or upload clothing photos.',
    instructionsLabel: 'Instructions (clothing, pose, setting)',
    instructionsPlaceholder:
      'e.g. "a tailored navy suit with brown leather shoes, standing against a plain studio backdrop"',
    clothingLabel: 'Clothing photos (optional)',
    clothingHelp:
      'Upload up to {max} images of the outfit to dress the character in.',
    clothingAlt: 'clothing {index}',
    removePhoto: 'Remove',
    addPhoto: '+ Add photo',
    countLabel: 'Number of images',
    resultsTitle: 'New character sheets (added to this character):',
    statusEnqueuing: 'Enqueuing…',
    statusQueued: 'Queued…',
    statusRendering: 'Rendering…',
    generateOne: 'Generate {count} character sheet ({count} credit)',
    generateOther: 'Generate {count} character sheets ({count} credits)',
    insufficient: 'Not enough credits (need {required}, have {balance}).',
  },
  editor: {
    any: 'Any',
    letCastingDecide: 'Let casting decide',
  },
  ancestry: {
    label: 'Demographic',
    any: 'Any demographic',
    searchPlaceholder: 'Search country or region…',
    empty: 'No match',
  },
  lookalike: {
    label: 'Resemblance level',
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    lowDescription: 'Faint resemblance, with several features changed.',
    mediumDescription: 'Clear resemblance, with a few visible differences.',
    highDescription: 'Strong resemblance, with small but visible differences.',
  },
  hairstyle: {
    title: 'Hairstyle',
    fromPhoto: 'Hairstyle from reference photo',
    letCastingDecide: 'Let casting decide',
    clearStyle: 'Clear style',
    keepFromPhoto: 'Keep hairstyle from reference photo',
    mensStyles: 'Men’s styles',
    womensStyles: 'Women’s styles',
    allStyles: 'All styles',
    search: 'Search hairstyles',
    country: 'Country',
    allCountries: 'All countries',
    allGroups: 'All',
    empty: 'No hairstyles match these filters.',
    details: 'Hairstyle details',
    detailsPlaceholder: 'For example, small gold beads or a loose side fringe',
    collection: 'Hairstyle collection',
    categories: 'Hairstyle categories',
    select: 'Select a hairstyle',
  },
  head: {
    approvedTitle: 'Approved 3D head',
    approvedDescription: 'This head and your attributes guide the portrait.',
  },
  wizard: {
    stepOptions: 'Step options',
    stepActions: 'Step actions',
  },
};

/** Fill `{name}` placeholders in a text. */
export function fill(
  text: string,
  values: Record<string, string | number>
): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  );
}

/** Picks the `<key>One` or `<key>Other` text for a count, filling `{count}`. */
export function plural(
  count: number,
  one: string,
  other: string,
  values: Record<string, string | number> = {}
): string {
  return fill(count === 1 ? one : other, { ...values, count });
}

/** Deep partial, for overriding some texts of some groups. */
export type CharacterbuilderTextsOverride = {
  [G in keyof CharacterbuilderTexts]?: Partial<CharacterbuilderTexts[G]>;
};

export function mergeTexts(
  overrides: CharacterbuilderTextsOverride | undefined
): CharacterbuilderTexts {
  if (!overrides) return DEFAULT_CHARACTERBUILDER_TEXTS;
  const merged = { ...DEFAULT_CHARACTERBUILDER_TEXTS } as Record<
    string,
    object
  >;
  for (const [group, values] of Object.entries(overrides)) {
    merged[group] = {
      ...(DEFAULT_CHARACTERBUILDER_TEXTS as unknown as Record<string, object>)[
        group
      ],
      ...values,
    };
  }
  return merged as unknown as CharacterbuilderTexts;
}
