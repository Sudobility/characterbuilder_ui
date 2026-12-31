# @sudobility/characterbuilder_ui

CharacterBuilder's UI components for web and React Native, built on
[`@sudobility/ui`](https://github.com/Sudobility/ui).

## Exports

- **Editor**: `FaceSpecForm`, `FaceSpecGroupCard` (a card of controls for a
  `characterbuilder_lib` feature group; `renderTraitOption` slot for the
  host's trait illustrations), `AncestryPicker`, `LookalikeLevelPicker`.
- **Head**: `HairstylePicker` (the catalog with its filters, previews from
  `assetBase`), `ApprovedHead`.
- **Portrait**: `ImageTile` (draws `src` / `failed`; selection, caption,
  download), `VariationPanel` (`useVariation`), `FullBodyPanel`
  (`useFullBodySheet`, `onAddClothing`); both panels take
  `renderResultImage`.
- **Wizard**: `WizardLayout`, and the `WizardAction` type a step reports its
  main action with.
- **Host**: `CharacterbuilderUiProvider`, `useTexts`, `useIcon`, `Icon`,
  `useNavigation`, `useNotify`; `CharacterbuilderTexts`,
  `DEFAULT_CHARACTERBUILDER_TEXTS`, `fill`, `plural`;
  `CharacterbuilderIconName`, `DEFAULT_CHARACTERBUILDER_ICONS`, `glyph`.
- **Helpers**: `generationText`, `variationFieldLabel`.
- Types: `<Component>Props` for every component, `RenderTraitOption`,
  `SetFeature`, `GenerationTexts`.

Not here, because they are bound to a platform: the 3D head builder, the
trait illustrations, image loading, the file picker, the error boundary and
the route-name navigator. Each app owns its own.

Every component is written once, on `@sudobility/ui/components`: there is
no per-platform file, and the library imports neither `react-native` nor
`@sudobility/components(-rn)`. Looks that differ (a CSS grid on the web,
wrapped columns on React Native) are `UI_PLATFORM` branches in the same
file.

## Wiring

Mount the provider once near the root, then render components with props.

### Web

```tsx
import { CharacterbuilderUiProvider } from '@sudobility/characterbuilder_ui';

<CharacterbuilderUiProvider
  texts={texts}          // built from the app's i18n
  icons={icons}          // optional: check, download, close
  href={path => `/${lang}${path}`}
  navigate={navigate}    // React Router
  notify={(...a) => getInfoService().show(...a)}
>
  <App />
</CharacterbuilderUiProvider>
```

Tailwind `content`: `./node_modules/@sudobility/characterbuilder_ui/dist/**/*.js`.

### React Native

The same provider; the components navigate nowhere, so `navigate` can be
left out. Metro reads `src` through the `react-native` export condition;
Tailwind `content`:
`./node_modules/@sudobility/characterbuilder_ui/src/**/*.{ts,tsx}`.
`HairstylePicker` needs `assetBase`, the URL of the web app that serves
`hairstyles/`.

## Development

    bun install
    bun run verify
    ~/projects/ui/scripts/dev-sync.sh . ../characterbuilder_app ../characterbuilder_app_rn   # try it in the apps before a release
