# CLAUDE.md — characterbuilder_ui

`@sudobility/characterbuilder_ui` — the reusable CharacterBuilder UI library,
extracted from `characterbuilder_app`. Consumed the way `sudojo_app` consumes
`@sudobility/sudojo_ui`. Package manager is **bun**.

## What lives here

**PRESENTATIONAL ONLY** — mirrors `@sudobility/sudojo_ui`. Components here hold
NO business logic, NO network, NO localized strings, and NO react-router. The
rules (and where the removed concerns went):

1. **Routing** → the `Navigator` contract. `src/navigation/navigator.ts` creates
   the context (`NavigatorProvider` / `useNavigator`) via `@sudobility/routing/react`,
   typed over `CharacterBuilderRoutes` (defined in **characterbuilder_lib**
   `src/routing/routes.ts`). Components navigate with `useNavigator().go('portrait',
   { imageId })`; the **app** supplies the concrete react-router adapter
   (`characterbuilder_app/src/routing/navigation.tsx`) and mounts the provider
   under `/:lang`. The old localized `LocalizedLink` / `LinkWrapper` /
   `LocalizedNavigate` / `useLocalizedNavigate` / `useBreadcrumbs` /
   `BreadcrumbBuilder` / `config/languages.ts` now live in the **app**
   (`src/routing/`, `src/config/languages.ts`).
2. **Business logic** → **characterbuilder_lib**. The variation/full-body panel
   logic is `useVariation` / `useFullBodySheet`; ancestry taxonomy is
   `buildAncestryIndex` / `pathFor` / `pathForAncestry` / `pathLabel`; image
   helpers are `fileToDownscaledDataUrl` / `blobToDownscaledDataUrl` /
   `prepareThumbnail`; `downloadImage` also moved there.
3. **Network** → **characterbuilder_client** (composed by the lib hooks). ui never
   imports the client or react-query.
4. **Strings** → passed in. Plain pre-localized props on most components
   (`ImageTileLabels`, `FaceSpecFormLabels`, `AncestryPicker`'s `anyLabel` etc.,
   `ErrorBoundary`'s `title`/`message`/`reloadLabel`). The string-heavy generation
   panels take a single `localize: Localize` callback (hybrid rule) and call it
   for every label; the app passes `(k, p) => t(k, p)`.

Files:
- `src/navigation/navigator.ts` — the `Navigator` context seam.
- `src/localize.ts` — the `Localize` callback type.
- `src/components/FaceSpecForm.tsx` — `FaceSpecForm` / `FaceSpecGroupCard`
  (renders `FEATURE_GROUPS` from lib; `FaceSpecFormLabels` for "Any" / "Let
  casting decide").
- `src/components/trait-icons/**` — bespoke SVG line-art; `TraitIcon` /
  `TraitOption` / `hasTraitIcon`.
- `src/components/{ImageTile,FullBodyPanel,VariationPanel}.tsx` — pure panels. The
  panels take the lib hook result + `localize` + an injected `renderResultImage`;
  `ImageTile` takes an injected `loadThumbnail` + `onDownload` (no client).
- `src/components/AncestryPicker.tsx` — ancestry combobox (taxonomy from lib).
- `src/components/shell/ErrorBoundary.tsx`.
- `src/ui.ts` — **internal** barrel over `@sudobility/components`.

The app wires lib hooks + localized labels into these via small connected
wrappers (`ConnectedImageTile`, `ConnectedVariationPanel`, `ConnectedFullBodyPanel`)
— the `sudojo_app` → `sudojo_ui` pattern. Generic app-shell/auth components live
in `@sudobility/building_blocks`, **not here**.

## Commands

- `bun run build` — `tsc -p tsconfig.build.json` → `dist/`, then
  `node scripts/fix-esm-imports.mjs` (rewrites relative ESM specifiers to
  fully-qualified Node paths; `tsc` under `moduleResolution: bundler` emits
  extensionless imports Node's loader rejects).
- `bun run typecheck` — `tsc --noEmit`.
- No test suite, no lint script.

## Conventions

- Everything is exported from `src/index.ts` as named exports (+ types),
  mirroring `sudojo_ui`.
- Keep the `src/` subdirectory layout stable: components rely on relative
  imports (`../ui`, `../localize`) that resolve by position.
- Peer deps (not bundled): `react`, `react-dom`, `@sudobility/routing`,
  `@sudobility/components`, `@sudobility/building_blocks`,
  `@sudobility/characterbuilder_{types,lib}`. NOT `characterbuilder_client`,
  `@tanstack/react-query`, or `react-router-dom` — those were removed when the
  logic/network/routing moved to lib/client/app.

## Install gotchas

- `.npmrc` scopes `@sudobility` to GitHub Packages; `bun install` needs a GitHub
  token with `read:packages` (`~/.npmrc` / `NODE_AUTH_TOKEN`).
- CI/CD (`.github/workflows/ci-cd.yml`) delegates to
  `johnqh/workflows/.github/workflows/unified-cicd.yml@main` with
  `publish-target: github`; published public (`publishConfig.access: public`).
