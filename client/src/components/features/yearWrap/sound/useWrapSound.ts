import { useEffect, useState } from 'react';

import { createWrapSound, WrapSound } from '@/components/features/yearWrap/sound/createWrapSound';

export interface WrapSoundControl {
  sound: WrapSound;
  isOn: boolean;
  toggle: () => void;
}

export const useWrapSound = (isOnAtFirst: boolean): WrapSoundControl => {
  const [sound] = useState(createWrapSound);
  const [isOn, setIsOn] = useState(isOnAtFirst);

  useEffect(() => {
    sound.turn(isOn);
  }, [sound, isOn]);

  useEffect(() => () => sound.dispose(), [sound]);

  return { sound, isOn, toggle: () => setIsOn(current => !current) };
};
