import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  hairstyleCollection,
  hairstylePreviewFile,
} from '@sudobility/characterbuilder_lib';
import { ApprovedHead, HairstylePicker } from '../src';
import { renderWithHost } from './render';

const all = hairstyleCollection(undefined, undefined);
const first = all[0];
/** The catalog's choices (not the reference photo's). */
const cards = () => screen.queryAllByTestId(/^hairstyle-(?!photo$)/);

describe('HairstylePicker', () => {
  it('lists the catalog with previews from the asset base', () => {
    const { container } = renderWithHost(
      <HairstylePicker onChange={vi.fn()} assetBase='https://cb.test/' />
    );
    expect(screen.getByText('Hairstyle')).toBeTruthy();
    expect(screen.getByText('Let casting decide')).toBeTruthy();
    expect(cards()).toHaveLength(all.length);
    expect(
      container.querySelector(
        `img[src="https://cb.test/hairstyles/${hairstylePreviewFile(first.id, undefined)}"]`
      )
    ).toBeTruthy();
    expect(screen.queryByText('All styles')).toBeNull();
    expect(screen.queryByText('Hairstyle details')).toBeNull();
    expect(
      (screen.getByText('Clear style').closest('button') as HTMLButtonElement)
        .disabled
    ).toBe(true);
  });

  it('picks and clears a style', () => {
    const onChange = vi.fn();
    const { rerender } = renderWithHost(
      <HairstylePicker onChange={onChange} />
    );
    fireEvent.click(screen.getByTestId(`hairstyle-${first.id}`));
    expect(onChange).toHaveBeenLastCalledWith(first.id);
    rerender(<HairstylePicker value={first.id} onChange={onChange} />);
    expect(screen.getByText('✓')).toBeTruthy();
    expect(screen.getAllByText(first.label).length).toBe(2);
    fireEvent.click(screen.getByText('Clear style'));
    expect(onChange).toHaveBeenLastCalledWith(undefined);
  });

  it('filters by search and by category', () => {
    renderWithHost(<HairstylePicker onChange={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('Search hairstyles'), {
      target: { value: 'zzzz-no-such-style' },
    });
    expect(cards()).toHaveLength(0);
    expect(screen.getByText('No hairstyles match these filters.')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Search hairstyles'), {
      target: { value: '' },
    });
    fireEvent.click(screen.getByText(first.group));
    expect(cards()).toHaveLength(
      all.filter(style => style.group === first.group).length
    );
    fireEvent.click(screen.getByText('All'));
    expect(cards()).toHaveLength(all.length);
  });

  it('starts on the styles of a sex, with a switch to all', () => {
    renderWithHost(<HairstylePicker sex='male' onChange={vi.fn()} />);
    const men = hairstyleCollection('male', undefined).length;
    expect(screen.getByText('Men’s styles')).toBeTruthy();
    expect(cards()).toHaveLength(men);
    fireEvent.click(screen.getByText('All styles'));
    expect(cards()).toHaveLength(all.length);
    fireEvent.click(screen.getByText('Men’s styles'));
    expect(cards()).toHaveLength(men);
  });

  it('offers the reference photo instead of a catalog style', () => {
    const onSelect = vi.fn();
    const onChange = vi.fn();
    const { rerender } = renderWithHost(
      <HairstylePicker
        value={first.id}
        onChange={onChange}
        photo={{ uri: 'data:photo', selected: false, onSelect }}
      />
    );
    fireEvent.click(screen.getByTestId('hairstyle-photo'));
    expect(onSelect).toHaveBeenCalledTimes(1);
    rerender(
      <HairstylePicker
        value={first.id}
        onChange={onChange}
        photo={{ uri: 'data:photo', selected: true, onSelect }}
      />
    );
    expect(screen.getByText('Hairstyle from reference photo')).toBeTruthy();
    expect(screen.queryByText('✓')).toBeNull();
  });

  it('is a radio group with the chosen style checked, and marks the active filters', () => {
    const { rerender } = renderWithHost(
      <HairstylePicker sex='female' value={first.id} onChange={vi.fn()} />
    );
    fireEvent.click(screen.getByText('All styles'));
    // Native radios in a fieldset named by its legend.
    const group = screen.getByRole('group', { name: 'Select a hairstyle' });
    expect(group.tagName).toBe('FIELDSET');
    const radios = within(group).getAllByRole('radio') as HTMLInputElement[];
    expect(radios).toHaveLength(all.length);
    expect(
      (screen.getByRole('radio', { name: first.label }) as HTMLInputElement)
        .checked
    ).toBe(true);
    expect(radios.filter(radio => radio.checked)).toHaveLength(1);
    // One name, so the arrow keys move through them.
    expect(new Set(radios.map(radio => radio.name)).size).toBe(1);
    // The filter bars are named groups of toggles.
    const collection = screen.getByRole('group', {
      name: 'Hairstyle collection',
    });
    expect(within(collection).getAllByRole('button')).toHaveLength(2);
    expect(
      screen.getByRole('group', { name: 'Hairstyle categories' })
    ).toBeTruthy();
    const pressed = (name: string) =>
      screen.getByRole('button', { name }).getAttribute('aria-pressed');
    expect(pressed('All styles')).toBe('true');
    expect(pressed('Women’s styles')).toBe('false');
    expect(pressed('All')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: first.group }));
    expect(pressed('All')).toBe('false');
    expect(pressed(first.group)).toBe('true');
    rerender(
      <HairstylePicker
        value={first.id}
        onChange={vi.fn()}
        photo={{ uri: 'data:photo', selected: true, onSelect: vi.fn() }}
      />
    );
    // The photo is a toggle, and takes the choice from the catalog.
    const photo = screen.getByTestId('hairstyle-photo');
    expect(photo.getAttribute('aria-pressed')).toBe('true');
    const image = within(photo).getByRole('presentation');
    expect(image.className).toContain('object-top');
    expect(
      (screen.getAllByRole('radio') as HTMLInputElement[]).some(
        radio => radio.checked
      )
    ).toBe(false);
  });

  it('has a search field and a named country select', () => {
    renderWithHost(<HairstylePicker onChange={vi.fn()} />);
    expect(screen.getByRole('searchbox', { name: 'Search hairstyles' })).toBe(
      screen.getByPlaceholderText('Search hairstyles')
    );
    expect(screen.getByRole('combobox', { name: 'Country' })).toBeTruthy();
  });

  it('edits the details when the host wants them', () => {
    const onDetailsChange = vi.fn();
    renderWithHost(
      <HairstylePicker
        onChange={vi.fn()}
        details='beads'
        onDetailsChange={onDetailsChange}
      />
    );
    const field = screen.getByLabelText(
      'Hairstyle details'
    ) as HTMLInputElement;
    expect(field.value).toBe('beads');
    fireEvent.change(field, { target: { value: '' } });
    expect(onDetailsChange).toHaveBeenLastCalledWith(undefined);
    fireEvent.change(field, { target: { value: 'fringe' } });
    expect(onDetailsChange).toHaveBeenLastCalledWith('fringe');
  });
});

describe('ApprovedHead', () => {
  it('has a heading and what the head is for', () => {
    renderWithHost(<ApprovedHead render='data:head' />);
    expect(
      screen.getByRole('heading', { level: 3, name: 'Approved 3D head' })
    ).toBeTruthy();
    expect(
      screen.getByText('This head and your attributes guide the portrait.')
    ).toBeTruthy();
  });

  it('shows the approved render and what it is for', () => {
    renderWithHost(<ApprovedHead render='data:image/jpeg;base64,AAAA' />, {
      texts: { head: { approvedDescription: 'Guide le portrait.' } },
    });
    expect(screen.getByAltText('Approved 3D head').getAttribute('src')).toBe(
      'data:image/jpeg;base64,AAAA'
    );
    expect(screen.getByText('Approved 3D head')).toBeTruthy();
    expect(screen.getByText('Guide le portrait.')).toBeTruthy();
  });
});
