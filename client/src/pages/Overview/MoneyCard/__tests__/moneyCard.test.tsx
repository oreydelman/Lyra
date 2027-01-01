import { screen } from '@testing-library/react';
import dayjs from 'dayjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import MoneyCard from '@/pages/Overview/MoneyCard';
import { renderWithProviders } from '@/test/renderWithProviders';

const filters = vi.hoisted(() => ({ date: undefined as unknown }));

vi.mock('@/pages/Overview/OverviewFiltersProvider', () => ({ useOverviewFilters: () => filters }));
vi.mock('@/pages/Overview/MoneyCalendar', () => ({ default: () => <p>calendar</p> }));
vi.mock('@/pages/Overview/MoneyCalendar/CalendarStillToCome', () => ({ default: () => null }));
vi.mock('@/pages/Overview/MoneyTimeline', () => ({ default: () => <p>timeline</p> }));
vi.mock('@/pages/Overview/MoneyTimeline/MoneyTimelineTitle', () => ({ default: () => null }));

describe('the calendar and timeline card', () => {
  beforeEach(() => {
    filters.date = dayjs();
  });

  it('opens on the calendar', () => {
    renderWithProviders(<MoneyCard />);

    expect(screen.getByText('calendar')).toBeInTheDocument();
    expect(screen.queryByText('timeline')).not.toBeInTheDocument();
  });

  it('remembers the view that was chosen last', async () => {
    const { user, unmount } = renderWithProviders(<MoneyCard />);
    await user.click(screen.getByRole('button', { name: 'ציר זמן' }));
    expect(screen.getByText('timeline')).toBeInTheDocument();
    unmount();

    renderWithProviders(<MoneyCard />);

    expect(screen.getByText('timeline')).toBeInTheDocument();
    expect(screen.queryByText('calendar')).not.toBeInTheDocument();
  });

  it('shows only the calendar for a past month, and keeps the choice for later', async () => {
    const { user, unmount } = renderWithProviders(<MoneyCard />);
    await user.click(screen.getByRole('button', { name: 'ציר זמן' }));
    unmount();
    filters.date = dayjs().subtract(1, 'month');

    const past = renderWithProviders(<MoneyCard />);
    expect(screen.getByText('calendar')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'ציר זמן' })).not.toBeInTheDocument();
    past.unmount();

    filters.date = dayjs().add(1, 'month');
    renderWithProviders(<MoneyCard />);
    expect(screen.getByText('timeline')).toBeInTheDocument();
  });
});
