import { useState } from 'react';
import {
  hairstyleCollection,
  type HairstyleCountry,
} from '@sudobility/characterbuilder_lib';
import {
  HAIRSTYLE_CATALOG,
  type HairStyle,
  type Sex,
} from '@sudobility/characterbuilder_types';
import { useTexts } from '../host';

/** The category that shows every group (the lib's groups are names). */
export const ALL_GROUPS = 'All';
/** The country select's "no country" value: a select item cannot be empty. */
export const ALL_COUNTRIES = '__all__';

/**
 * The hairstyle catalog's filters and what they leave: the state
 * `HairstylePicker` draws. The catalog and its filtering are
 * `characterbuilder_lib`'s.
 */
export function useHairstyleFilters({
  value,
  sex,
  photo,
}: {
  value?: HairStyle;
  sex?: Sex;
  photo?: { selected: boolean };
}) {
  const texts = useTexts().hairstyle;
  const [group, setGroup] = useState<string>(ALL_GROUPS);
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState<HairstyleCountry>();
  const [allForSex, setAllForSex] = useState<Sex>();
  const selected = HAIRSTYLE_CATALOG.find(style => style.id === value);
  const search = query.trim().toLowerCase();
  const sexLabel =
    sex === 'male'
      ? texts.mensStyles
      : sex === 'female'
        ? texts.womensStyles
        : undefined;
  const showAll = !!sexLabel && allForSex === sex;
  const collection = hairstyleCollection(showAll ? undefined : sex, country);
  const groupNames = [
    ALL_GROUPS,
    ...new Set(collection.map(style => style.group)),
  ];
  const activeGroup = groupNames.includes(group) ? group : ALL_GROUPS;
  const styles = collection.filter(
    style =>
      (activeGroup === ALL_GROUPS || style.group === activeGroup) &&
      (!search ||
        (style.label + ' ' + style.group).toLowerCase().includes(search))
  );
  return {
    texts,
    /** Under the title: what is chosen. */
    summary: photo?.selected
      ? texts.fromPhoto
      : (selected?.label ?? texts.letCastingDecide),
    /** The men's / women's button's label; `undefined` without a sex. */
    sexLabel,
    showAll,
    showSexStyles: () => setAllForSex(undefined),
    showAllStyles: () => setAllForSex(sex),
    query,
    setQuery,
    country,
    setCountry: (next: string) =>
      setCountry(
        next === ALL_COUNTRIES ? undefined : (next as HairstyleCountry)
      ),
    groupNames,
    activeGroup,
    setGroup,
    /** A group's name as shown. */
    groupLabel: (name: string) =>
      name === ALL_GROUPS ? texts.allGroups : name,
    styles,
    isChosen: (id: HairStyle) => id === value && !photo?.selected,
  };
}
