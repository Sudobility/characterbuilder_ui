import { useId } from 'react';
import {
  HAIRSTYLE_COUNTRIES,
  hairstylePreviewFile,
} from '@sudobility/characterbuilder_lib';
import type { HairStyle, Sex } from '@sudobility/characterbuilder_types';
import { UI_PLATFORM } from '@sudobility/ui';
import {
  Box,
  Button,
  Card,
  CardContent,
  Heading,
  Image,
  Input,
  Label,
  Pressable,
  Radio,
  RadioGroup,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  cn,
} from '@sudobility/ui/components';
import { Icon } from '../host';
import { ALL_COUNTRIES, useHairstyleFilters } from './hairstyleFilters';

const WEB = UI_PLATFORM === 'web';

export interface HairstylePickerProps {
  /** The chosen catalog style. */
  value?: HairStyle;
  onChange: (style: HairStyle | undefined) => void;
  /** Starts on this sex's styles, with a switch to all of them. */
  sex?: Sex;
  /**
   * The reference photo, when its hairstyle can be kept: shown as a choice
   * above the catalog, exclusive with a catalog style.
   */
  photo?: { uri: string; selected: boolean; onSelect(): void };
  /**
   * Where the preview images are served: `<assetBase>hairstyles/<file>`.
   * Ends with `/`. Default `/` (the web app's own origin); a React Native
   * host passes the web app's URL.
   */
  assetBase?: string;
  /** Free-text details of the style. */
  details?: string;
  /** Shows the details field. */
  onDetailsChange?: (value: string | undefined) => void;
}

/** A filter button: filled while its filter is the active one. */
function FilterButton({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <Button
      variant={on ? 'primary' : 'ghost'}
      size={WEB ? 'sm' : 'default'}
      aria-pressed={on}
      onClick={() => onClick()}
    >
      {children}
    </Button>
  );
}

/**
 * The hairstyle catalog: filters (men's / women's / all, search, country,
 * category) over a grid of previews, with the reference photo's own
 * hairstyle as an alternative and an optional details field.
 */
export function HairstylePicker({
  value,
  onChange,
  sex,
  photo,
  assetBase = '/',
  details,
  onDetailsChange,
}: HairstylePickerProps) {
  const detailsId = useId();
  const filters = useHairstyleFilters({ value, sex, photo });
  const { texts, styles, isChosen, showAll } = filters;
  const filterRow = cn('flex flex-row flex-wrap', WEB ? 'gap-2' : 'gap-1');

  const heading = (
    <Box className={WEB ? undefined : 'gap-2.5'}>
      <Heading level={3} size='lg' weight={WEB ? 'semibold' : 'bold'}>
        {texts.title}
      </Heading>
      <Text as='p' size='sm' color='muted'>
        {filters.summary}
      </Text>
    </Box>
  );
  const clear = (
    <Button
      variant='ghost'
      size={WEB ? 'sm' : 'default'}
      disabled={!value && !photo?.selected}
      onClick={() => onChange(undefined)}
    >
      {texts.clearStyle}
    </Button>
  );

  return (
    <Box as='section'>
      <Card
        variant={WEB ? 'bordered' : 'elevated'}
        className={WEB ? 'p-4 sm:p-5' : undefined}
      >
        <CardContent>
          <Box className={cn('flex flex-col', WEB ? 'gap-4' : 'gap-2.5')}>
            {/* The clear button: beside the title on the web, after the catalog on React Native. */}
            {WEB ? (
              <Box className='flex flex-row flex-wrap items-end justify-between gap-3'>
                {heading}
                {clear}
              </Box>
            ) : (
              heading
            )}
            {photo && (
              <Pressable
                onClick={() => photo.onSelect()}
                // A toggle: pressed (React Native: selected) while chosen.
                aria-pressed={photo.selected}
                testID='hairstyle-photo'
                className={cn(
                  'w-full flex-row items-center gap-3 rounded-lg border-2 p-2',
                  photo.selected ? 'border-primary' : 'border-border'
                )}
              >
                <Image
                  src={photo.uri}
                  alt=''
                  width={64}
                  height={80}
                  objectFit='cover'
                  objectPosition='top'
                  showLoader={false}
                  rounded='md'
                />
                <Text
                  as='span'
                  size={WEB ? 'sm' : 'base'}
                  weight={WEB ? 'medium' : 'normal'}
                  className='flex-1'
                >
                  {texts.keepFromPhoto}
                </Text>
              </Pressable>
            )}
            {filters.sexLabel && (
              <Box
                role='group'
                aria-label={texts.collection}
                className={filterRow}
              >
                <FilterButton on={!showAll} onClick={filters.showSexStyles}>
                  {filters.sexLabel}
                </FilterButton>
                <FilterButton on={showAll} onClick={filters.showAllStyles}>
                  {texts.allStyles}
                </FilterButton>
              </Box>
            )}
            <Input
              type='search'
              aria-label={texts.search}
              placeholder={texts.search}
              value={filters.query}
              onChange={event => filters.setQuery(event.target.value)}
            />
            <Box
              className={WEB ? 'flex flex-row items-center gap-3' : undefined}
            >
              <Label>{texts.country}</Label>
              <Select
                value={filters.country ?? ALL_COUNTRIES}
                onValueChange={filters.setCountry}
              >
                <SelectTrigger
                  aria-label={texts.country}
                  className='w-auto min-w-0'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_COUNTRIES}>
                    {texts.allCountries}
                  </SelectItem>
                  {HAIRSTYLE_COUNTRIES.map(name => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Box>
            <Box
              role='group'
              aria-label={texts.categories}
              className={filterRow}
            >
              {filters.groupNames.map(name => (
                <FilterButton
                  key={name}
                  on={name === filters.activeGroup}
                  onClick={() => filters.setGroup(name)}
                >
                  {filters.groupLabel(name)}
                </FilterButton>
              ))}
            </Box>
            {/*
            One radio group: native radios in a fieldset on the web (the
            arrow keys move through the styles), radios with the checked
            state on React Native. CSS grid on the web; React Native has
            none, so two wrapped columns.
          */}
            <RadioGroup
              label={texts.select}
              hideLabel
              value={styles.find(style => isChosen(style.id))?.id ?? ''}
              onChange={id => {
                const style = styles.find(other => other.id === id);
                if (style) onChange(style.id);
              }}
              className={
                WEB
                  ? 'grid grid-cols-2 gap-3 p-0.5 sm:grid-cols-3 lg:grid-cols-4'
                  : 'flex flex-row flex-wrap justify-between gap-2'
              }
            >
              {styles.map(({ id, label }) => {
                const chosen = isChosen(id);
                return (
                  <Radio
                    key={id}
                    value={id}
                    label={label}
                    testID={`hairstyle-${id}`}
                    className={cn(
                      'relative overflow-hidden rounded-lg border-2',
                      WEB ? 'flex flex-col' : 'basis-[48%]',
                      chosen
                        ? 'border-primary'
                        : WEB
                          ? 'border-border hover:border-primary/60'
                          : 'border-transparent'
                    )}
                  >
                    <Image
                      src={`${assetBase}hairstyles/${hairstylePreviewFile(id, sex)}`}
                      alt=''
                      loading='lazy'
                      objectFit='cover'
                      showLoader={false}
                      className='aspect-[4/5] w-full bg-muted'
                    />
                    {/* The chosen style: a badge on the web, a mark before the name on React Native. */}
                    <Text
                      as='span'
                      size='sm'
                      weight={WEB ? 'medium' : 'normal'}
                      className={WEB ? 'px-3 py-2.5' : 'p-2'}
                    >
                      {chosen && !WEB ? `\u2713 ${label}` : label}
                    </Text>
                    {chosen && WEB ? (
                      <Box className='absolute right-2 top-2 flex items-center rounded-full bg-primary px-2 py-0.5'>
                        <Icon
                          name='check'
                          className='h-4 w-4 text-primary-foreground'
                        />
                      </Box>
                    ) : null}
                  </Radio>
                );
              })}
            </RadioGroup>
            {styles.length === 0 && (
              <Text as='p' size='sm'>
                {texts.empty}
              </Text>
            )}
            {!WEB && clear}
            {onDetailsChange && (
              <Box className='flex flex-col gap-1'>
                <Label htmlFor={detailsId}>{texts.details}</Label>
                <Input
                  id={detailsId}
                  aria-label={texts.details}
                  value={details ?? ''}
                  maxLength={500}
                  placeholder={texts.detailsPlaceholder}
                  onChange={event =>
                    onDetailsChange(event.target.value || undefined)
                  }
                />
              </Box>
            )}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
