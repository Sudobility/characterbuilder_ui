import {
  LOOKALIKE_LEVELS,
  lookalikeLevelSchema,
  type LookalikeLevel,
} from '@sudobility/characterbuilder_types';
import {
  Box,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
} from '@sudobility/ui/components';
import { useTexts } from '../host';

export interface LookalikeLevelPickerProps {
  value: LookalikeLevel;
  onChange: (value: LookalikeLevel) => void;
}

/** How closely a portrait resembles its reference photo, with a line on what the level means. */
export function LookalikeLevelPicker({
  value,
  onChange,
}: LookalikeLevelPickerProps) {
  const texts = useTexts().lookalike;
  const descriptions: Record<LookalikeLevel, string> = {
    low: texts.lowDescription,
    medium: texts.mediumDescription,
    high: texts.highDescription,
  };
  const selectLevel = (next: string) => {
    const parsed = lookalikeLevelSchema.safeParse(next);
    if (parsed.success) onChange(parsed.data);
  };
  return (
    <Box className='flex flex-col gap-1'>
      <Label>{texts.label}</Label>
      <Select value={value} onValueChange={selectLevel}>
        <SelectTrigger aria-label={texts.label} className='w-full'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {LOOKALIKE_LEVELS.map(level => (
            <SelectItem key={level} value={level}>
              {texts[level]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Text as='p' size='xs' className='text-muted-foreground'>
        {descriptions[value]}
      </Text>
    </Box>
  );
}
