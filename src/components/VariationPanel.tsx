import { type ReactNode, useEffect, useState } from 'react';
import type { GeneratedImage } from '@sudobility/characterbuilder_types';
import type { UseVariationResult } from '@sudobility/characterbuilder_lib';
import type { Localize } from '../localize';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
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

function titleCase(v: string): string {
  return v.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
}

export interface VariationPanelProps {
  /** Logic + state from `useVariation` (called by the app). */
  variation: UseVariationResult;
  /** Localization callback, e.g. `(k, p) => t(k, p)`. */
  localize: Localize;
  /** Renders a result tile for an image (the app wires data + navigation). */
  renderResultImage: (image: GeneratedImage) => ReactNode;
}

/**
 * Generate variations of an existing headshot: presentational only. The mutable
 * traits, age/reference logic, prompt composition and the generate call live in
 * `characterbuilder_lib`'s `useVariation`; this component renders its state and
 * localizes every string through `localize`.
 */
export function VariationPanel({ variation, localize, renderResultImage }: VariationPanelProps) {
  const {
    fields,
    setField,
    age,
    setAge,
    count,
    setCount,
    counts,
    additionalPrompt,
    setAdditionalPrompt,
    bigAgeJump,
    changedAge,
    changedFields,
    busy,
    status,
    count_n,
    images,
    error,
    generate,
  } = variation;

  const [imageNote, setImageNote] = useState('');
  const [noteEdited, setNoteEdited] = useState(false);

  const fieldLabel = (key: string) => {
    const f = fields.find((x) => x.key === key);
    return f ? localize(f.labelKey) : key;
  };

  const suggestedNote = (() => {
    const parts: string[] = [];
    if (changedAge != null) parts.push(localize('variation.note.age', { age: changedAge }));
    for (const { key, value } of changedFields) {
      parts.push(localize('variation.note.trait', { value: titleCase(value), trait: fieldLabel(key).toLowerCase() }));
    }
    return parts.join(', ');
  })();
  useEffect(() => {
    if (!noteEdited) setImageNote(suggestedNote);
  }, [suggestedNote, noteEdited]);

  const genLabel =
    status === 'enqueuing'
      ? localize('variation.status.enqueuing')
      : status === 'running'
        ? localize('variation.status.rendering')
        : status === 'queued'
          ? localize('variation.status.queued')
          : localize('variation.generate', { count: count_n });

  const errorText =
    error == null
      ? null
      : error.kind === 'insufficient'
        ? localize('variation.error.insufficient', {
            required: error.required ?? 0,
            balance: error.balance ?? 0,
          })
        : error.message;

  return (
    <Card>
      <CardHeader>
        <Heading level={2} size="lg">
          {localize('variation.heading')}
        </Heading>
        <Text as="p" size="sm" className="text-theme-text-secondary">
          {localize('variation.blurb')}
        </Text>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <Label htmlFor="var-age">{localize('variation.ageLabel')}</Label>
              <Input
                id="var-age"
                className="h-9"
                type="number"
                min={1}
                max={120}
                value={age}
                placeholder={localize('variation.keepPlaceholder')}
                onChange={(e) => setAge(e.target.value)}
              />
              {bigAgeJump && (
                <Text as="span" size="xs" className="text-theme-text-secondary">
                  {localize('variation.bigAgeJumpHelp')}
                </Text>
              )}
            </div>
            {fields.map(({ key, options, value }) => (
              <div key={key} className="flex flex-col gap-1">
                <Label>{fieldLabel(key)}</Label>
                <Select value={value} onValueChange={(v) => setField(key, v)}>
                  <SelectTrigger className="h-9 w-full">
                    <SelectValue placeholder={localize('variation.keepPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {options.map((o) => (
                      <SelectItem key={o} value={o}>
                        {titleCase(o)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
            <div className="flex flex-col gap-1">
              <Label>{localize('variation.countLabel')}</Label>
              <Select value={count} onValueChange={setCount}>
                <SelectTrigger className="h-9 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {counts.map((o) => (
                    <SelectItem key={o} value={o}>
                      {o}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="var-note">{localize('variation.imageNoteLabel')}</Label>
            <Input
              id="var-note"
              value={imageNote}
              maxLength={400}
              placeholder={localize('variation.imageNotePlaceholder')}
              onChange={(e) => {
                setNoteEdited(true);
                setImageNote(e.target.value);
              }}
            />
            <Text as="span" size="xs" className="text-theme-text-secondary">
              {localize('variation.imageNoteHelp')}
            </Text>
          </div>
          <div className="flex flex-col gap-1">
            <Label>{localize('variation.additionalPromptLabel')}</Label>
            <TextArea
              value={additionalPrompt}
              onChange={setAdditionalPrompt}
              placeholder={localize('variation.additionalPromptPlaceholder')}
            />
          </div>

          {errorText && (
            <Text as="p" size="sm" className="text-red-500">
              {errorText}
            </Text>
          )}

          <div>
            <Button variant="primary" disabled={busy} onClick={() => generate(imageNote)}>
              {genLabel}
            </Button>
          </div>

          {images.length > 0 && (
            <div className="flex flex-col gap-2">
              <Text as="p" size="sm" className="text-theme-text-secondary">
                {localize('variation.resultsTitle')}
              </Text>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.map((img) => (
                  <div key={img.id}>{renderResultImage(img)}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
