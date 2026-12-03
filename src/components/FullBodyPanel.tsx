import { type ReactNode } from 'react';
import type { GeneratedImage } from '@sudobility/characterbuilder_types';
import type { UseFullBodySheetResult } from '@sudobility/characterbuilder_lib';
import type { Localize } from '../localize';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Heading,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  TextArea,
} from '../ui';

export interface FullBodyPanelProps {
  /** Logic + state from `useFullBodySheet` (called by the app). */
  sheet: UseFullBodySheetResult;
  /** Localization callback, e.g. `(k, p) => t(k, p)`. */
  localize: Localize;
  /** Renders a result tile for an image (the app wires data + navigation). */
  renderResultImage: (image: GeneratedImage) => ReactNode;
}

/**
 * Full-body character sheet panel: presentational only. The reference handling,
 * prompt composition and generate call live in `characterbuilder_lib`'s
 * `useFullBodySheet`; this renders its state and localizes strings.
 */
export function FullBodyPanel({ sheet, localize, renderResultImage }: FullBodyPanelProps) {
  const {
    fromSheet,
    instructions,
    setInstructions,
    count,
    setCount,
    counts,
    clothing,
    maxClothing,
    addClothing,
    removeClothing,
    busy,
    status,
    count_n,
    images,
    error,
    generate,
  } = sheet;

  const genLabel =
    status === 'enqueuing'
      ? localize('fullBody.status.enqueuing')
      : status === 'running'
        ? localize('fullBody.status.rendering')
        : status === 'queued'
          ? localize('fullBody.status.queued')
          : localize('fullBody.generate', { count: count_n });

  const errorText =
    error == null
      ? null
      : error.kind === 'insufficient'
        ? localize('fullBody.error.insufficient', {
            required: error.required ?? 0,
            balance: error.balance ?? 0,
          })
        : error.message;

  return (
    <Card>
      <CardHeader>
        <Heading level={2} size="lg">
          {localize(fromSheet ? 'fullBody.heading.reclothe' : 'fullBody.heading.new')}
        </Heading>
        <Text as="p" size="sm" className="text-theme-text-secondary">
          {localize(fromSheet ? 'fullBody.blurb.reclothe' : 'fullBody.blurb.new')}
        </Text>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="fullbody-instructions">{localize('fullBody.instructionsLabel')}</Label>
            <TextArea
              value={instructions}
              onChange={setInstructions}
              rows={3}
              placeholder={localize('fullBody.instructionsPlaceholder')}
            />
          </div>

          {/* Optional clothing reference photos, used alongside the text. */}
          <div className="flex flex-col gap-2">
            <Label>{localize('fullBody.clothingLabel')}</Label>
            <Text as="p" size="xs" className="text-theme-text-secondary">
              {localize('fullBody.clothingHelp', { max: maxClothing })}
            </Text>
            <div className="flex flex-wrap items-center gap-2">
              {clothing.map((url, i) => (
                <div key={i} className="relative h-16 w-16 overflow-hidden rounded-md border border-theme-border">
                  <img src={url} alt={localize('fullBody.clothingAlt', { index: i + 1 })} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    aria-label={localize('fullBody.removePhoto')}
                    onClick={() => removeClothing(i)}
                    className="absolute right-0 top-0 flex h-5 w-5 items-center justify-center bg-black/60 text-xs text-white"
                  >
                    ✕
                  </button>
                </div>
              ))}
              {clothing.length < maxClothing && (
                <label className="inline-flex cursor-pointer items-center rounded-md bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary/80">
                  {localize('fullBody.addPhoto')}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      addClothing(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <Label>{localize('fullBody.countLabel')}</Label>
            <Select value={count} onValueChange={setCount}>
              <SelectTrigger className="h-9 w-40">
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

          {errorText && (
            <Text as="p" size="sm" className="text-red-500">
              {errorText}
            </Text>
          )}

          <div>
            <Button variant="primary" disabled={busy} onClick={generate}>
              {genLabel}
            </Button>
          </div>

          {images.length > 0 && (
            <div className="flex flex-col gap-2">
              <Text as="p" size="sm" className="text-theme-text-secondary">
                {localize('fullBody.resultsTitle')}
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
