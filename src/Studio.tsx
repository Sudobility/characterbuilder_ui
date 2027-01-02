import { useEffect, useId, useState, type ReactNode } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Heading,
  Image,
  Input,
  Label,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Text,
} from '@sudobility/ui/components';
import {
  reorder,
  type StudioController,
} from '@sudobility/characterbuilder_lib';
import {
  slotNames,
  costumeSlots,
  directions,
  conflicts,
  readHeight,
  outfitPieces,
  outfitProblem,
  effectiveHeight,
  cm,
  formatHeight,
  type StudioEntry as Entry,
  type StudioAction,
  type Piece,
} from '@sudobility/characterbuilder_types';

interface Props {
  studio: StudioController;
  initialCharacter?: string;
  upload: () => Promise<string | null>;
  download: (url: string, name: string) => Promise<void>;
  drag: (i: number, move: (to: number) => void) => ReactNode;
  portrait: (id: string) => ReactNode;
}
function Row({ children }: { children: ReactNode }) {
  return (
    <Box className='flex flex-row flex-wrap items-center gap-2'>{children}</Box>
  );
}
function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardContent>
        <Box className='flex flex-col gap-3 py-3'>
          <Heading level={2} size='lg'>
            {title}
          </Heading>
          {children}
        </Box>
      </CardContent>
    </Card>
  );
}
function Field({
  label,
  value,
  set,
  hint,
}: {
  label: string;
  value: string;
  set: (v: string) => void;
  hint?: string;
}) {
  const inputId = useId();
  return (
    <Box className='flex flex-col gap-1'>
      <Label htmlFor={inputId}>{label}</Label>
      <Input
        id={inputId}
        value={value}
        placeholder={hint}
        onChange={e => set(e.target.value)}
      />
    </Box>
  );
}
function Choice({
  label,
  value,
  set,
  items,
}: {
  label: string;
  value: string;
  set: (v: string) => void;
  items: (string | [string, string])[];
}) {
  return (
    <Box className='flex flex-col gap-1'>
      <Label>{label}</Label>
      <Select value={value || '_'} onValueChange={x => set(x === '_' ? '' : x)}>
        <SelectTrigger aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map(item => {
            const [v, name] = typeof item === 'string' ? [item, item] : item;
            return (
              <SelectItem key={v} value={v || '_'}>
                {name}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </Box>
  );
}
function Thumb({
  studio,
  id,
  wide = false,
}: {
  studio: StudioController;
  id?: string;
  wide?: boolean;
}) {
  const [url, set] = useState('');
  useEffect(() => {
    let ok = true;
    set('');
    if (id)
      void studio.client
        .studioImage(id)
        .then(x => {
          if (ok) set(x);
        })
        .catch(() => {});
    return () => {
      ok = false;
    };
  }, [id, studio.client]);
  return url ? (
    <Image
      src={url}
      width={wide ? 280 : 104}
      height={wide ? 220 : 104}
      objectFit='contain'
      showLoader={false}
      alt='Studio preview'
    />
  ) : null;
}
const options = (items: Entry[]) =>
  items.map(e => [e.id, e.name + ' · ' + e.id.slice(0, 5)] as [string, string]);
const tabs = ['Library', 'Outfits', 'Sheets', 'Groups', 'Results'];
export function CostumeStudio({
  studio: s,
  upload,
  download,
  initialCharacter,
  drag,
  portrait,
}: Props) {
  const [tab, go] = useState(initialCharacter ? 'Sheets' : 'Library');
  const [notice, tell] = useState('');
  const [mode, modeSet] = useState('Single');
  const [piece, edit] = useState<Piece>({
    name: '',
    slot: 'Top',
    tags: '',
    description: '',
  });
  const [custom, setCustom] = useState(''),
    [source, from] = useState(''),
    [image, photo] = useState('');
  const [quantity, qty] = useState('4'),
    [variation, vary] = useState('Colors, material and pattern');
  const [lift, shoe] = useState(''),
    [unit, measure] = useState<'cm' | 'in'>('cm');
  const [query, search] = useState(''),
    [archive, showArchived] = useState(false);
  const [selection, pick] = useState<string[]>([]),
    [outfitName, nameOutfit] = useState('');
  const [conflict, resolve] = useState<string[]>([]);
  const [character, who] = useState(initialCharacter ?? ''),
    [outfit, wear] = useState(''),
    [head, face] = useState(''),
    [view, angle] = useState<(typeof directions)[number]>('front');
  const [sheet, choose] = useState(''),
    [portraitId, setPortrait] = useState(''),
    [portraits, setPortraits] = useState<string[]>([]);
  const [width, size] = useState<4096 | 8192 | 16384>(4096),
    [method, engine] = useState<'ai' | 'standard'>('ai');
  const [crown, top] = useState(''),
    [floor, bottom] = useState('');
  const [group, load] = useState(''),
    [groupName, title] = useState(''),
    [members, order] = useState<string[]>([]);
  const [pins, pin] = useState<Record<string, string>>({});
  const [config, cfg] = useState('Default'),
    [assignments, assign] = useState<Record<string, string>>({});
  const [addId, member] = useState(''),
    [sort, sorting] = useState(false);
  const [limit, more] = useState(16);
  const people = s.characters.map(c => [c.id, c.name!] as [string, string]);
  const person = s.characters.find(c => c.id === character);
  useEffect(() => {
    let active = true;
    setPortraits([]);
    setPortrait('');
    if (character)
      void s.client
        .listCharacterImages(character)
        .then(images => {
          if (active)
            setPortraits(
              images.filter(i => i.shot !== 'full-length').map(i => i.id)
            );
        })
        .catch(() => {});
    return () => {
      active = false;
    };
  }, [character, s.client]);
  const active = s.entries.filter(e => !e.archived && !e.draft);
  const outfits = active.filter(e => e.kind === 'outfit');
  const sheets = active.filter(e => e.character === character && !!e.views);
  const heads = sheets.filter(
    e =>
      e.kind === 'head' &&
      e.pose ===
        (person?.kind === 'human'
          ? 'human'
          : (person?.upright ? 'upright ' : 'sitting ') + person?.kind)
  );
  const selected = s.find(sheet);
  const g = s.find(group);
  const setGroup = (e?: Entry, configuration = e?.configurations?.[0]) => {
    load(e?.id ?? '');
    title(e?.name ?? '');
    order(e?.members ?? []);
    cfg(configuration?.name ?? 'Default');
    assign(configuration?.outfits ?? {});
    pin(configuration?.sheets ?? {});
    sorting(false);
  };
  const setSheet = (e?: Entry) => {
    choose(e?.id ?? '');
    top(String((e?.anchors?.crown ?? 0) * 100));
    bottom(String((e?.anchors?.floor ?? 1) * 100));
    angle('front');
    if (e?.kind === 'head') face(e.id);
    else if (e?.kind === 'body') {
      wear(e.outfit ?? '');
      face('');
    }
  };
  const selectedItems = (ids: string[]) =>
    ids.map(id => s.find(id)!).filter(Boolean);
  const slot = (e: Entry) =>
    e.piece?.slot ?? s.find(e.items?.[0])?.piece?.slot ?? '';
  const add = (id: string) => {
    const item = s.find(id)!;
    const clash = selectedItems(selection).filter(i =>
      conflicts(slot(i), slot(item))
    );
    if (clash.length) resolve([id, ...clash.map(i => i.id)]);
    else pick([...selection, id]);
  };
  const library = s.entries.filter(
    e =>
      !!e.archived === archive &&
      ['piece', 'set', 'outfit', 'analysis'].includes(e.kind) &&
      [e.name, e.piece?.description, e.piece?.tags, slot(e)]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase())
  );
  function act(
    label: string,
    fn: () => void,
    disabled = false,
    primary = false
  ) {
    return (
      <Button
        variant={primary ? 'primary' : 'ghost'}
        disabled={disabled || s.busy}
        onClick={() => {
          tell('');
          fn();
        }}
      >
        {label}
      </Button>
    );
  }
  const submit = (
    label: string,
    a: StudioAction,
    done?: (e: Entry) => void,
    disabled = false
  ) => act(label, () => void s.run(a, done), disabled, true);
  const saveFile = (e: Entry) =>
    act(
      'Download PNG',
      () =>
        void s.client
          .studioImage(e.image!)
          .then(url => download(url, 'studio-' + e.id + '.png'))
          .catch(err => tell(err.message))
    );
  const result = (e: Entry) => (
    <Box
      key={e.id}
      className='flex flex-col gap-2 rounded-lg border border-border p-3'
    >
      <Text weight='medium'>{e.name}</Text>
      <Thumb studio={s} id={e.thumb} wide />
      <Row>
        {e.image && !e.views && e.kind !== 'analysis' && saveFile(e)}
        {e.views &&
          act('Open sheet', () => {
            who(e.character!);
            setSheet(e);
            go('Sheets');
          })}
        {act(
          'Archive',
          () => void s.run({ op: 'archive', id: e.id, archived: true })
        )}
      </Row>
    </Box>
  );
  const batch = ['Variations', 'Category collection', 'Themed looks'].includes(
    mode
  );
  const count = batch ? Number(quantity) : 1;
  const themed = mode === 'Themed looks',
    importing = mode === 'Photo import';
  const liftValue =
    lift === '0' ? { unit, value: 0 } : readHeight({ unit, text: lift });
  const chosenSlot =
    piece.slot === 'Other' && custom.trim() ? custom.trim() : piece.slot;
  const plans = library.filter(
    e =>
      e.kind === 'analysis' &&
      !e.archived &&
      !s.entries.some(x => x.kind === 'outfit' && x.source === e.id)
  );
  const generate = () => {
    if (importing) {
      void s.run({ op: 'analyze', image });
      return;
    }
    const actions: StudioAction[] = Array.from({ length: count }, (_, i) => {
      const change = batch
        ? mode +
          ' ' +
          (i + 1) +
          ' of ' +
          count +
          '. Vary ' +
          variation +
          '. Keep all other specified traits fixed.'
        : '';
      if (themed)
        return {
          op: 'analyze',
          theme: piece.name,
          variation: [piece.description, piece.tags, change].join(' '),
        };
      return {
        op: 'piece',
        source: source || undefined,
        image: image || undefined,
        generate: true,
        piece: {
          ...piece,
          name: piece.name + (batch ? ' ' + (i + 1) : ''),
          slot: chosenSlot,
          lift: chosenSlot === 'Shoes' ? liftValue : undefined,
        },
        draft: batch,
        variation: change,
      };
    });
    void s.run(actions);
  };
  const sizes = (
    <Choice
      label='Export width'
      value={String(width)}
      set={x => size(Number(x) as typeof width)}
      items={['4096', '8192', '16384']}
    />
  );
  const pickCharacter = (id: string) => {
    who(id);
    face('');
    setSheet();
    angle('front');
  };
  const available = selectedItems(s.find(outfit)?.items ?? []);
  const problem = outfitProblem(outfitPieces(available, s.entries), person);
  const ordered = members.map(id => {
    const c = s.characters.find(p => p.id === id),
      o = assignments[id];
    const pieces = outfitPieces(
      selectedItems(s.find(o)?.items ?? []),
      s.entries
    );
    let total = 0,
      note = '';
    try {
      if (c) total = effectiveHeight(c, pieces);
    } catch (err) {
      note = (err as Error).message;
    }
    const matching = active.filter(
      e =>
        e.kind === 'body' &&
        e.pose ===
          (c?.kind === 'human'
            ? 'human'
            : (c?.upright ? 'upright ' : 'sitting ') + c?.kind) &&
        e.character === id &&
        e.outfit === o &&
        directions.every(d => e.views?.[d])
    );
    const current = pins[id]
      ? matching.find(x => x.id === pins[id])
      : matching[0];
    return { id, c, total, note, complete: !!current, matching, current };
  });
  const configs = [
    ...(g?.configurations ?? [])
      .filter(x => x.name !== config)
      .map(x => ({
        ...x,
        outfits: Object.fromEntries(
          members.map(id => [id, x.outfits[id] ?? assignments[id]!])
        ),
      })),
    {
      name: config,
      outfits: Object.fromEntries(members.map(id => [id, assignments[id]!])),
      sheets: Object.fromEntries(
        members.filter(id => pins[id]).map(id => [id, pins[id]!])
      ),
    },
  ];
  const groupChanged =
    g?.name !== groupName ||
    members.join() !== g?.members?.join() ||
    !g.configurations?.some(
      x =>
        x.name === config &&
        members.every(
          id =>
            x.outfits[id] === assignments[id] &&
            (x.sheets?.[id] ?? '') === (pins[id] ?? '')
        )
    );
  const visible = sort
    ? [...ordered].sort((a, b) => a.total - b.total)
    : ordered;
  return (
    <Box className='flex flex-col gap-4'>
      <Row>
        {tabs.map(t => (
          <Button
            key={t}
            variant={tab === t ? 'primary' : 'ghost'}
            onClick={() => {
              go(t);
              tell('');
              more(16);
            }}
          >
            {t}
          </Button>
        ))}
      </Row>
      {s.message ? <Text size='sm'>{s.message}</Text> : null}
      {notice || s.error ? (
        <Text role='alert' className='text-destructive'>
          {notice || s.error}
        </Text>
      ) : null}
      {s.last?.thumb && !s.last.archived && !s.busy && tab !== 'Results'
        ? result(s.last)
        : null}
      {tab === 'Library' ? (
        <>
          <Panel title='Create costumes'>
            <Choice
              label='Creation mode'
              value={mode}
              items={[
                'Single',
                'Variations',
                'Category collection',
                'Themed looks',
                'Photo import',
              ]}
              set={x => {
                modeSet(x);
                photo('');
              }}
            />
            {importing ? (
              <Text>
                Identify each visible garment and accessory, then review the
                extraction cost. Repeated categories become reusable sets.
              </Text>
            ) : (
              <>
                <Field
                  label={themed ? 'Collection theme' : 'Design name'}
                  value={piece.name}
                  set={name => edit({ ...piece, name })}
                  hint={
                    themed
                      ? 'Roman legion, lunar expedition…'
                      : 'Indigo work jacket'
                  }
                />
                {!themed ? (
                  <>
                    <Choice
                      label='Category'
                      value={piece.slot}
                      set={slot => {
                        edit({ ...piece, slot, estimateCm: undefined });
                        shoe('');
                      }}
                      items={[...slotNames]}
                    />
                    <Text size='sm'>
                      {costumeSlots[
                        piece.slot as keyof typeof costumeSlots
                      ]?.join(' · ')}
                    </Text>
                    {piece.slot === 'Other' ? (
                      <Field
                        label='Custom category'
                        value={custom}
                        set={setCustom}
                      />
                    ) : null}
                    {piece.slot === 'Shoes' ? (
                      <>
                        <Text>
                          Estimated lift ·{' '}
                          {piece.estimateCm == null
                            ? 'Automatic'
                            : piece.estimateCm + ' cm'}
                        </Text>
                        <Choice
                          label='Override units'
                          value={unit}
                          set={x => {
                            measure(x as typeof unit);
                            shoe('');
                          }}
                          items={['cm', 'in']}
                        />
                        <Field
                          label='Effective lift override'
                          value={lift}
                          set={shoe}
                          hint='Optional · whole cm or quarter inches'
                        />
                      </>
                    ) : null}
                  </>
                ) : null}
                <Field
                  label='Design, materials and colors'
                  value={piece.description}
                  set={description => edit({ ...piece, description })}
                />
                <Field
                  label='Search tags'
                  value={piece.tags}
                  set={tags => edit({ ...piece, tags })}
                  hint='Era, region, culture, genre, occasion'
                />
                {batch ? (
                  <>
                    <Field
                      label='Quantity · 1–100'
                      value={quantity}
                      set={qty}
                    />
                    <Field
                      label='Vary these attributes'
                      value={variation}
                      set={vary}
                    />
                  </>
                ) : null}
              </>
            )}
            <Row>
              {!themed &&
                act(
                  'Choose reference photo',
                  () =>
                    void upload()
                      .then(x => {
                        if (x) photo(x);
                      })
                      .catch(e => tell(e.message))
                )}
              {image ? (
                <Image
                  src={image}
                  width={96}
                  height={96}
                  alt='Reference'
                  objectFit='contain'
                />
              ) : null}
              {source ? <Text>Based on {s.find(source)?.name}</Text> : null}
              {act('Reset', () => {
                from('');
                photo('');
                shoe('');
                edit({ name: '', slot: 'Top', description: '', tags: '' });
                setCustom('');
              })}
            </Row>
            {themed ? (
              <Text size='sm'>
                Plan each look for one credit. Review each plan before
                generating its pieces at one credit each.
              </Text>
            ) : null}
            <Row>
              {act(
                (themed || importing ? 'Analyze' : 'Generate') +
                  ' · ' +
                  (Number.isInteger(count) ? count : 0) +
                  ' credits',
                generate,
                !Number.isInteger(count) ||
                  count < 1 ||
                  count > 100 ||
                  (importing
                    ? !image
                    : !piece.name.trim() || (!!lift && !liftValue)),
                true
              )}
              {source &&
                mode === 'Single' &&
                submit(
                  'Save as new version',
                  {
                    op: 'piece',
                    piece: { ...piece, slot: chosenSlot, lift: liftValue },
                    source,
                    generate: false,
                  },
                  undefined,
                  !piece.name.trim() || (!!lift && !liftValue)
                )}
            </Row>
          </Panel>
        </>
      ) : null}
      {tab === 'Library' || tab === 'Outfits' ? (
        <>
          {tab === 'Outfits' ? (
            <Panel title='Build an outfit'>
              <Field label='Outfit name' value={outfitName} set={nameOutfit} />
              <Choice
                label='Start from a look'
                value={outfit}
                items={[['', 'Empty outfit'], ...options(outfits)]}
                set={id => {
                  wear(id);
                  nameOutfit(s.find(id)?.name ?? '');
                  pick(s.find(id)?.items ?? []);
                  resolve([]);
                }}
              />
              <Text size='sm'>
                Choose pieces below. Empty categories stay empty.
              </Text>
              {outfitProblem(
                outfitPieces(selectedItems(selection), s.entries)
              ) ? (
                <Text role='alert'>
                  {outfitProblem(
                    outfitPieces(selectedItems(selection), s.entries)
                  )}
                </Text>
              ) : null}
              {selectedItems(selection).map(e => (
                <Row key={e.id}>
                  <Thumb studio={s} id={e.thumb} />
                  <Text>
                    {slot(e)} · {e.name}
                  </Text>
                  {act('Remove', () => {
                    pick(selection.filter(i => i !== e.id));
                    resolve([]);
                  })}
                </Row>
              ))}
              {conflict.length ? (
                <>
                  <Text role='alert'>
                    Conflict ·{' '}
                    {selectedItems(conflict)
                      .map(i => i.name)
                      .join(' / ')}
                  </Text>
                  <Row>
                    {act('Keep current selection', () => resolve([]))}
                    {act('Use ' + s.find(conflict[0])?.name, () => {
                      pick([
                        ...selection.filter(id => !conflict.includes(id)),
                        conflict[0]!,
                      ]);
                      resolve([]);
                    })}
                  </Row>
                </>
              ) : null}
              <Row>
                {submit(
                  'Save outfit',
                  { op: 'outfit', name: outfitName, items: selection },
                  e => wear(e.id),
                  !outfitName.trim() ||
                    !selection.length ||
                    !!conflict.length ||
                    !!outfitProblem(
                      outfitPieces(selectedItems(selection), s.entries)
                    )
                )}
                {outfit &&
                  submit(
                    'Mannequin · 1 credit',
                    { op: 'mannequin', outfit },
                    undefined,
                    selection.join() !== s.find(outfit)?.items?.join()
                  )}
              </Row>
            </Panel>
          ) : null}
          <Panel title={'Wardrobe · ' + library.length}>
            <Field
              label='Search names, categories and tags'
              value={query}
              set={x => {
                search(x);
                more(16);
              }}
            />
            <Row>
              {act(archive ? 'Show active' : 'Show archived', () =>
                showArchived(!archive)
              )}
            </Row>
            {plans.length > 1 &&
              act(
                'Extract ' +
                  plans.length +
                  ' matching looks · ' +
                  plans.reduce(
                    (total, e) => total + (e.pieces?.length ?? 0),
                    0
                  ) +
                  ' credits',
                () =>
                  void s.run(
                    plans.map(e => ({
                      op: 'import',
                      analysis: e.id,
                      draft: true,
                    }))
                  )
              )}
            {!library.length ? (
              <Text>
                No matching pieces yet. Create or import a design in Library.
              </Text>
            ) : null}
            {library.slice(0, limit).map(e => (
              <Box
                key={e.id}
                className='flex flex-col gap-2 rounded-lg border border-border p-3'
              >
                <Row>
                  <Thumb studio={s} id={e.thumb} />
                  <Box className='flex flex-col gap-1'>
                    <Text weight='medium'>{e.name}</Text>
                    <Text size='sm'>
                      {[e.draft ? 'Draft' : '', e.kind, slot(e), e.piece?.tags]
                        .filter(Boolean)
                        .join(' · ')}
                    </Text>
                  </Box>
                </Row>
                {e.piece ? (
                  <Text size='sm'>
                    {e.piece.description}
                    {e.piece.slot === 'Shoes'
                      ? ' · Lift ' +
                        (e.piece.lift
                          ? formatHeight(e.piece.lift)
                          : e.piece.estimateCm == null
                            ? 'unknown'
                            : e.piece.estimateCm + ' cm estimated')
                      : ''}
                  </Text>
                ) : null}
                {e.items ? (
                  <Text>
                    {selectedItems(e.items)
                      .map(i => i.name)
                      .join(' · ')}
                  </Text>
                ) : null}
                {e.pieces ? (
                  <Text>{e.pieces.map(p => p.name).join(' · ')}</Text>
                ) : null}
                <Row>
                  {e.draft && submit('Keep', { op: 'keep', id: e.id })}
                  {e.pieces &&
                    submit('Extract outfit · ' + e.pieces.length + ' credits', {
                      op: 'import',
                      analysis: e.id,
                    })}
                  {e.kind === 'piece' &&
                    act('Edit or vary', () => {
                      from(e.id);
                      edit({
                        ...e.piece!,
                        slot: slotNames.includes(e.piece!.slot as never)
                          ? e.piece!.slot
                          : 'Other',
                      });
                      setCustom(e.piece!.slot);
                      shoe(e.piece!.lift?.value.toString() ?? '');
                      measure(e.piece!.lift?.unit ?? 'cm');
                      photo('');
                      modeSet('Single');
                      go('Library');
                    })}
                  {e.kind === 'piece' &&
                    submit('Duplicate', {
                      op: 'piece',
                      piece: { ...e.piece!, name: e.name + ' copy' },
                      source: e.id,
                      generate: false,
                    })}
                  {e.kind === 'outfit' &&
                    act('Customize', () => {
                      wear(e.id);
                      pick(e.items!);
                      nameOutfit(e.name);
                      resolve([]);
                      go('Outfits');
                    })}
                  {['set', 'piece'].includes(e.kind) &&
                    !e.archived &&
                    act(
                      'Add to outfit',
                      () => {
                        add(e.id);
                        go('Outfits');
                      },
                      selection.includes(e.id)
                    )}
                  {act(
                    e.archived ? 'Restore' : 'Archive',
                    () =>
                      void s.run({
                        op: 'archive',
                        id: e.id,
                        archived: !archive,
                      })
                  )}
                </Row>
              </Box>
            ))}
            {library.length > limit && act('Show more', () => more(limit + 16))}
          </Panel>
        </>
      ) : null}

      {tab === 'Sheets' ? (
        <>
          <Panel title='Eight-view character sheets'>
            <Choice
              label='Character'
              value={character}
              items={[['', 'Choose a character'], ...people]}
              set={pickCharacter}
            />
            {person ? (
              <>
                <Text>Front portrait · {person.name}</Text>
                <Row>
                  {[...new Set([person.previewImageId, ...portraits])]
                    .filter(Boolean)
                    .map(id => (
                      <Box key={id} className='w-24'>
                        {portrait(id!)}
                        {act(
                          (portraitId || person.previewImageId) === id
                            ? 'Selected'
                            : 'Choose',
                          () => {
                            setPortrait(id!);
                            face('');
                          },
                          false,
                          (portraitId || person.previewImageId) === id
                        )}
                      </Box>
                    ))}
                </Row>
                {submit(
                  'Generate close-ups · 8 credits',
                  { op: 'sheet', character, portrait: portraitId || undefined },
                  setSheet,
                  !portraitId && !person.previewImageId
                )}
                <Choice
                  label='Face reference'
                  value={head}
                  items={[['', 'Front portrait'], ...options(heads)]}
                  set={id => {
                    face(id);
                    angle('front');
                  }}
                />
                {head ? (
                  <>
                    <Thumb studio={s} id={s.find(head)?.thumb} wide />
                    <Choice
                      label='Reference direction'
                      value={view}
                      items={[...directions]}
                      set={v => angle(v as typeof view)}
                    />
                  </>
                ) : null}
                <Choice
                  label='Dressed full body'
                  value={outfit}
                  items={[['', 'Choose a saved outfit'], ...options(outfits)]}
                  set={wear}
                />
                {outfit ? (
                  <>
                    <Text>{available.map(i => i.name).join(' · ')}</Text>
                    {problem ? <Text role='alert'>{problem}</Text> : null}
                    {submit(
                      'Generate full body · 8 credits',
                      {
                        op: 'sheet',
                        character,
                        outfit,
                        portrait: portraitId || undefined,
                        head: head || undefined,
                        view,
                      },
                      setSheet,
                      !!problem ||
                        (!head && !portraitId && !person.previewImageId)
                    )}
                  </>
                ) : null}
              </>
            ) : (
              <Text>Save a front portrait as a character to begin.</Text>
            )}
          </Panel>
          {sheets.length ? (
            <Panel title='Review and export'>
              <Choice
                label='Sheet version'
                value={sheet}
                items={[['', 'Select a version'], ...options(sheets)]}
                set={v => setSheet(s.find(v))}
              />
              {selected ? (
                <>
                  <Thumb studio={s} id={selected.thumb} wide />
                  <Choice
                    label='View to regenerate'
                    value={view}
                    items={[...directions]}
                    set={v => angle(v as typeof view)}
                  />
                  {submit(
                    'Replace one view · 1 credit',
                    {
                      op: 'sheet',
                      character,
                      outfit: selected.outfit,
                      replace: selected.id,
                      direction: view,
                    },
                    setSheet
                  )}
                  <Thumb studio={s} id={selected.previews?.[view]} wide />
                  {selected.anchors ? (
                    <>
                      <Text>
                        Front view anchors · percent from the top of the frame.
                        Exclude headwear and hair from the measured height.
                      </Text>
                      <Thumb studio={s} id={selected.calibration} wide />
                      <Field label='Crown %' value={crown} set={top} />
                      <Field label='Ground %' value={floor} set={bottom} />
                      {submit('Save anchors', {
                        op: 'anchors',
                        sheet,
                        anchors: {
                          crown: Number(crown) / 100,
                          floor: Number(floor) / 100,
                        },
                      })}
                    </>
                  ) : null}
                  {sizes}
                  <Choice
                    label='Enlargement'
                    value={method}
                    items={[
                      ['ai', 'AI when needed'],
                      ['standard', 'Standard resizing'],
                    ]}
                    set={v => engine(v as typeof method)}
                  />
                  {submit(
                    'Export 4 × 2 PNG' +
                      (method === 'ai' ? ' · up to 8 credits' : ''),
                    { op: 'export', sheet, width, method }
                  )}
                </>
              ) : null}
            </Panel>
          ) : null}
        </>
      ) : null}
      {tab === 'Groups' ? (
        <Panel title='Relative height lineup'>
          <Choice
            label='Saved group'
            value={group}
            items={[
              ['', 'New group'],
              ...options(active.filter(e => e.kind === 'group')),
            ]}
            set={v => setGroup(s.find(v))}
          />
          <Field label='Group name' value={groupName} set={title} />
          {g ? (
            <Choice
              label='Load configuration'
              value={
                g.configurations?.some(x => x.name === config) ? config : ''
              }
              items={[
                ['', 'New configuration'],
                ...g.configurations!.map(x => x.name),
              ]}
              set={v => {
                if (v)
                  setGroup(
                    g,
                    g.configurations!.find(x => x.name === v)
                  );
                else cfg('');
              }}
            />
          ) : null}
          <Field
            label='Configuration name · change to save another look'
            value={config}
            set={cfg}
          />
          <Choice
            label='Add member'
            value={addId}
            items={[
              ['', 'Choose a character'],
              ...people.filter(([id]) => !members.includes(id)),
            ]}
            set={v => {
              if (v) order([...members, v]);
              member('');
            }}
          />
          <Text size='sm'>
            Drag to reorder or use arrows. Each member needs a matching
            eight-view sheet.
          </Text>
          {visible.map(
            ({ id, c, note, complete, total, matching, current }, i) => {
              const move = (to: number) => {
                order(
                  reorder(
                    visible.map(v => v.id),
                    i,
                    to
                  )
                );
                sorting(false);
              };
              return (
                <Box
                  key={id}
                  className='flex flex-col gap-2 rounded-lg border border-border p-3'
                >
                  <Row>
                    {drag(i, move)}
                    <Text weight='medium'>
                      {i + 1}. {c?.name ?? 'Missing character'}
                    </Text>
                    {act('↑', () => move(i - 1), i === 0)}
                    {act('↓', () => move(i + 1), i === members.length - 1)}
                    {act('Remove', () => order(members.filter(x => x !== id)))}
                  </Row>
                  <Choice
                    label='Outfit'
                    value={assignments[id] ?? ''}
                    items={[['', 'Assign outfit'], ...options(outfits)]}
                    set={v => {
                      assign({ ...assignments, [id]: v });
                      pin({ ...pins, [id]: '' });
                    }}
                  />
                  {matching.length > 0 ? (
                    <Choice
                      label='Dressed front view'
                      value={pins[id] ?? ''}
                      set={v => pin({ ...pins, [id]: v })}
                      items={[
                        ['', 'Latest complete sheet'],
                        ...options(matching),
                      ]}
                    />
                  ) : null}
                  {current ? (
                    <Thumb studio={s} id={current.previews?.front} />
                  ) : null}
                  <Text>
                    {note || !c?.height
                      ? note || 'Height not set'
                      : formatHeight(c.height) +
                        ' + ' +
                        Number((total - cm(c.height)).toFixed(3)) +
                        ' cm lift = ' +
                        Number(total.toFixed(3)) +
                        ' cm'}
                  </Text>
                  {!complete &&
                    act('Missing views · open Sheets', () => {
                      pickCharacter(id);
                      wear(assignments[id] ?? '');
                      go('Sheets');
                    })}
                </Box>
              );
            }
          )}
          <Row>
            {act(sort ? 'Use manual order' : 'Sort by effective height', () =>
              sorting(!sort)
            )}
            {submit(
              'Save group and configuration',
              {
                op: 'group',
                source: group || undefined,
                name: groupName,
                members,
                configurations: configs,
              },
              e =>
                setGroup(
                  e,
                  e.configurations!.find(x => x.name === config)
                ),
              members.length < 2 ||
                !groupName.trim() ||
                !config.trim() ||
                members.some(id => !assignments[id])
            )}
          </Row>
          {groupChanged ? (
            <Text size='sm'>Save changes before rendering.</Text>
          ) : null}
          {sizes}
          <Row>
            {[true, false].map(preview => (
              <Box key={String(preview)}>
                {submit(
                  preview ? 'Preview' : 'Render lineup',
                  {
                    op: 'lineup',
                    group,
                    configuration: config,
                    order: visible.map(x => x.id),
                    preview,
                    width,
                  },
                  undefined,
                  groupChanged || visible.some(x => !x.complete || !!x.note)
                )}
              </Box>
            ))}
          </Row>
        </Panel>
      ) : null}
      {tab === 'Results' ? (
        <>
          <Panel title='Completed images'>
            {active
              .filter(e => e.image && !['analysis', 'piece'].includes(e.kind))
              .slice(0, limit)
              .map(result)}
            {act('Show more', () => more(limit + 16))}
          </Panel>
          <Panel title='Recent tasks'>
            {s.jobs.slice(0, 40).map(j => (
              <Box key={j.id} className='flex flex-col gap-1'>
                <Text>
                  {j.action} · {j.state} · {j.spent} credits
                </Text>
                {j.error ? <Text>{j.error}</Text> : null}
                {j.state === 'failed' &&
                  submit(
                    'Retry unfinished work · up to ' +
                      Math.max(0, j.cost - j.spent) +
                      ' credits',
                    { op: 'retry', id: j.id }
                  )}
              </Box>
            ))}
          </Panel>
        </>
      ) : null}
    </Box>
  );
}
