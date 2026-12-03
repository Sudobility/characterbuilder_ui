/**
 * The localization callback shared UI components accept instead of owning any
 * strings or importing an i18n library. The app passes one in — typically
 * `(key, params) => t(key, params)` from react-i18next — and string-heavy
 * components (the generation panels) call it for their labels. Components with
 * only a few strings take plain pre-localized string props instead.
 */
export type Localize = (
  key: string,
  params?: Record<string, string | number>
) => string;
