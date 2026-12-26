import { useEffect, useState } from 'react';

import { createShareImage } from '@/components/features/yearWrap/share/createShareImage';
import type { ShareCard } from '@/components/features/yearWrap/share/drawShareCard';

interface ShareImage {
  file: File;
  url: string;
}

const FILE_NAME = 'lyra-wrap.png';

/** `card` must keep its identity between renders, otherwise the picture is drawn again each time. */
export const useShareImage = (card: Omit<ShareCard, 'logo'>) => {
  const [image, setImage] = useState<ShareImage | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    createShareImage(card).then(
      blob => {
        if (isCurrent) {
          setHasFailed(false);
          setImage({
            file: new File([blob], FILE_NAME, { type: blob.type }),
            url: URL.createObjectURL(blob),
          });
        }
      },
      () => {
        if (isCurrent) {
          setHasFailed(true);
        }
      }
    );

    return () => {
      isCurrent = false;
    };
  }, [card]);

  useEffect(() => {
    if (!image) {
      return;
    }

    return () => URL.revokeObjectURL(image.url);
  }, [image]);

  return { image, hasFailed };
};
