import type { ReactNode } from 'react';
import {
  FEATURE_GROUPS,
  type FeatureGroup,
  type FeatureMeta,
} from '@sudobility/characterbuilder_lib';
import type { CharacterSpec } from '@sudobility/characterbuilder_types';
import { UI_PLATFORM } from '@sudobility/ui';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Heading,
  Input,
  Label,
  LevelSlider,
  Pressable,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  TextArea,
  cn,
} from '@sudobility/ui/components';
import { useTexts } from '../host';

const WEB = UI_PLATFORM === 'web';
const UNSET = '__unset__';

/**
 * Sets a spec field: a human FaceSpec key or an animal species key, hence a
 * plain string (the active kind decides which vocabulary applies).
 * `undefined` clears it.
 */
export type SetFeature = (key: string, value: unknown) => void;

/**
 * What an option of an enum trait shows, in its menu row and in the closed
 * select: the host's trait illustration with the label, for example. Without
 * it the label alone. (React Native's select shows text only, so there it
 * keeps what text the returned node contains.)
 */
export type RenderTraitOption = (
  trait: string,
  value: string,
  label: string
) => ReactNode;

function EnumField({
  meta,
  value,
  set,
  renderTraitOption,
}: {
  meta: FeatureMeta;
  value: string | undefined;
  set: SetFeature;
  renderTraitOption?: RenderTraitOption;
}) {
  const texts = useTexts().editor;
  return (
    <Box className='flex flex-col gap-1'>
      <Label htmlFor={meta.key}>{meta.label}</Label>
      {/* Unset shows the placeholder; the `Any` option goes back to it. */}
      <Select
        value={value}
        onValueChange={next => set(meta.key, next === UNSET ? undefined : next)}
      >
        <SelectTrigger id={meta.key} aria-label={meta.label} className='w-full'>
          <SelectValue placeholder={texts.any} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={UNSET}>{texts.any}</SelectItem>
          {meta.options!.map(option => (
            <SelectItem key={option.value} value={option.value}>
              {renderTraitOption?.(meta.key, option.value, option.label) ??
                option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Box>
  );
}

function MultiField({
  meta,
  value,
  set,
}: {
  meta: FeatureMeta;
  value: string[] | undefined;
  set: SetFeature;
}) {
  const selected = value ?? [];
  const toggle = (option: string, on: boolean) => {
    const next = on
      ? [...selected, option]
      : selected.filter(other => other !== option);
    set(meta.key, next.length ? next : undefined);
  };
  return (
    <Box className='flex flex-col gap-1'>
      <Label>{meta.label}</Label>
      <Box className='flex flex-row flex-wrap gap-3'>
        {meta.options!.map(option => (
          <Checkbox
            key={option.value}
            label={option.label}
            checked={selected.includes(option.value)}
            onChange={on => toggle(option.value, on)}
          />
        ))}
      </Box>
    </Box>
  );
}

function TextField({
  meta,
  value,
  set,
}: {
  meta: FeatureMeta;
  value: string | undefined;
  set: SetFeature;
}) {
  const multiline = meta.key === 'extraNotes';
  return (
    <Box className='flex flex-col gap-1'>
      <Label htmlFor={meta.key}>{meta.label}</Label>
      {multiline ? (
        <TextArea
          id={meta.key}
          value={value ?? ''}
          onChange={next => set(meta.key, next || undefined)}
          className='min-h-20'
        />
      ) : (
        <Input
          id={meta.key}
          className='h-9'
          value={value ?? ''}
          placeholder={meta.placeholder}
          onChange={e => set(meta.key, e.target.value || undefined)}
        />
      )}
    </Box>
  );
}

function NumberField({
  meta,
  value,
  set,
}: {
  meta: FeatureMeta;
  value: number | undefined;
  set: SetFeature;
}) {
  return (
    <Box className='flex flex-col gap-1'>
      <Label htmlFor={meta.key}>{meta.label}</Label>
      <Input
        id={meta.key}
        type='number'
        min={meta.min}
        max={meta.max}
        className='h-9'
        value={value == null ? '' : String(value)}
        onChange={event => {
          const text = event.target.value;
          set(meta.key, text === '' ? undefined : Number(text));
        }}
      />
    </Box>
  );
}

function SliderField({
  meta,
  value,
  set,
}: {
  meta: FeatureMeta;
  value: number | undefined;
  set: SetFeature;
}) {
  const texts = useTexts().editor;
  const midpoint = Math.round(((meta.min! + meta.max!) / 2) * 2) / 2;
  const valueText = value == null ? texts.any : `${value} ${meta.unit ?? ''}`;
  return (
    <Box className='flex flex-col gap-2'>
      <Box className='flex flex-row items-center justify-between gap-2'>
        <Label htmlFor={meta.key}>{meta.label}</Label>
        <Text
          as='span'
          size='sm'
          className='tabular-nums text-muted-foreground'
        >
          {valueText}
        </Text>
      </Box>
      <LevelSlider
        id={meta.key}
        label={meta.label}
        aria-valuetext={valueText}
        min={meta.min!}
        max={meta.max!}
        step={meta.step ?? 1}
        value={value ?? midpoint}
        onChange={next => set(meta.key, next)}
        className='w-full'
      />
      <Box className='flex flex-row items-center justify-between'>
        <Text as='span' size='xs' className='text-muted-foreground'>
          {`${meta.min} ${meta.unit ?? ''}`}
        </Text>
        <Pressable
          onClick={() => set(meta.key, undefined)}
          testID={`facespec-clear-${meta.key}`}
        >
          <Text
            as='span'
            size='xs'
            className={cn(
              'underline underline-offset-2',
              // Muted with the bounds on the web; the text colour on React Native.
              WEB && 'text-muted-foreground'
            )}
          >
            {texts.letCastingDecide}
          </Text>
        </Pressable>
        <Text as='span' size='xs' className='text-muted-foreground'>
          {`${meta.max} ${meta.unit ?? ''}`}
        </Text>
      </Box>
      {meta.help ? (
        <Text as='p' size='sm' className='text-muted-foreground'>
          {meta.help}
        </Text>
      ) : null}
    </Box>
  );
}

export interface FaceSpecGroupCardProps {
  group: FeatureGroup;
  spec: CharacterSpec;
  set: SetFeature;
  /** A host control under the group's fields (the ancestry picker, for example). */
  extra?: ReactNode;
  renderTraitOption?: RenderTraitOption;
}

/**
 * One feature group as a titled card of controls, one per feature by its
 * kind (select, checkboxes, number, slider, text). Used by the full form
 * and, one at a time, by a wizard.
 */
export function FaceSpecGroupCard({
  group,
  spec,
  set,
  extra,
  renderTraitOption,
}: FaceSpecGroupCardProps) {
  const values = spec as Record<string, unknown>;
  return (
    <Card>
      <CardHeader>
        <Heading level={3} size='lg'>
          {group.title}
        </Heading>
        {group.blurb ? (
          <Text as='p' size='sm' className='text-muted-foreground'>
            {group.blurb}
          </Text>
        ) : null}
      </CardHeader>
      <CardContent>
        {/* Up to three columns on the web; one column on React Native. */}
        <Box
          className={
            WEB
              ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'
              : 'flex flex-col gap-4'
          }
        >
          {group.features.map(meta => {
            const value = values[meta.key];
            if (meta.kind === 'enum')
              return (
                <EnumField
                  key={meta.key}
                  meta={meta}
                  value={value as string | undefined}
                  set={set}
                  renderTraitOption={renderTraitOption}
                />
              );
            if (meta.kind === 'multi')
              return (
                <MultiField
                  key={meta.key}
                  meta={meta}
                  value={value as string[] | undefined}
                  set={set}
                />
              );
            if (meta.kind === 'number')
              return (
                <NumberField
                  key={meta.key}
                  meta={meta}
                  value={value as number | undefined}
                  set={set}
                />
              );
            if (meta.kind === 'slider')
              return (
                <SliderField
                  key={meta.key}
                  meta={meta}
                  value={value as number | undefined}
                  set={set}
                />
              );
            return (
              <TextField
                key={meta.key}
                meta={meta}
                value={value as string | undefined}
                set={set}
              />
            );
          })}
        </Box>
        {extra ? <Box className='mt-4'>{extra}</Box> : null}
      </CardContent>
    </Card>
  );
}

export interface FaceSpecFormProps {
  spec: CharacterSpec;
  set: SetFeature;
  /** Host controls under a group's fields, by group id. */
  extras?: Partial<Record<string, ReactNode>>;
  renderTraitOption?: RenderTraitOption;
}

/** The whole FaceSpec editor: a card for each of the lib's `FEATURE_GROUPS`. */
export function FaceSpecForm({
  spec,
  set,
  extras,
  renderTraitOption,
}: FaceSpecFormProps) {
  return (
    <Box className='flex flex-col gap-4'>
      {FEATURE_GROUPS.map(group => (
        <FaceSpecGroupCard
          key={group.id}
          group={group}
          spec={spec}
          set={set}
          extra={extras?.[group.id]}
          renderTraitOption={renderTraitOption}
        />
      ))}
    </Box>
  );
}
