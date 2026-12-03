import type { ReactNode } from 'react';
import {
  FEATURE_GROUPS,
  type FeatureGroup,
  type FeatureMeta,
} from '@sudobility/characterbuilder_lib';
import type { CharacterSpec } from '@sudobility/characterbuilder_types';
import { TraitOption } from './trait-icons';
import {
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Heading,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  TextArea,
} from '../ui';

const UNSET = '__unset__';

/** The few pre-localized strings the form renders itself (the rest come from lib metadata). */
export interface FaceSpecFormLabels {
  /** Placeholder + option text for an unset enum/slider value ("Any"). */
  any: string;
  /** The "clear this slider" action ("Let casting decide"). */
  letCastingDecide: string;
}

const DEFAULT_LABELS: FaceSpecFormLabels = {
  any: 'Any',
  letCastingDecide: 'Let casting decide',
};

// The spec field a control edits — a human FaceSpec key or an animal species key,
// hence a plain string (the active kind decides which vocabulary applies).
type SetFeature = (key: string, value: unknown) => void;

function EnumField(props: {
  meta: FeatureMeta;
  value: string | undefined;
  set: SetFeature;
  labels: FaceSpecFormLabels;
}) {
  const { meta, value, set, labels } = props;
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={meta.key as string}>{meta.label}</Label>
      <Select
        value={value ?? undefined}
        onValueChange={(v) => set(meta.key, v === UNSET ? undefined : v)}
      >
        <SelectTrigger id={meta.key as string} className="w-full">
          <SelectValue placeholder={labels.any} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={UNSET}>{labels.any}</SelectItem>
          {meta.options!.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              <TraitOption trait={meta.key} value={o.value} label={o.label} />
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function MultiField(props: {
  meta: FeatureMeta;
  value: string[] | undefined;
  set: SetFeature;
}) {
  const { meta, value, set } = props;
  const selected = value ?? [];
  const toggle = (v: string, on: boolean) => {
    const next = on ? [...selected, v] : selected.filter((x) => x !== v);
    set(meta.key, next.length ? next : undefined);
  };
  return (
    <div className="flex flex-col gap-1">
      <Label>{meta.label}</Label>
      <div className="flex flex-wrap gap-3">
        {meta.options!.map((o) => (
          <label key={o.value} className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={selected.includes(o.value)}
              onChange={(on) => toggle(o.value, on)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </div>
  );
}

function TextField(props: {
  meta: FeatureMeta;
  value: string | undefined;
  set: SetFeature;
}) {
  const { meta, value, set } = props;
  const multiline = meta.key === 'extraNotes';
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={meta.key as string}>{meta.label}</Label>
      {multiline ? (
        <TextArea
          value={value ?? ''}
          onChange={(v) => set(meta.key, v || undefined)}
          className="min-h-20"
        />
      ) : (
        <Input
          id={meta.key as string}
          className="h-9"
          value={value ?? ''}
          placeholder={meta.placeholder}
          onChange={(e) => set(meta.key, e.target.value || undefined)}
        />
      )}
    </div>
  );
}

function NumberField(props: {
  meta: FeatureMeta;
  value: number | undefined;
  set: SetFeature;
}) {
  const { meta, value, set } = props;
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={meta.key as string}>{meta.label}</Label>
      <Input
        id={meta.key as string}
        className="h-9"
        type="number"
        min={meta.min}
        max={meta.max}
        value={value ?? ''}
        onChange={(e) =>
          set(
            meta.key,
            e.target.value === '' ? undefined : Number(e.target.value)
          )
        }
      />
    </div>
  );
}

function SliderField(props: {
  meta: FeatureMeta;
  value: number | undefined;
  set: SetFeature;
  labels: FaceSpecFormLabels;
}) {
  const { meta, value, set, labels } = props;
  const midpoint = Math.round(((meta.min! + meta.max!) / 2) * 2) / 2;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={meta.key as string}>{meta.label}</Label>
        <span className="text-sm tabular-nums text-theme-text-secondary">
          {value == null ? labels.any : `${value} ${meta.unit ?? ''}`}
        </span>
      </div>
      <input
        id={meta.key as string}
        type="range"
        min={meta.min}
        max={meta.max}
        step={meta.step ?? 1}
        value={value ?? midpoint}
        onChange={(event) => set(meta.key, Number(event.target.value))}
        aria-valuetext={value == null ? labels.any : `${value} ${meta.unit ?? ''}`}
        className="w-full accent-current"
      />
      <div className="flex items-center justify-between text-xs text-theme-text-secondary">
        <span>
          {meta.min} {meta.unit}
        </span>
        <button
          type="button"
          onClick={() => set(meta.key, undefined)}
          className="underline underline-offset-2"
        >
          {labels.letCastingDecide}
        </button>
        <span>
          {meta.max} {meta.unit}
        </span>
      </div>
      {meta.help && (
        <Text as="p" size="sm" className="text-theme-text-secondary">
          {meta.help}
        </Text>
      )}
    </div>
  );
}

/**
 * One FEATURE_GROUP as a titled card of controls. `extra` injects an app-owned
 * control below the grid (e.g. the hierarchical ancestry picker under "Who they
 * are"). Used both by the full form and, one at a time, by the wizard editor.
 */
export function FaceSpecGroupCard(props: {
  group: FeatureGroup;
  spec: CharacterSpec;
  set: SetFeature;
  extra?: ReactNode;
  labels?: FaceSpecFormLabels;
}) {
  const { group, set, extra } = props;
  const labels = props.labels ?? DEFAULT_LABELS;
  const spec = props.spec as Record<string, unknown>;
  return (
    <Card>
      <CardHeader>
        <Heading level={3} size="lg">
          {group.title}
        </Heading>
        {group.blurb && (
          <Text as="p" size="sm" className="text-theme-text-secondary">
            {group.blurb}
          </Text>
        )}
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {group.features.map((meta) => {
            const value = spec[meta.key];
            if (meta.kind === 'enum')
              return (
                <EnumField
                  key={meta.key as string}
                  meta={meta}
                  value={value as string | undefined}
                  set={set}
                  labels={labels}
                />
              );
            if (meta.kind === 'multi')
              return (
                <MultiField
                  key={meta.key as string}
                  meta={meta}
                  value={value as string[] | undefined}
                  set={set}
                />
              );
            if (meta.kind === 'number')
              return (
                <NumberField
                  key={meta.key as string}
                  meta={meta}
                  value={value as number | undefined}
                  set={set}
                />
              );
            if (meta.kind === 'slider')
              return (
                <SliderField
                  key={meta.key as string}
                  meta={meta}
                  value={value as number | undefined}
                  set={set}
                  labels={labels}
                />
              );
            return (
              <TextField
                key={meta.key as string}
                meta={meta}
                value={value as string | undefined}
                set={set}
              />
            );
          })}
        </div>
        {extra && <div className="mt-4">{extra}</div>}
      </CardContent>
    </Card>
  );
}

/**
 * Renders the whole comprehensive FaceSpec editor from FEATURE_GROUPS. `extras`
 * injects app-owned controls (keyed by group id) below that group's fields —
 * e.g. the hierarchical ancestry picker under "Who they are".
 */
export function FaceSpecForm(props: {
  spec: CharacterSpec;
  set: SetFeature;
  extras?: Partial<Record<string, ReactNode>>;
  labels?: FaceSpecFormLabels;
}) {
  const { spec, set, extras, labels } = props;
  return (
    <div className="flex flex-col gap-4">
      {FEATURE_GROUPS.map((group) => (
        <FaceSpecGroupCard
          key={group.id}
          group={group}
          spec={spec}
          set={set}
          extra={extras?.[group.id]}
          labels={labels}
        />
      ))}
    </div>
  );
}
