import type { ReactNode } from 'react';
import type { GeneratedImage } from '@sudobility/characterbuilder_types';
import {
  type UseFullBodySheetResult,
  generationErrorLabel,
  generationStatusLabel,
} from '@sudobility/characterbuilder_lib';
import { UI_PLATFORM } from '@sudobility/ui';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Heading,
  Image,
  Label,
  Pressable,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  TextArea,
} from '@sudobility/ui/components';
import { generationText } from '../format';
import { Icon, useTexts } from '../host';
import { fill } from '../texts';
import { Field, ResultGrid } from './parts';

const WEB = UI_PLATFORM === 'web';

export interface FullBodyPanelProps {
  /** Logic and state from `useFullBodySheet` (called by the host). */
  sheet: UseFullBodySheetResult;
  /** A result tile for an image (the host wires data and navigation). */
  renderResultImage: (image: GeneratedImage) => ReactNode;
  /**
   * "Add photo" was pressed: open the platform's image picker and feed what
   * was picked to `sheet.addClothing`. The button shows only with this, and
   * while fewer than `sheet.maxClothing` photos are attached.
   */
  onAddClothing?: () => void;
}

/**
 * The full-body character sheet panel: instructions, optional clothing
 * photos, a count, the generate button and the results. Reference handling,
 * the prompt and the generate call are `useFullBodySheet`'s.
 */
export function FullBodyPanel({
  sheet,
  renderResultImage,
  onAddClothing,
}: FullBodyPanelProps) {
  const texts = useTexts().fullBody;
  const {
    fromSheet,
    instructions,
    setInstructions,
    count,
    setCount,
    counts,
    clothing,
    maxClothing,
    removeClothing,
    busy,
    status,
    count_n,
    images,
    error,
    generate,
  } = sheet;

  const generateLabel = generationText(
    generationStatusLabel(status, 'fullBody', count_n),
    texts
  );
  const errorText = generationText(
    generationErrorLabel(error, 'fullBody'),
    texts
  );

  return (
    <Card>
      <CardHeader>
        <Heading level={2} size='lg'>
          {fromSheet ? texts.headingReclothe : texts.headingNew}
        </Heading>
        <Text as='p' size='sm' className='text-muted-foreground'>
          {fromSheet ? texts.blurbReclothe : texts.blurbNew}
        </Text>
      </CardHeader>
      <CardContent>
        <Box className='flex flex-col gap-4'>
          <Field>
            <Label htmlFor='fullbody-instructions'>
              {texts.instructionsLabel}
            </Label>
            <TextArea
              id='fullbody-instructions'
              value={instructions}
              onChange={setInstructions}
              rows={3}
              placeholder={texts.instructionsPlaceholder}
            />
          </Field>

          <Field className='flex flex-col gap-2'>
            <Label>{texts.clothingLabel}</Label>
            <Text as='p' size='xs' className='text-muted-foreground'>
              {fill(texts.clothingHelp, { max: maxClothing })}
            </Text>
            <Box className='flex flex-row flex-wrap items-center gap-2'>
              {clothing.map((url, i) => (
                <Box
                  key={i}
                  className='relative h-16 w-16 overflow-hidden rounded-md border border-border'
                >
                  <Image
                    src={url}
                    alt={fill(texts.clothingAlt, { index: i + 1 })}
                    objectFit='cover'
                    showLoader={false}
                    className='h-full w-full'
                  />
                  <Pressable
                    label={texts.removePhoto}
                    onClick={() => removeClothing(i)}
                    testID={`fullbody-remove-${i}`}
                    className='absolute right-0 top-0 flex h-5 w-5 items-center justify-center bg-black/60'
                  >
                    <Icon name='close' className='text-xs text-white' />
                  </Pressable>
                </Box>
              ))}
              {onAddClothing && clothing.length < maxClothing ? (
                <Pressable
                  onClick={() => onAddClothing()}
                  testID='fullbody-add-photo'
                  className={
                    WEB
                      ? 'inline-flex cursor-pointer items-center rounded-md bg-secondary px-3 py-2 hover:bg-secondary/80'
                      : 'rounded-md bg-muted px-3 py-2'
                  }
                >
                  <Text
                    as='span'
                    size='sm'
                    weight='medium'
                    className={
                      WEB ? 'text-secondary-foreground' : 'text-foreground'
                    }
                  >
                    {texts.addPhoto}
                  </Text>
                </Pressable>
              ) : null}
            </Box>
          </Field>

          <Field>
            <Label>{texts.countLabel}</Label>
            <Select value={count} onValueChange={setCount}>
              <SelectTrigger aria-label={texts.countLabel} className='h-9 w-40'>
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

          {errorText ? (
            <Text as='p' size='sm' role='alert' className='text-destructive'>
              {errorText}
            </Text>
          ) : null}

          <Box>
            <Button
              variant='primary'
              disabled={busy}
              onClick={() => generate()}
            >
              {generateLabel}
            </Button>
          </Box>

          <ResultGrid
            title={texts.resultsTitle}
            images={images}
            renderResultImage={renderResultImage}
          />
        </Box>
      </CardContent>
    </Card>
  );
}
