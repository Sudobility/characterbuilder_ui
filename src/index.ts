/**
 * @sudobility/characterbuilder_ui — reusable, PRESENTATIONAL CharacterBuilder UI.
 *
 * Mirrors `@sudobility/sudojo_ui`: components here hold no business logic, no
 * network, and no localized strings. State + logic come from
 * `@sudobility/characterbuilder_lib` hooks, network from
 * `@sudobility/characterbuilder_client`, and every user-facing string is passed
 * in — as plain pre-localized props, or (for the string-heavy generation panels)
 * via an injected `localize` callback. Navigation goes through the `Navigator`
 * contract, never react-router.
 *
 * Generic app-shell/auth pieces live in `@sudobility/building_blocks`, not here.
 */

// Localization callback type (passed into string-heavy components)
export type { Localize } from './localize';

// Navigation contract (the app supplies the concrete react-router adapter)
export { NavigatorProvider, useNavigator } from './navigation/navigator';

// FaceSpec editor
export {
  FaceSpecForm,
  FaceSpecGroupCard,
  type FaceSpecFormLabels,
} from './components/FaceSpecForm';

// Portrait / generation panels (pure; driven by lib hooks)
export { ImageTile, type ImageTileLabels } from './components/ImageTile';
export { FullBodyPanel, type FullBodyPanelProps } from './components/FullBodyPanel';
export { VariationPanel, type VariationPanelProps } from './components/VariationPanel';

// Ancestry (taxonomy logic now lives in characterbuilder_lib)
export { AncestryPicker } from './components/AncestryPicker';

// Trait icons (bespoke SVG line-art)
export { TraitIcon, TraitOption, hasTraitIcon } from './components/trait-icons';

// Error boundary
export { ErrorBoundary } from './components/shell/ErrorBoundary';

export { LookalikeLevelPicker, type LookalikeLevelPickerProps } from './components/LookalikeLevelPicker';

export { HairstylePicker } from './components/head/HairstylePicker';
export { HeadBuilder } from './components/head/HeadBuilder';
export { EmbeddedHeadBuilder } from './components/head/EmbeddedHeadBuilder';
export { ApprovedHead } from './components/head/ApprovedHead';

export { WizardLayout, type WizardAction } from './components/WizardLayout';
