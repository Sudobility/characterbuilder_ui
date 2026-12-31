import type { ReactElement, ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import {
  CharacterbuilderUiProvider,
  type CharacterbuilderUiHost,
} from '../src';

/**
 * Renders inside the provider, as a host app would. The provider is RTL's
 * `wrapper`, so `rerender` keeps it (and the component's state).
 */
export function renderWithHost(
  ui: ReactElement,
  host: CharacterbuilderUiHost = {},
  options?: Omit<RenderOptions, 'wrapper'>
) {
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <CharacterbuilderUiProvider {...host}>
      {children}
    </CharacterbuilderUiProvider>
  );
  return render(ui, { ...options, wrapper: Wrapper });
}
