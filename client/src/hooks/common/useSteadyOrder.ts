import { useState } from 'react';

// Keeps the order the list opened with, so a row does not jump away while it is being edited.
export const useSteadyOrder = <TItem extends { id: string }>(items: TItem[]): TItem[] => {
  const [firstIds] = useState(() => items.map(({ id }) => id));
  const positionOf = ({ id }: TItem) =>
    firstIds.includes(id) ? firstIds.indexOf(id) : firstIds.length;

  return [...items].sort((a, b) => positionOf(a) - positionOf(b));
};
