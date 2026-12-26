import { useEffect, useRef, useState } from 'react';

const carriesFiles = (event: DragEvent) =>
  Boolean(event.dataTransfer?.types.includes('Files'));

export const usePageFileDrop = (onFile: (file: File) => void) => {
  const [isDragging, setIsDragging] = useState(false);
  const onFileRef = useRef(onFile);

  useEffect(() => {
    onFileRef.current = onFile;
  });

  useEffect(() => {
    // dragleave also fires when moving between elements, so the drag has left the page
    // only when no entered element remains.
    const entered = new Set<Node>();

    const enter = (event: DragEvent) => {
      if (!carriesFiles(event)) {
        return;
      }

      event.preventDefault();
      entered.add(event.target as Node);
      setIsDragging(true);
    };

    const over = (event: DragEvent) => {
      if (carriesFiles(event)) {
        event.preventDefault();
      }
    };

    const leave = (event: DragEvent) => {
      entered.delete(event.target as Node);
      entered.forEach(node => {
        if (!node.isConnected) {
          entered.delete(node);
        }
      });

      if (entered.size === 0) {
        setIsDragging(false);
      }
    };

    const drop = (event: DragEvent) => {
      if (!carriesFiles(event)) {
        return;
      }

      event.preventDefault();
      entered.clear();
      setIsDragging(false);
      const file = event.dataTransfer?.files[0];

      if (file) {
        onFileRef.current(file);
      }
    };

    window.addEventListener('dragenter', enter);
    window.addEventListener('dragover', over);
    window.addEventListener('dragleave', leave);
    window.addEventListener('drop', drop);

    return () => {
      window.removeEventListener('dragenter', enter);
      window.removeEventListener('dragover', over);
      window.removeEventListener('dragleave', leave);
      window.removeEventListener('drop', drop);
    };
  }, []);

  return isDragging;
};
