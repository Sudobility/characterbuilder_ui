import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Pressable, Text } from '@sudobility/ui/components';
import {
  Icon,
  useNavigation,
  useNotify,
  useTexts,
  type IconComponent,
} from '../src';
import { renderWithHost } from './render';

function Probe() {
  const texts = useTexts();
  const notify = useNotify();
  const nav = useNavigation();
  return (
    <>
      <Text as='span'>{texts.editor.any}</Text>
      <Text as='span'>{nav.href('/gallery')}</Text>
      <Text as='span'>{nav.canNavigate ? 'can' : 'cannot'}</Text>
      <Icon name='download' className='h-4' />
      <Pressable testID='go' onClick={e => nav.go('/gallery', e)}>
        <Text as='span'>go</Text>
      </Pressable>
      <Pressable
        testID='notify'
        onClick={() => notify('Saved', 'Done', 'success' as never)}
      >
        <Text as='span'>notify</Text>
      </Pressable>
    </>
  );
}

describe('CharacterbuilderUiProvider', () => {
  it('works without a provider, on the defaults', () => {
    render(<Probe />);
    expect(screen.getByText('Any')).toBeTruthy();
    expect(screen.getByText('/gallery')).toBeTruthy();
    expect(screen.getByText('cannot')).toBeTruthy();
    expect(screen.getByText('↓')).toBeTruthy();
    fireEvent.click(screen.getByTestId('go'));
    fireEvent.click(screen.getByTestId('notify'));
  });

  it('hands the host texts, icons, links and toasts to components', () => {
    const navigate = vi.fn();
    const notify = vi.fn();
    const Download: IconComponent = () => <Text as='span'>DL</Text>;
    renderWithHost(<Probe />, {
      texts: { editor: { any: 'Tout' } },
      icons: { download: Download },
      href: path => `/fr${path}`,
      navigate,
      notify,
    });
    expect(screen.getByText('Tout')).toBeTruthy();
    expect(screen.getByText('/fr/gallery')).toBeTruthy();
    expect(screen.getByText('can')).toBeTruthy();
    expect(screen.getByText('DL')).toBeTruthy();
    fireEvent.click(screen.getByTestId('go'));
    expect(navigate).toHaveBeenCalledWith('/gallery');
    fireEvent.click(screen.getByTestId('notify'));
    expect(notify).toHaveBeenCalledWith('Saved', 'Done', 'success');
  });

  it('leaves a modified click to the link', () => {
    const navigate = vi.fn();
    renderWithHost(<Probe />, { navigate });
    fireEvent.click(screen.getByTestId('go'), { metaKey: true });
    expect(navigate).not.toHaveBeenCalled();
  });
});
