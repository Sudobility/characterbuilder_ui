import { useMemo } from 'react';
import { buildAncestryIndex, pathFor } from '@sudobility/characterbuilder_lib';
import { Box, Combobox, Label } from '@sudobility/ui/components';
import { useTexts } from '../host';

// The combobox needs a non-empty value for "any".
const ANY = '__any__';

export interface AncestryPickerProps {
  /** The field's label. Default: `ancestry.label`. */
  label?: string;
  /** The chosen node and its ancestors, root first. Empty: any. */
  path: string[];
  onChange: (path: string[]) => void;
}

/**
 * The demographic picker: one searchable combobox over the whole taxonomy,
 * indented to show the hierarchy. The taxonomy and its paths are
 * `characterbuilder_lib`'s (`buildAncestryIndex`, `pathFor`).
 */
export function AncestryPicker({ label, path, onChange }: AncestryPickerProps) {
  const texts = useTexts().ancestry;
  const index = useMemo(() => buildAncestryIndex(), []);
  const value = path[path.length - 1] ?? ANY;

  // The leading indent does not interfere with name search.
  const options = useMemo(() => {
    const all = [{ value: ANY, label: texts.any }];
    for (const { node, depth } of index.rows) {
      const indent = '  '.repeat(depth);
      const marker = depth > 0 ? '› ' : '';
      all.push({ value: node.id, label: `${indent}${marker}${node.label}` });
    }
    return all;
  }, [index, texts.any]);

  return (
    <Box className='flex flex-col gap-1'>
      <Label>{label ?? texts.label}</Label>
      <Combobox
        options={options}
        value={value}
        onChange={id => onChange(id === ANY ? [] : pathFor(id, index))}
        placeholder={texts.any}
        searchPlaceholder={texts.searchPlaceholder}
        emptyMessage={texts.empty}
        className='w-full'
      />
    </Box>
  );
}
