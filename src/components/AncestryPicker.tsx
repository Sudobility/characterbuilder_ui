import { useMemo } from 'react';
import { buildAncestryIndex, pathFor } from '@sudobility/characterbuilder_lib';
import { Combobox, Label, type ComboboxOption } from '../ui';

// The combobox needs a non-empty value for "any".
const ANY = '__any__';

/**
 * Demographic picker: one searchable combobox listing the whole taxonomy,
 * indented to show the parent/child hierarchy. Presentational only — the
 * taxonomy flattening and path reconstruction live in
 * `characterbuilder_lib` (`buildAncestryIndex`/`pathFor`); all strings are
 * passed in pre-localized.
 */
export function AncestryPicker(props: {
  label: string;
  path: string[];
  onChange: (path: string[]) => void;
  /** Pre-localized "any demographic" option + combobox placeholder. */
  anyLabel: string;
  searchPlaceholder: string;
  emptyMessage: string;
}) {
  const index = useMemo(() => buildAncestryIndex(), []);
  const value = props.path[props.path.length - 1] ?? ANY;

  // Flatten to combobox options, indenting labels so the hierarchy reads in the
  // list. The leading (non-breaking) indent does not interfere with name search.
  const options = useMemo<ComboboxOption[]>(() => {
    const opts: ComboboxOption[] = [{ value: ANY, label: props.anyLabel }];
    for (const { node, depth } of index.rows) {
      const indent = '  '.repeat(depth);
      const marker = depth > 0 ? '› ' : '';
      opts.push({ value: node.id, label: `${indent}${marker}${node.label}` });
    }
    return opts;
  }, [index, props.anyLabel]);

  const pick = (id: string) => {
    props.onChange(id === ANY ? [] : pathFor(id, index));
  };

  return (
    <div className="flex flex-col gap-1">
      <Label>{props.label}</Label>
      <Combobox
        options={options}
        value={value}
        onChange={pick}
        placeholder={props.anyLabel}
        searchPlaceholder={props.searchPlaceholder}
        emptyMessage={props.emptyMessage}
        className="w-full"
      />
    </div>
  );
}
