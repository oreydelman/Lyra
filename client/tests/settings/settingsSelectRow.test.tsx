import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { getMenuPlacement } from '@/components/features/users/SettingsModal/getMenuPlacement';
import SettingsSelectRow from '@/components/features/users/SettingsModal/SettingsSelectRow';

const options = [
  { value: 'ILS', label: '₪ ILS' },
  { value: 'USD', label: '$ USD' },
];

const renderRow = () => {
  const selectValue = vi.fn();
  const router = createMemoryRouter(
    [
      { path: '/', element: <p>home</p> },
      {
        path: '/settings',
        element: (
          <SettingsSelectRow
            name="currency"
            icon={null}
            label="Currency"
            options={options}
            selectedValue="ILS"
            selectValue={selectValue}
          />
        ),
      },
    ],
    { initialEntries: ['/', '/settings'], initialIndex: 1 }
  );
  render(<RouterProvider router={router} />);

  return { router, selectValue };
};

const menuIsGone = () => waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());

describe('a settings select on a phone', () => {
  afterEach(cleanup);

  it('is named after its row and its value', () => {
    renderRow();

    const select = screen.getByRole('combobox', { name: /Currency/ });
    // jsdom leaves the value out of the computed name, which browsers include.
    expect(select.getAttribute('aria-labelledby')).toContain(select.id);
    expect(select.textContent).toContain('₪ ILS');
  });

  it('opens from a tap on the row, saves the choice and closes', async () => {
    const { router, selectValue } = renderRow();

    fireEvent.click(screen.getByText('Currency'));
    const menu = await screen.findByRole('listbox');
    fireEvent.click(within(menu).getByRole('option', { name: '$ USD' }));

    expect(selectValue).toHaveBeenCalledWith('USD');
    await menuIsGone();
    expect(router.state.location.pathname).toBe('/settings');
  });

  it('closes on back without leaving the page', async () => {
    const { router } = renderRow();
    fireEvent.click(screen.getByText('Currency'));
    await screen.findByRole('listbox');

    await act(() => router.navigate(-1));

    await menuIsGone();
    expect(router.state.location.pathname).toBe('/settings');
  });

  it('opens with the keyboard', async () => {
    renderRow();

    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });

    expect(await screen.findByRole('listbox')).toBeTruthy();
  });
});

describe('where the menu of a settings select opens', () => {
  it('opens below when there is room', () => {
    expect(getMenuPlacement({ top: 200, bottom: 240 }, 700, 2).isAbove).toBe(false);
  });

  it('opens above a row near the bottom of the screen', () => {
    expect(getMenuPlacement({ top: 600, bottom: 640 }, 700, 5)).toEqual({
      isAbove: true,
      maxHeight: 584,
    });
  });

  it('never grows taller than the space beside the select', () => {
    expect(getMenuPlacement({ top: 100, bottom: 140 }, 300, 5).maxHeight).toBe(144);
  });
});
