import VolumeOffOutlinedIcon from '@mui/icons-material/VolumeOffOutlined';
import VolumeUpOutlinedIcon from '@mui/icons-material/VolumeUpOutlined';
import { IconButton } from '@mui/material';
import { useTranslation } from 'react-i18next';

interface SoundButtonProps {
  isOn: boolean;
  toggle: () => void;
}

const SoundButton = ({ isOn, toggle }: SoundButtonProps) => {
  const { t } = useTranslation('yearWrap');

  return (
    <IconButton
      onClick={event => {
        event.stopPropagation();
        toggle();
      }}
      aria-label={isOn ? t('player.mute') : t('player.unmute')}
      sx={{ width: 44, height: 44, color: 'inherit' }}
    >
      {isOn ? <VolumeUpOutlinedIcon /> : <VolumeOffOutlinedIcon />}
    </IconButton>
  );
};

export default SoundButton;
