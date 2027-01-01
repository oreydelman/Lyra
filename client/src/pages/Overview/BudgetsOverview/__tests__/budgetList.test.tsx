import { Collapse } from '@mui/material';
import { act, render, screen, waitForElementToBeRemoved } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { showRowInList } from '@/pages/Overview/BudgetsOverview/showRowInList';
import { useClosedHeight } from '@/pages/Overview/BudgetsOverview/useClosedHeight';

const boxOf = (top: number, height: number) =>
  ({ top, height, bottom: top + height }) as DOMRect;

const elementAt = (top: number, height: number) => {
  const element = document.createElement('div');
  element.getBoundingClientRect = () => boxOf(top, height);

  return element;
};

describe('showing a row that just opened', () => {
  const scrollOf = (row: HTMLElement, list: HTMLElement) => {
    const scrollBy = vi.fn();
    list.scrollBy = scrollBy;
    showRowInList(row, list);

    return scrollBy.mock.calls[0]?.[0].top as number | undefined;
  };

  it('leaves a row that is already in view where it is', () => {
    expect(scrollOf(elementAt(150, 100), elementAt(100, 300))).toBeUndefined();
  });

  it('scrolls just enough to show its end', () => {
    expect(scrollOf(elementAt(250, 200), elementAt(100, 300))).toBe(50);
  });

  it('shows a row taller than the list from its start', () => {
    expect(scrollOf(elementAt(180, 900), elementAt(100, 300))).toBe(80);
  });
});

describe('the height of the closed list', () => {
  let contentHeight = 0;
  let reportNewSize: () => void;

  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          reportNewSize = () => act(callback);
        }

        observe() {}

        disconnect() {}
      }
    );
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() =>
      boxOf(0, contentHeight)
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const MeasuredList = ({ isOpen }: { isOpen: boolean }) => {
    const { contentRef, closedHeight } = useClosedHeight();

    return (
      <>
        <output>{closedHeight}</output>
        <div ref={contentRef}>
          <Collapse in={isOpen} unmountOnExit>
            <p>שכירות</p>
          </Collapse>
        </div>
      </>
    );
  };

  const resizeTo = (height: number) => {
    contentHeight = height;
    reportNewSize();
  };

  it('is kept while a row is open, and follows the list again once it closes', async () => {
    const { rerender } = render(<MeasuredList isOpen={false} />);
    resizeTo(300.4);
    expect(screen.getByRole('status')).toHaveTextContent('301');

    rerender(<MeasuredList isOpen />);
    resizeTo(900);
    expect(screen.getByRole('status')).toHaveTextContent('301');

    rerender(<MeasuredList isOpen={false} />);
    await waitForElementToBeRemoved(screen.getByText('שכירות'));
    resizeTo(320);
    expect(screen.getByRole('status')).toHaveTextContent('320');
  });
});
