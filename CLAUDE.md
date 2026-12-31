# characterbuilder_ui

> **Git policy — never auto-commit or auto-push.** Run `git commit`, `git push`,
> or publish only when the user explicitly asks in that turn.

CharacterBuilder's presentational UI for `characterbuilder_app` (web) and
`characterbuilder_app_rn` (React Native), from one source: the FaceSpec
editor (group cards, ancestry and lookalike pickers), the hairstyle catalog
and approved-head card, the image tile and the variation / full-body
generation panels, and the wizard page layout. The apps keep routing, data
fetching (`characterbuilder_client`), auth and platform glue, and render
these components with props. Conventions shared by every product `_ui`
library: `~/projects/ui/docs/product-ui-conventions.md`
(`node ~/projects/ui/scripts/check-product-ui.mjs .` checks them).

- **Import UI only from `@sudobility/ui` subpaths.** No `react-dom`,
  `react-native`, platform packages, DOM elements, `window`/`navigator`,
  routers, i18n, auth, Firebase or DI; lint enforces it. Besides `react` and
  `ui`, only `@sudobility/characterbuilder_lib` (feature groups, ancestry
  taxonomy, hairstyle catalog, the `useVariation` / `useFullBodySheet`
  result types, generation labels) and `@sudobility/characterbuilder_types`.
  The contract types (`~/projects/ui/src/<subpath>/contract.ts`) are what
  both platforms accept, so a typecheck here is the check for both. Need
  something the contract lacks? Add it to `@sudobility/components` and
  `@sudobility/components-rn` and regenerate the contract in `ui`.
- **Host services come through `CharacterbuilderUiProvider`**
  (`src/host.tsx`): `texts` (English defaults in `src/texts.ts`, grouped
  `imageTile`, `variation`, `variationFields`, `fullBody`, `editor`,
  `ancestry`, `lookalike`, `hairstyle`, `head`, `wizard`; the app maps its i18n onto
  them), `icons` (names in `src/icons.tsx`: `check`, `download`, `close`;
  glyph defaults), `href`/`navigate`, and `notify` (shaped like
  `getInfoService().show`). Domain actions are ordinary props (`onSelect`,
  `onDownload`, `onAddClothing`, `set(key, value)`).
- Components read `useTexts()`, `useIcon()`/`<Icon>`, `useNavigation()` and
  `useNotify()`; never hard-code a user-facing string. Labels that are data
  come from `characterbuilder_lib` as they are (trait and option labels,
  hairstyle names, countries, the taxonomy).
- **The lib's keys become texts in `src/format.ts`.**
  `generationStatusLabel` / `generationErrorLabel` return a `LocalizedText`
  (`{ text }` or `{ key, params }`): `generationText()` maps the keys
  (`<panel>.status.*`, `<panel>.generate`, `<panel>.error.insufficient`)
  onto the panel's texts, with `generateOne` / `generateOther` for the
  count. `variationFieldLabel()` does the same for a field's `labelKey`.
- **Nothing navigates.** The components go to no page; a result tile's press
  is the host's (`renderResultImage`). The route-name `Navigator` context
  (`useNavigator`) lives in each app.
- **Platform-bound pieces stay in the apps** and arrive as slots or props:
  - the 3D `HeadBuilder` (a WebGL canvas on the web, a WebView on React
    Native) and the web-only `EmbeddedHeadBuilder`; only the `WizardAction`
    type they report is here;
  - the trait illustrations (SVG): `FaceSpecGroupCard`'s
    `renderTraitOption(trait, value, label)`;
  - loading an image and measuring its tile: `ImageTile` takes `src` /
    `failed`, the apps' `ConnectedImageTile` loads;
  - the file picker: `FullBodyPanel`'s `onAddClothing`;
  - the error boundary, the hairstyle preview images and the Forma renderer
    build (`characterbuilder_app/assets/hairstyles`, `scripts/prepare-forma.mjs`).
- An unset select shows its placeholder (`Any`, `Keep`). A select has no
  empty value, so going back to unset is an option of its own: `Any`
  (`__unset__`) in the editor, `Keep` (`__keep__`) in the variation panel,
  each mapped back to `undefined` / `''`.
- **One implementation, no per-platform code** (owner, 2026-12-30). There
  is no `src/platform`, `src/native` or `src/web`, no platform-suffixed
  file and no import of `react-native`, `react-dom`, `@sudobility/components`
  or `@sudobility/components-rn`; `tests/theme.test.ts` fails if one comes
  back. Every component is written once on `@sudobility/ui/components`.
  - Where the look must differ, branch on `UI_PLATFORM` in the same file,
    on class names or small props only: CSS grid on the web, wrapped rows on
    React Native (`ResultGrid`; the hairstyle catalog's two 48% columns);
    `WizardLayout`'s centred `max-w` column and home-indicator padding on
    the web, the phone spacing (16 / 12 / 8) on React Native;
    `HairstylePicker`'s clear button (beside the title on the web, after the
    catalog on React Native) and chosen mark (a badge on the web, `✓` before
    the name on React Native); the tile's selection ring, scrim and fade-in;
    the hover-only download button; `ApprovedHead`; the "Add photo" button.
  - What each control is built on: selects are the contract's compound
    `Select`, named by `SelectTrigger` `aria-label` (React Native: the
    accessible name and the option sheet's title) with `id` where a `Label`
    points at it, and unset shown by `SelectValue` `placeholder` (`Any`,
    `Keep`; the option of the same name goes back to it); numbers are
    `Input type='number'` with `min` / `max` (the numeric keyboard on React
    Native); the editor's slider is `LevelSlider` with `id` and
    `aria-valuetext`; multi-line text is `TextArea` (`rows`); the search
    field is `Input type='search'` with `aria-label`; the hairstyle catalog
    is a `RadioGroup` of `Radio` tiles named `hairstyle.select` (native
    radios in a `<fieldset>` with arrow keys on the web, `radiogroup` /
    `radio` with `checked` on React Native); image presses are `Pressable`
    (`label`, `testID`), a selectable one a toggle (`aria-pressed`: the
    selected state on React Native); the download button has the browser's
    tooltip (`title`); the filter buttons are `Button` with `aria-pressed`
    in a `Box role='group'` named `hairstyle.collection` /
    `hairstyle.categories`; the wizard is a `Box as='header'`, the step in
    a `ScrollArea` named `wizard.stepOptions`
    (`keyboardShouldPersistTaps='handled'`) and a `role='group'` bar named
    `wizard.stepActions`; the kept photo is cropped from its top
    (`Image objectPosition='top'`).
  - **No contract gap is open.** Need something the contract lacks? Add
    the prop to both component packages and the contract, then use it here.
  - Both platforms are tested: the web in `tests/`, React Native in
    `characterbuilder_app_rn/src/config/__tests__`.
- Colours are the theme's semantic classes (`text-foreground`,
  `text-muted-foreground`, `bg-muted`, `bg-background`, `border-border`,
  `bg-primary`, `border-primary`, `text-destructive`) or component
  `variant` props, never a literal palette class. The exceptions are the
  black scrims and white marks drawn over an image.
- Source lives in `src/<area>/` folders (`editor`, `head`, `portrait`,
  `wizard`; helpers in `src/format.ts`; the hairstyle filter state in
  `src/head/hairstyleFilters.ts`), re-exported from `src/index.ts`.
  Tests live in `tests/<area>.test.tsx` and render through
  `tests/render.tsx`'s `renderWithHost` (`tests/fixtures.ts` builds hook
  results). `characterbuilder_app_rn/src/config/__tests__` renders the
  components under React Native.
- Build is plain `tsc`; styling is Tailwind class names the host compiles
  (web apps scan `dist`, React Native apps scan `src` through the
  `react-native` export condition).
- Before a release, test against sibling working trees with
  `~/projects/ui/scripts/dev-sync.sh . ../characterbuilder_app ../characterbuilder_app_rn`;
  never `bun install` in those apps while testing. Never copy a dev-sync
  script into this repo.

    bun run test:unit   # vitest (never `bun test`)
    bun run verify
