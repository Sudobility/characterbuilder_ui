import { fireEvent, screen } from '@testing-library/react';
import { it, expect, vi } from 'vitest';
import type { StudioController } from '@sudobility/characterbuilder_lib';
import { CostumeStudio } from '../src';
import { renderWithHost } from './render';
function setup() {
  const entries = ['Sneakers', 'Heels', 'Shirt'].map((name, i) => ({
    id: name,
    name,
    kind: 'piece',
    piece: { name, slot: i < 2 ? 'Shoes' : 'Top', tags: '', description: '' },
  }));
  const run = vi.fn();
  const studio = {
    entries,
    jobs: [],
    characters: [],
    find: (id: string) => entries.find(e => e.id === id),
    run,
  } as unknown as StudioController;
  renderWithHost(
    <CostumeStudio
      studio={studio}
      upload={async () => null}
      download={async () => {}}
      portrait={() => null}
      drag={() => null}
    />
  );
  return run;
}
it('resolves a footwear conflict only after an explicit choice', () => {
  const run = setup();
  fireEvent.click(screen.getAllByText('Add to outfit')[0]!);
  fireEvent.change(screen.getByLabelText('Outfit name'), {
    target: { value: 'Night' },
  });
  fireEvent.click(screen.getAllByText('Add to outfit')[1]!);
  expect(screen.getByText(/Conflict/)).toBeTruthy();
  expect(run).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('Use Heels'));
  fireEvent.click(screen.getByText('Save outfit'));
  expect(run.mock.calls[0]?.[0]).toEqual({
    op: 'outfit',
    name: 'Night',
    items: ['Heels'],
  });
});
it('saves a partial outfit and does not invent any other slots', () => {
  const run = setup();
  fireEvent.click(screen.getAllByText('Add to outfit')[2]!);
  fireEvent.change(screen.getByLabelText('Outfit name'), {
    target: { value: 'One piece' },
  });
  fireEvent.click(screen.getByText('Save outfit'));
  expect(run.mock.calls[0]?.[0].items).toEqual(['Shirt']);
});
