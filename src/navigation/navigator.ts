/**
 * The shared navigation contract, owned by the UI library (mirrors
 * `sudojo_ui/src/navigation/navigator.ts`).
 *
 * The `Navigator` context lives here so shared UI navigates by route name —
 * `useNavigator().go('portrait', { imageId })` — without importing react-router.
 * The app (`characterbuilder_app`) supplies the concrete `Navigator` (its
 * react-router adapter over the current `/:lang`) and mounts `NavigatorProvider`.
 * Typed over `characterbuilder_lib`'s shared `CharacterBuilderRoutes`; app-only
 * routes (the marketing/content pages) are navigated by the app's own router.
 */
import { createNavigatorContext } from '@sudobility/routing/react';
import type { CharacterBuilderRoutes } from '@sudobility/characterbuilder_lib';

const ctx = createNavigatorContext<CharacterBuilderRoutes>();

export const NavigatorProvider = ctx.NavigatorProvider;
export const useNavigator = ctx.useNavigator;
