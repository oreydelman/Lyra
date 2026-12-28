import { FormControlLabel, Radio, RadioGroup } from '@mui/material';

export interface Choice {
  value: string;
  label: string;
}

interface ChoiceListProps {
  choices: Choice[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
}

const ChoiceList = ({ choices, value, onChange, ariaLabel }: ChoiceListProps) => (
  <RadioGroup
    aria-label={ariaLabel}
    value={value}
    onChange={(_, nextValue) => onChange(nextValue)}
  >
    {choices.map(choice => (
      <FormControlLabel
        key={choice.value}
        value={choice.value}
        label={choice.label}
        control={<Radio />}
      />
    ))}
  </RadioGroup>
);

export default ChoiceList;
