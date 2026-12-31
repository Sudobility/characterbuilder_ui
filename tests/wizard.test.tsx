import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Text } from '@sudobility/ui/components';
import { WizardLayout } from '../src';
import { renderWithHost } from './render';

describe('WizardLayout', () => {
  it('shows the header, the step and the actions', () => {
    renderWithHost(
      <WizardLayout
        step='one'
        header={<Text as='span'>Create</Text>}
        actions={<Text as='span'>Next</Text>}
      >
        <Text as='span'>Step one</Text>
      </WizardLayout>
    );
    expect(screen.getByText('Create')).toBeTruthy();
    expect(screen.getByText('Step one')).toBeTruthy();
    expect(screen.getByText('Next')).toBeTruthy();
    expect(
      screen.getByText('Step one').closest('.overflow-y-auto')
    ).toBeTruthy();
    expect(screen.getByText('Step one').closest('.max-w-2xl')).toBeTruthy();
    // A header, a named scrolling region and a named group of actions.
    expect(screen.getByText('Create').closest('header')).toBeTruthy();
    expect(
      screen.getByRole('region', { name: 'Step options' }).className
    ).toContain('overflow-y-auto');
    expect(
      screen
        .getByRole('group', { name: 'Step actions' })
        .contains(screen.getByText('Next'))
    ).toBe(true);
  });

  it('is wider with `wide`, and lets a step scroll itself', () => {
    renderWithHost(
      <WizardLayout
        step='viewer'
        wide
        scroll={false}
        header={null}
        actions={null}
      >
        <Text as='span'>Viewer</Text>
      </WizardLayout>
    );
    expect(screen.getByText('Viewer').closest('.max-w-5xl')).toBeTruthy();
    expect(screen.getByText('Viewer').closest('.overflow-y-auto')).toBeNull();
  });

  it('starts a new step in a new scroll area', () => {
    const page = (step: string) => (
      <WizardLayout step={step} header={null} actions={null}>
        <Text as='span'>Body</Text>
      </WizardLayout>
    );
    const { rerender } = renderWithHost(page('one'));
    const first = screen.getByText('Body').closest('.overflow-y-auto');
    rerender(page('two'));
    expect(screen.getByText('Body').closest('.overflow-y-auto')).not.toBe(
      first
    );
  });
});
