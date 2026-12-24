import CheckIcon from '@mui/icons-material/Check';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import { alpha } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';


interface ResultMarkProps {
  tone: 'success' | 'warning';
}

const ResultMark = ({ tone }: ResultMarkProps) => {
  const Icon = tone === 'success' ? CheckIcon : PriorityHighIcon;

  return (
    <Column
      alignItems="center"
      justifyContent="center"
      sx={theme => ({
        width: 88,
        height: 88,
        borderRadius: '50%',
        border: '2px solid',
        borderColor: `${tone}.main`,
        bgcolor: alpha(theme.palette[tone].main, 0.15),
      })}
    >
      <Icon color={tone} fontSize="large" />
    </Column>
  );
};

export default ResultMark;
