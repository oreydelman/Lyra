import { Column } from '@oreydelman/myui/layout';
import { MouseEvent, ReactNode, useEffect, useRef } from 'react';

import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';

import { getFadeStyle, getUploadBoxStyle, UploadTone } from './styles';
import { useContentHeight } from './useContentHeight';

interface UploadBoxProps {
  tone: UploadTone;
  contentKey: string;
  onPick: () => void;
  children: ReactNode;
}

// Lyra-only: MyUI's FileDropZone has no reading, done or error state and no page-wide drop.
const UploadBox = ({ tone, contentKey, onPick, children }: UploadBoxProps) => {
  const isSmallScreen = useIsSmallScreen();
  const { contentRef, height } = useContentHeight<HTMLDivElement>();
  const hadFocus = useRef(false);

  // The control that was used disappears with its state, which would drop keyboard users
  // back at the top of the page.
  useEffect(() => {
    if (hadFocus.current && document.activeElement === document.body) {
      contentRef.current?.querySelector('button')?.focus();
    }
  }, [contentKey, contentRef]);

  const pickFromEmptySpace = (event: MouseEvent) => {
    if (tone !== 'done' && !(event.target as Element).closest('button, a')) {
      onPick();
    }
  };

  return (
    <Column
      sx={getUploadBoxStyle(tone, height, isSmallScreen)}
      onClick={pickFromEmptySpace}
      onFocus={() => {
        hadFocus.current = true;
      }}
    >
      <Column ref={contentRef} alignItems="center" width="100%">
        <Column key={contentKey} alignItems="center" spacing={2} width="100%" sx={getFadeStyle()}>
          {children}
        </Column>
      </Column>
    </Column>
  );
};

export default UploadBox;
