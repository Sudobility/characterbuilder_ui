import { type ReactNode, useEffect, useState } from 'react';
import type { GeneratedImage } from '@sudobility/characterbuilder_types';
import {
  type UseVariationResult,
  generationErrorLabel,
  generationStatusLabel,
  titleCase,
} from '@sudobility/characterbuilder_lib';
import { UI_PLATFORM } from '@sudobility/ui';
import {
  Box,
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
} from '@sudobility/ui/components';
import { generationText, variationFieldLabel } from '../format';
import { useTexts } from '../host';
import { fill } from '../texts';
import { Field, ResultGrid } from './parts';

const WEB = UI_PLATFORM === 'web';

/**
 * The option that leaves a trait as it is (`''` in `useVariation`): a select
 * item cannot have an empty value.
 */
const KEEP = '__keep__';

export interface VariationPanelProps {
  /** Logic and state from `useVariation` (called by the host). */
  variation: UseVariationResult;
  /** A result tile for an image (the host wires data and navigation). */
  renderResultImage: (image: GeneratedImage) => ReactNode;
}

/**
 * Generate variations of an existing headshot: age, the mutable traits, a
 * count, an image note (suggested from what changed until it is edited), an
 * extra prompt, the generate button and the results. The traits, the prompt
 * and the generate call are `useVariation`'s.
 */
export function VariationPanel({
  variation,
  renderResultImage,
}: VariationPanelProps) {
  const { variation: texts, variationFields } = useTexts();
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
    suggestedNoteParts,
    busy,
    status,
    count_n,
    images,
    error,
    generate,
  } = variation;

  const [imageNote, setImageNote] = useState('');
  const [noteEdited, setNoteEdited] = useState(false);

  const suggestedNote = suggestedNoteParts
    .map(part =>
      part.kind === 'age'
        ? fill(texts.noteAge, { age: part.age })
        : fill(texts.noteTrait, {
            value: titleCase(part.value),
            trait: variationFieldLabel(
              part.labelKey,
              variationFields
            ).toLowerCase(),
          })
    )
    .join(', ');
  useEffect(() => {
    if (!noteEdited) setImageNote(suggestedNote);
  }, [suggestedNote, noteEdited]);

  const generateLabel = generationText(
    generationStatusLabel(status, 'variation', count_n),
    texts
  );
  const errorText = generationText(
    generationErrorLabel(error, 'variation'),
    texts
  );

  return (
    <Card>
      <CardHeader>
        <Heading level={2} size='lg'>
          {texts.heading}
        </Heading>
        <Text as='p' size='sm' className='text-muted-foreground'>
          {texts.blurb}
        </Text>
      </CardHeader>
      <CardContent>
        <Box className='flex flex-col gap-4'>
          {/* Two columns from `sm` on the web; one column on React Native. */}
          <Box
            className={
              WEB
                ? 'grid grid-cols-1 gap-3 sm:grid-cols-2'
                : 'flex flex-col gap-3'
            }
          >
            <Field>
              <Label htmlFor='var-age'>{texts.ageLabel}</Label>
              <Input
                id='var-age'
                type='number'
                min={1}
                max={120}
                className='h-9'
                value={age}
                placeholder={texts.keepPlaceholder}
                onChange={event => setAge(event.target.value)}
              />
              {bigAgeJump ? (
                <Text as='span' size='xs' className='text-muted-foreground'>
                  {texts.bigAgeJumpHelp}
                </Text>
              ) : null}
            </Field>
            {fields.map(({ key, labelKey, options, value }) => {
              const label = variationFieldLabel(labelKey, variationFields);
              return (
                <Field key={key}>
                  <Label>{label}</Label>
                  <Select
                    value={value || undefined}
                    onValueChange={v => setField(key, v === KEEP ? '' : v)}
                  >
                    <SelectTrigger aria-label={label} className='h-9 w-full'>
                      <SelectValue placeholder={texts.keepPlaceholder} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={KEEP}>
                        {texts.keepPlaceholder}
                      </SelectItem>
                      {options.map(option => (
                        <SelectItem key={option} value={option}>
                          {titleCase(option)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              );
            })}
            <Field>
              <Label>{texts.countLabel}</Label>
              <Select value={count} onValueChange={setCount}>
                <SelectTrigger
                  aria-label={texts.countLabel}
                  className='h-9 w-full'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {counts.map(option => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </Box>

          <Field>
            <Label htmlFor='var-note'>{texts.imageNoteLabel}</Label>
            <Input
              id='var-note'
              value={imageNote}
              maxLength={400}
              placeholder={texts.imageNotePlaceholder}
              onChange={e => {
                setNoteEdited(true);
                setImageNote(e.target.value);
              }}
            />
            <Text as='span' size='xs' className='text-muted-foreground'>
              {texts.imageNoteHelp}
            </Text>
          </Field>
          <Field>
            <Label htmlFor='var-prompt'>{texts.additionalPromptLabel}</Label>
            <TextArea
              id='var-prompt'
              value={additionalPrompt}
              onChange={setAdditionalPrompt}
              placeholder={texts.additionalPromptPlaceholder}
            />
          </Field>

          {errorText ? (
            <Text as='p' size='sm' role='alert' className='text-destructive'>
              {errorText}
            </Text>
          ) : null}

          <Box>
            <Button
              variant='primary'
              disabled={busy}
              onClick={() => generate(imageNote)}
            >
              {generateLabel}
            </Button>
          </Box>

          <ResultGrid
            title={texts.resultsTitle}
            images={images}
            renderResultImage={renderResultImage}
            nativeColumns={1}
          />
        </Box>
      </CardContent>
    </Card>
  );
}
