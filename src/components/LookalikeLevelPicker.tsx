import { LOOKALIKE_LEVELS, lookalikeLevelSchema, type LookalikeLevel } from '@sudobility/characterbuilder_types';
import { Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text } from '../ui';

export interface LookalikeLevelPickerProps {
  value: LookalikeLevel;
  onChange: (value: LookalikeLevel) => void;
  label: string;
  labels: Record<LookalikeLevel, string>;
  descriptions: Record<LookalikeLevel, string>;
}

export function LookalikeLevelPicker({
  value, onChange, label, labels, descriptions,
}: LookalikeLevelPickerProps) {
  const selectLevel = (value: string) => {
    const parsed = lookalikeLevelSchema.safeParse(value);
    if (parsed.success) onChange(parsed.data);
  };
  return (
    <div className="flex flex-col gap-1">
      <Label>{label}</Label>
      <Select value={value} onValueChange={selectLevel}>
        <SelectTrigger aria-label={label} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {LOOKALIKE_LEVELS.map((level) => (
            <SelectItem key={level} value={level}>{labels[level]}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Text size="xs" className="text-theme-text-secondary">{descriptions[value]}</Text>
    </div>
  );
}
