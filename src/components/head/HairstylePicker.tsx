import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@sudobility/components';
import { useId, useState } from 'react';
import { HAIRSTYLE_COUNTRIES, hairstyleCollection, hairstylePreviewFile, type HairstyleCountry } from '@sudobility/characterbuilder_lib';
import { HAIRSTYLE_CATALOG, type HairStyle, type Sex } from '@sudobility/characterbuilder_types';

export function HairstylePicker({ value, onChange, assetBase = '/', details, onDetailsChange, sex, photo }: {
  value?: HairStyle;
  sex?: Sex;
  photo?: { uri: string; selected: boolean; onSelect(): void };
  assetBase?: string;
  details?: string;
  onDetailsChange?: (value: string | undefined) => void;
  onChange: (style: HairStyle | undefined) => void;
}) {
  const groupId = useId();
  const [group, setGroup] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState<HairstyleCountry>();
  const [allForSex, setAllForSex] = useState<Sex>();
  const selected = HAIRSTYLE_CATALOG.find((style) => style.id === value);
  const search = query.trim().toLowerCase();
  const genderLabel = sex === 'male' ? 'Men’s styles' : sex === 'female' ? 'Women’s styles' : undefined;
  const showAll = !!genderLabel && allForSex === sex;
  const collection = hairstyleCollection(showAll ? undefined : sex, country);
  const groupNames = ['All', ...new Set(collection.map(({ group }) => group))];
  const activeGroup = groupNames.includes(group) ? group : 'All';
  const styles = collection.filter((style) =>
    (activeGroup === 'All' || style.group === activeGroup) &&
    (!search || (style.label + ' ' + style.group).toLowerCase().includes(search))
  );

  return (
    <section className="rounded-xl border border-theme-border bg-theme-bg-primary p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Hairstyle</h3>
          <p className="text-sm text-theme-text-secondary">{photo?.selected ? 'Hairstyle from reference photo' : selected?.label ?? 'Let casting decide'}</p>
        </div>
        <button type="button" className="rounded-md border border-theme-border px-3 py-2 text-sm"
          disabled={!value && !photo?.selected} onClick={() => onChange(undefined)}>Clear style</button>
      </div>
      {photo && <button type="button" aria-pressed={photo.selected} onClick={photo.onSelect}
        className={`mb-4 flex w-full items-center gap-3 rounded-lg border-2 p-2 text-left text-sm font-medium ${photo.selected ? 'border-blue-600' : 'border-theme-border'}`}>
        <img src={photo.uri} alt="" className="h-20 w-16 rounded object-cover object-top" />
        Keep hairstyle from reference photo
      </button>}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {genderLabel && <div role="group" aria-label="Hairstyle collection" className="flex gap-2">
          <button type="button" aria-pressed={!showAll} onClick={() => setAllForSex(undefined)}
            className={`rounded-md border px-3 py-1.5 text-sm ${!showAll ? 'border-blue-600 bg-blue-600 text-white' : 'border-theme-border'}`}>
            {genderLabel}
          </button>
          <button type="button" aria-pressed={showAll} onClick={() => setAllForSex(sex)}
            className={`rounded-md border px-3 py-1.5 text-sm ${showAll ? 'border-blue-600 bg-blue-600 text-white' : 'border-theme-border'}`}>
            All styles
          </button>
        </div>}
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
          aria-label="Search hairstyles" placeholder="Search hairstyles"
          className="w-full rounded-md border border-theme-border bg-theme-bg-primary px-3 py-2 text-sm" />
        <label className="flex w-full items-center gap-3 text-sm">
          Country
          <Select value={country ?? '__all__'} onValueChange={(value) =>
            setCountry(value === '__all__' ? undefined : value as HairstyleCountry)}>
            <SelectTrigger aria-label="Country" className="w-auto min-w-0"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All countries</SelectItem>
              {HAIRSTYLE_COUNTRIES.map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}
            </SelectContent>
          </Select>
        </label>
        <div role="group" aria-label="Hairstyle categories" className="flex flex-wrap gap-2">
          {groupNames.map((name) => (
            <button key={name} type="button" aria-pressed={activeGroup === name} onClick={() => setGroup(name)}
              className={`rounded-full border px-3 py-1.5 text-sm ${activeGroup === name
                ? 'border-blue-600 bg-blue-600 text-white' : 'border-theme-border'}`}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <fieldset className="grid min-w-0 grid-cols-2 gap-3 p-0.5 sm:grid-cols-3 lg:grid-cols-4">
        <legend className="sr-only">Select a hairstyle</legend>
        {styles.map(({ id, label }) => (
          <label key={id} className={`relative cursor-pointer overflow-hidden rounded-lg border-2
            focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue-600
            ${id === value && !photo?.selected ? 'border-blue-600' : 'border-theme-border hover:border-blue-500'}`}>
            <input className="sr-only" type="radio" name={groupId} value={id} checked={id === value && !photo?.selected}
              onChange={() => onChange(id)} />
            <span className="relative block aspect-[4/5] bg-stone-200">
              <img src={`${assetBase}hairstyles/${hairstylePreviewFile(id, sex)}`} alt="" loading="lazy"
                className="absolute inset-0 h-full w-full object-cover" />
            </span>
            <span className="block px-3 py-2.5 text-sm font-medium">{label}</span>
            {id === value && !photo?.selected && <span aria-hidden="true" className="absolute right-2 top-2 rounded-full bg-blue-600 px-2 py-0.5 text-white">✓</span>}
          </label>
        ))}
        {styles.length === 0 && <p className="col-span-full text-sm">No hairstyles match these filters.</p>}
      </fieldset>
      {onDetailsChange && <label className="mt-4 flex flex-col gap-1 text-sm">
        Hairstyle details
        <input value={details ?? ''} maxLength={500}
          placeholder="For example, small gold beads or a loose side fringe"
          className="rounded-md border border-theme-border bg-theme-bg-primary px-3 py-2"
          onChange={(event) => onDetailsChange(event.target.value || undefined)} />
      </label>}
    </section>
  );
}
