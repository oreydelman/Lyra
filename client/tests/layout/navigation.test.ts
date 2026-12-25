import { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';

import { buildNavigation } from '@/components/shared/layout/navigation';
import { ROUTES } from '@/constants/Routes';

const t = ((key: string) => key) as unknown as TFunction<'sidebar'>;

describe('the phone menu', () => {
  it('names the import, which the top bar shows only as an icon', () => {
    const { drawer } = buildNavigation({ t, isAdminUser: false, reviewCount: 0 });
    const items = drawer.flatMap(section => section.items);

    expect(items).toContainEqual(
      expect.objectContaining({ title: 'importFile', route: ROUTES.IMPORT_URL })
    );
  });
});
