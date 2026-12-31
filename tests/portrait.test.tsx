import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Text } from '@sudobility/ui/components';
import { FullBodyPanel, ImageTile, VariationPanel } from '../src';
import { image, sheet, variation } from './fixtures';
import { renderWithHost } from './render';

describe('ImageTile', () => {
  it('spins while loading and says when the image failed', () => {
    const { rerender, container } = renderWithHost(
      <ImageTile src={null} alt='Portrait' />
    );
    expect(container.querySelector('img')).toBeNull();
    expect(screen.queryByText('unavailable')).toBeNull();
    rerender(<ImageTile src={null} failed alt='Portrait' />);
    expect(screen.getByText('unavailable')).toBeTruthy();
  });

  it('shows the image, caption and download button, and opens on press', () => {
    const onClick = vi.fn();
    const onDownload = vi.fn();
    renderWithHost(
      <ImageTile
        src='blob:one'
        alt='Portrait'
        label='Front'
        onClick={onClick}
        onDownload={onDownload}
      />
    );
    expect(screen.getByAltText('Portrait').getAttribute('src')).toBe(
      'blob:one'
    );
    expect(screen.getByText('Front')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('View image'));
    expect(onClick).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByLabelText('Download image'));
    expect(onDownload).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);
    // The browser's tooltip on the download button; a tile that only opens
    // is not a toggle.
    expect(screen.getByLabelText('Download image').getAttribute('title')).toBe(
      'Download image'
    );
    expect(
      screen.getByLabelText('View image').hasAttribute('aria-pressed')
    ).toBe(false);
  });

  it('is selectable, with a check on the chosen one', () => {
    const onSelect = vi.fn();
    const { rerender } = renderWithHost(
      <ImageTile src='blob:one' alt='Portrait' onSelect={onSelect} />
    );
    expect(screen.queryByText('✓')).toBeNull();
    // A toggle: not pressed until it is the chosen one.
    expect(
      screen.getByLabelText('Select image').getAttribute('aria-pressed')
    ).toBe('false');
    fireEvent.click(screen.getByLabelText('Select image'));
    expect(onSelect).toHaveBeenCalledTimes(1);
    rerender(
      <ImageTile src='blob:one' alt='Portrait' selected onSelect={onSelect} />
    );
    expect(screen.getByLabelText('Selected').getAttribute('aria-pressed')).toBe(
      'true'
    );
    expect(screen.getByText('✓')).toBeTruthy();
  });

  it('is a button whose name says what a press does', () => {
    const { rerender } = renderWithHost(
      <ImageTile src='blob:a' alt='Result' onSelect={vi.fn()} />
    );
    const name = () => {
      const tile = screen.getByTestId('image-tile-press');
      expect(tile.tagName).toBe('BUTTON');
      return tile.getAttribute('aria-label');
    };
    expect(name()).toBe('Select image');
    rerender(
      <ImageTile src='blob:a' alt='Result' selected onSelect={vi.fn()} />
    );
    expect(name()).toBe('Selected');
    rerender(<ImageTile src='blob:a' alt='Result' onClick={vi.fn()} />);
    expect(name()).toBe('View image');
  });

  it('disables the download button while downloading, and has none without a handler', () => {
    const onDownload = vi.fn();
    const { rerender } = renderWithHost(
      <ImageTile
        src='blob:one'
        alt='Portrait'
        onDownload={onDownload}
        downloading
      />
    );
    const button = screen.getByTestId('image-tile-download');
    expect((button as HTMLButtonElement).disabled).toBe(true);
    rerender(<ImageTile src='blob:one' alt='Portrait' />);
    expect(screen.queryByTestId('image-tile-download')).toBeNull();
    expect(screen.queryByTestId('image-tile-press')).toBeNull();
  });

  it('takes its labels from the host texts', () => {
    renderWithHost(<ImageTile src={null} failed alt='Portrait' />, {
      texts: { imageTile: { unavailable: 'indisponible' } },
    });
    expect(screen.getByText('indisponible')).toBeTruthy();
  });
});

describe('FullBodyPanel', () => {
  const tile = (img: { id: string }) => (
    <Text as='span'>{`tile ${img.id}`}</Text>
  );

  it('shows the new-sheet texts and generates', () => {
    const state = sheet();
    renderWithHost(<FullBodyPanel sheet={state} renderResultImage={tile} />);
    expect(screen.getByText('Full-body character sheet')).toBeTruthy();
    expect(
      screen.getByText(
        'Upload up to 3 images of the outfit to dress the character in.'
      )
    ).toBeTruthy();
    expect(screen.queryByText('+ Add photo')).toBeNull();
    expect(
      screen.queryByText('New character sheets (added to this character):')
    ).toBeNull();
    fireEvent.click(screen.getByText('Generate 1 character sheet (1 credit)'));
    expect(state.generate).toHaveBeenCalledTimes(1);
  });

  it('edits the instructions', () => {
    const state = sheet();
    renderWithHost(<FullBodyPanel sheet={state} renderResultImage={tile} />);
    const instructions = screen.getByLabelText(
      'Instructions (clothing, pose, setting)'
    ) as HTMLTextAreaElement;
    expect(instructions.rows).toBe(3);
    fireEvent.change(instructions, { target: { value: 'a red coat' } });
    expect(state.setInstructions).toHaveBeenCalledWith('a red coat');
  });

  it('re-clothes a sheet: status label, error, results', () => {
    const state = sheet({
      fromSheet: true,
      busy: true,
      status: 'running',
      error: { kind: 'insufficient', required: 5, balance: 2 },
      images: [image('a'), image('b')],
    });
    renderWithHost(<FullBodyPanel sheet={state} renderResultImage={tile} />);
    expect(screen.getByText('New sheet — change clothing')).toBeTruthy();
    const generate = screen.getByText('Rendering…').closest('button')!;
    expect(generate.disabled).toBe(true);
    expect(screen.getByRole('alert').textContent).toBe(
      'Not enough credits (need 5, have 2).'
    );
    expect(screen.getByText('tile a')).toBeTruthy();
    expect(screen.getByText('tile b')).toBeTruthy();
  });

  it('shows a server error as it is', () => {
    renderWithHost(
      <FullBodyPanel
        sheet={sheet({ error: { kind: 'error', message: 'Model busy' } })}
        renderResultImage={tile}
      />
    );
    expect(screen.getByRole('alert').textContent).toBe('Model busy');
  });

  it('adds and removes clothing photos through the host', () => {
    const onAddClothing = vi.fn();
    const state = sheet({ clothing: ['data:a', 'data:b'] });
    const { rerender } = renderWithHost(
      <FullBodyPanel
        sheet={state}
        renderResultImage={tile}
        onAddClothing={onAddClothing}
      />
    );
    expect(screen.getByAltText('clothing 2').getAttribute('src')).toBe(
      'data:b'
    );
    fireEvent.click(screen.getByText('+ Add photo'));
    expect(onAddClothing).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getAllByLabelText('Remove')[1]);
    expect(state.removeClothing).toHaveBeenCalledWith(1);

    rerender(
      <FullBodyPanel
        sheet={sheet({ clothing: ['data:a', 'data:b', 'data:c'] })}
        renderResultImage={tile}
        onAddClothing={onAddClothing}
      />
    );
    expect(screen.queryByText('+ Add photo')).toBeNull();
  });
});

describe('VariationPanel', () => {
  const tile = (img: { id: string }) => (
    <Text as='span'>{`tile ${img.id}`}</Text>
  );

  it('shows the fields with the host labels and generates with the note', () => {
    const state = variation({
      suggestedNoteParts: [
        { kind: 'age', age: 40 },
        {
          kind: 'trait',
          value: 'light-brown',
          labelKey: 'variation.field.hairColor',
        },
      ],
    });
    renderWithHost(
      <VariationPanel variation={state} renderResultImage={tile} />
    );
    expect(screen.getByText('Generate variations')).toBeTruthy();
    expect(screen.getByText('Hair length')).toBeTruthy();
    expect(screen.getByText('Build')).toBeTruthy();
    const note = screen.getByLabelText('Image note') as HTMLInputElement;
    expect(note.value).toBe('At 40 years old, Light Brown hair color');
    fireEvent.click(screen.getByText('Generate 2 variations (2 credits)'));
    expect(state.generate).toHaveBeenCalledWith(
      'At 40 years old, Light Brown hair color'
    );
  });

  it('keeps an edited note when the suggestion changes', () => {
    const state = variation();
    const { rerender } = renderWithHost(
      <VariationPanel variation={state} renderResultImage={tile} />
    );
    fireEvent.change(screen.getByLabelText('Image note'), {
      target: { value: 'my note' },
    });
    rerender(
      <VariationPanel
        variation={variation({
          suggestedNoteParts: [{ kind: 'age', age: 50 }],
        })}
        renderResultImage={tile}
      />
    );
    expect(
      (screen.getByLabelText('Image note') as HTMLInputElement).value
    ).toBe('my note');
  });

  it('edits age and the extra prompt, and warns on a big age jump', () => {
    const state = variation({ bigAgeJump: true });
    renderWithHost(
      <VariationPanel variation={state} renderResultImage={tile} />
    );
    const age = screen.getByLabelText('Age (years)') as HTMLInputElement;
    expect([age.min, age.max]).toEqual(['1', '120']);
    fireEvent.change(age, { target: { value: '70' } });
    expect(state.setAge).toHaveBeenCalledWith('70');
    expect(
      (screen.getByLabelText('Age (years)') as HTMLInputElement).type
    ).toBe('number');
    fireEvent.change(screen.getByLabelText('Additional Prompt'), {
      target: { value: 'freckles' },
    });
    expect(state.setAdditionalPrompt).toHaveBeenCalledWith('freckles');
    expect(screen.getByText(/Large age change/)).toBeTruthy();
  });

  it('shows status, error and results', () => {
    renderWithHost(
      <VariationPanel
        variation={variation({
          busy: true,
          status: 'queued',
          error: { kind: 'error', message: 'Nope' },
          images: [image('v1')],
        })}
        renderResultImage={tile}
      />,
      { texts: { variation: { statusQueued: 'En file…' } } }
    );
    expect(screen.getByText('En file…').closest('button')!.disabled).toBe(true);
    expect(screen.getByRole('alert').textContent).toBe('Nope');
    expect(
      screen.getByText('New variations (added to this character):')
    ).toBeTruthy();
    expect(screen.getByText('tile v1')).toBeTruthy();
  });
});
