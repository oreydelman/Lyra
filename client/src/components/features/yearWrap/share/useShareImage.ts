import { useEffect, useState } from 'react';

import { createShareImage } from '@/components/features/yearWrap/share/createShareImage';
import type { SharePicture } from '@/components/features/yearWrap/share/toSharePicture';

interface ShareImage {
  file: File;
  url: string;
}

const FILE_NAME = 'lyra-wrap.png';

/** `picture` must keep its identity between renders, otherwise the picture is drawn again each time. */
export const useShareImage = (picture: SharePicture) => {
  const [image, setImage] = useState<ShareImage | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    createShareImage(picture).then(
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
  }, [picture]);

  useEffect(() => {
    if (!image) {
      return;
    }

    return () => URL.revokeObjectURL(image.url);
  }, [image]);

  return { image, hasFailed };
};
