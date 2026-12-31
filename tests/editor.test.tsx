import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  FEATURE_GROUPS,
  type FeatureGroup,
} from '@sudobility/characterbuilder_lib';
import type { CharacterSpec } from '@sudobility/characterbuilder_types';
import { Text } from '@sudobility/ui/components';
import {
  AncestryPicker,
  FaceSpecForm,
  FaceSpecGroupCard,
  LookalikeLevelPicker,
} from '../src';
import { renderWithHost } from './render';

const group: FeatureGroup = {
  id: 'test',
  title: 'Face',
  blurb: 'The basics',
  features: [
    {
      key: 'faceShape',
      label: 'Face shape',
      kind: 'enum',
      options: [
        { value: 'round', label: 'Round' },
        { value: 'oval', label: 'Oval' },
      ],
    },
    {
      key: 'marks',
      label: 'Marks',
      kind: 'multi',
      options: [
        { value: 'freckles', label: 'Freckles' },
        { value: 'mole', label: 'Mole' },
      ],
    },
    { key: 'ageYears', label: 'Age', kind: 'number', min: 1, max: 120 },
    {
      key: 'heightCm',
      label: 'Height',
      kind: 'slider',
      min: 140,
      max: 200,
      unit: 'cm',
      help: 'Standing height',
    },
    {
      key: 'nickname',
      label: 'Nickname',
      kind: 'text',
      placeholder: 'Any name',
    },
    { key: 'extraNotes', label: 'Notes', kind: 'text' },
  ],
} as FeatureGroup;

const spec = (values: Record<string, unknown>) => values as CharacterSpec;

describe('FaceSpecGroupCard', () => {
  it('draws a control for each kind of feature', () => {
    renderWithHost(
      <FaceSpecGroupCard
        group={group}
        spec={spec({})}
        set={vi.fn()}
        extra={<Text as='span'>Extra control</Text>}
      />
    );
    expect(screen.getByText('Face')).toBeTruthy();
    expect(screen.getByText('The basics')).toBeTruthy();
    for (const label of ['Face shape', 'Marks', 'Age', 'Height', 'Nickname'])
      expect(screen.getByText(label)).toBeTruthy();
    // The unset select and the unset slider both read "Any".
    expect(screen.getAllByText('Any')).toHaveLength(2);
    expect(screen.getByText('Standing height')).toBeTruthy();
    expect(screen.getByText('140 cm')).toBeTruthy();
    expect(screen.getByText('200 cm')).toBeTruthy();
    expect(screen.getByPlaceholderText('Any name')).toBeTruthy();
    expect(screen.getByText('Extra control')).toBeTruthy();
  });

  it('shows the chosen option through the host slot', () => {
    const renderTraitOption = vi.fn(
      (trait: string, value: string, label: string) => (
        <Text as='span'>{`${trait}/${value}/${label}`}</Text>
      )
    );
    renderWithHost(
      <FaceSpecGroupCard
        group={group}
        spec={spec({ faceShape: 'oval', heightCm: 180 })}
        set={vi.fn()}
        renderTraitOption={renderTraitOption}
      />
    );
    expect(renderTraitOption).toHaveBeenCalledWith('faceShape', 'oval', 'Oval');
    expect(screen.getByText('180 cm')).toBeTruthy();
  });

  it('reports edits, clearing with undefined', () => {
    const set = vi.fn();
    renderWithHost(
      <FaceSpecGroupCard
        group={group}
        spec={spec({ marks: ['freckles'], ageYears: 30, nickname: 'Al' })}
        set={set}
      />
    );
    fireEvent.click(screen.getByLabelText('Mole'));
    expect(set).toHaveBeenLastCalledWith('marks', ['freckles', 'mole']);
    fireEvent.click(screen.getByLabelText('Freckles'));
    expect(set).toHaveBeenLastCalledWith('marks', undefined);

    fireEvent.change(screen.getByLabelText('Age'), { target: { value: '41' } });
    expect(set).toHaveBeenLastCalledWith('ageYears', 41);
    fireEvent.change(screen.getByLabelText('Age'), { target: { value: '' } });
    expect(set).toHaveBeenLastCalledWith('ageYears', undefined);

    fireEvent.change(screen.getByLabelText('Nickname'), {
      target: { value: '' },
    });
    expect(set).toHaveBeenLastCalledWith('nickname', undefined);
    fireEvent.change(screen.getByLabelText('Notes'), {
      target: { value: 'scar' },
    });
    expect(set).toHaveBeenLastCalledWith('extraNotes', 'scar');

    fireEvent.change(screen.getByRole('slider'), { target: { value: '175' } });
    expect(set).toHaveBeenLastCalledWith('heightCm', 175);
    fireEvent.click(screen.getByText('Let casting decide'));
    expect(set).toHaveBeenLastCalledWith('heightCm', undefined);
  });

  it('takes "Any" and "Let casting decide" from the host texts', () => {
    renderWithHost(
      <FaceSpecGroupCard group={group} spec={spec({})} set={vi.fn()} />,
      { texts: { editor: { any: 'Tout', letCastingDecide: 'Au hasard' } } }
    );
    expect(screen.getAllByText('Tout')).toHaveLength(2);
    expect(screen.getByText('Au hasard')).toBeTruthy();
  });
});

describe('form fields', () => {
  it('names the select and the slider, and takes numbers', () => {
    const set = vi.fn();
    renderWithHost(
      <FaceSpecGroupCard group={group} spec={spec({})} set={set} />
    );
    // Unset shows the `Any` placeholder; the trigger carries the field's
    // id (its label points at it) and name.
    const select = screen.getByRole('combobox', { name: 'Face shape' });
    expect(select.textContent).toContain('Any');
    expect(select.id).toBe('faceShape');
    expect(select.getAttribute('aria-label')).toBe('Face shape');
    expect(select.getAttribute('title')).toBeNull();

    const age = screen.getByLabelText('Age') as HTMLInputElement;
    expect(age.type).toBe('number');
    expect([age.min, age.max]).toEqual(['1', '120']);
    fireEvent.change(age, { target: { value: '40' } });
    expect(set).toHaveBeenLastCalledWith('ageYears', 40);

    const height = screen.getByRole('slider', {
      name: 'Height',
    }) as HTMLInputElement;
    expect([height.min, height.max, height.step]).toEqual(['140', '200', '1']);
    // The label points at the slider, which says its value in words.
    expect(height.id).toBe('heightCm');
    expect(height.getAttribute('aria-valuetext')).toBe('Any');
    fireEvent.change(height, { target: { value: '180' } });
    expect(set).toHaveBeenLastCalledWith('heightCm', 180);
  });

  it('names the resemblance select', () => {
    renderWithHost(<LookalikeLevelPicker value='medium' onChange={vi.fn()} />);
    expect(
      screen.getByRole('combobox', { name: 'Resemblance level' })
    ).toBeTruthy();
  });
});

describe('FaceSpecForm', () => {
  it('draws every lib group, with the host extras under theirs', () => {
    const first = FEATURE_GROUPS[0];
    renderWithHost(
      <FaceSpecForm
        spec={spec({})}
        set={vi.fn()}
        extras={{ [first.id]: <Text as='span'>Ancestry here</Text> }}
      />
    );
    for (const { title } of FEATURE_GROUPS)
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    expect(screen.getByText('Ancestry here')).toBeTruthy();
  });
});

describe('AncestryPicker', () => {
  it('shows "any" for an empty path and the default label', () => {
    renderWithHost(<AncestryPicker path={[]} onChange={vi.fn()} />);
    expect(screen.getByText('Demographic')).toBeTruthy();
    expect(screen.getByText('Any demographic')).toBeTruthy();
  });

  it('picks a node as its path, and "any" as an empty path', () => {
    const onChange = vi.fn();
    renderWithHost(
      <AncestryPicker label='Mixed with' path={[]} onChange={onChange} />,
      { texts: { ancestry: { any: 'N’importe' } } }
    );
    expect(screen.getByText('Mixed with')).toBeTruthy();
    fireEvent.click(screen.getByText('N’importe'));
    const options = screen
      .getAllByRole('button')
      .filter(button => button.textContent?.includes('›'));
    expect(options.length).toBeGreaterThan(0);
    fireEvent.click(options[0]);
    const path = onChange.mock.calls[0][0] as string[];
    expect(path.length).toBeGreaterThan(1);
  });
});

describe('LookalikeLevelPicker', () => {
  it('shows the level and what it means', () => {
    const { rerender } = renderWithHost(
      <LookalikeLevelPicker value='low' onChange={vi.fn()} />
    );
    expect(screen.getByText('Resemblance level')).toBeTruthy();
    expect(
      screen.getByText('Faint resemblance, with several features changed.')
    ).toBeTruthy();
    rerender(<LookalikeLevelPicker value='high' onChange={vi.fn()} />);
    expect(
      screen.getByText(
        'Strong resemblance, with small but visible differences.'
      )
    ).toBeTruthy();
  });

  it('takes its texts from the host', () => {
    renderWithHost(<LookalikeLevelPicker value='medium' onChange={vi.fn()} />, {
      texts: { lookalike: { label: 'Ressemblance', mediumDescription: 'Net' } },
    });
    expect(screen.getByText('Ressemblance')).toBeTruthy();
    expect(screen.getByText('Net')).toBeTruthy();
  });
});
