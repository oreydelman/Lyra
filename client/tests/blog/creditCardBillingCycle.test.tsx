import '@/i18n';

import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import i18n from 'i18next';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import article from '@/locales/he/blogCreditCardBillingCycle.json';
import CreditCardBillingCycle from '@/pages/Blog/CreditCardBillingCycle';

vi.mock('@/providers/AuthProvider', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/pages/Home/LandingNavbar', () => ({ default: () => null }));
vi.mock('@/components/shared/layout/Footer', () => ({ default: () => null }));
vi.mock('@/pages/Home/HeroSection/HeroContent/CtaButton', () => ({ default: () => null }));

const CANONICAL = 'https://lyra-il.com/blog/credit-card-billing-cycle';

const readSchema = (id: string) =>
  JSON.parse(document.getElementById(`blogCreditCardBillingCycle-${id}-jsonld`)?.textContent ?? '{}');

describe('credit card billing cycle article', () => {
  beforeAll(async () => {
    window.matchMedia ??= (() => ({
      matches: false,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    await i18n.changeLanguage('he');
  });

  beforeEach(() => {
    render(
      <MemoryRouter>
        <CreditCardBillingCycle />
      </MemoryRouter>
    );
  });

  afterEach(cleanup);

  it('keeps the URL, canonical and structured data', () => {
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(CANONICAL);
    expect(document.title).toBe(article.seo.title);

    const schema = readSchema('article');
    expect(schema.mainEntityOfPage['@id']).toBe(CANONICAL);
    expect(schema.datePublished).toBe('2026-11-24');
    expect(schema.dateModified).toBe('2026-12-24');
    expect(readSchema('faq').mainEntity).toHaveLength(article.faq.items.length);
    expect(readSchema('breadcrumb').itemListElement[2].item).toBe(CANONICAL);
  });

  it('shows one h1 and every section', () => {
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    article.sections.forEach(section => {
      expect(screen.getByRole('heading', { name: section.title })).toBeTruthy();
    });
  });

  it('keeps folded text in the page for search engines', () => {
    const pageText = document.body.textContent ?? '';

    article.sections
      .flatMap(section => section.details ?? [])
      .forEach(details => {
        expect(pageText).toContain(details.title);
        (details.bullets ?? []).forEach(bullet => expect(pageText).toContain(bullet));
      });
  });

  it('describes each timeline in words', () => {
    expect(
      screen.getByRole('img', { name: 'למשל, במעבר מ 2 ל 15, תאריך ישן 2, תאריך חדש 15' })
    ).toBeTruthy();
  });

  it('warns about a charge before the salary and updates when the date changes', () => {
    expect(screen.getByText('האשראי יורד 8 ימים לפני המשכורת')).toBeTruthy();
    expect(screen.getByText('למשכורת ב 10 מתאים חיוב ב 15 לחודש')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '15' }));

    expect(screen.getByText('האשראי יורד 5 ימים אחרי המשכורת')).toBeTruthy();
    expect(screen.getByText('התאריך הזה כבר מתאים למשכורת שלכם')).toBeTruthy();
  });

  it('picks the salary day from a month view with no weekday names', () => {
    fireEvent.click(screen.getByLabelText('יום המשכורת'));

    const menu = screen.getByRole('dialog', { name: 'יום המשכורת' });
    expect(menu.textContent).toBe(Array.from({ length: 31 }, (_, index) => index + 1).join(''));

    fireEvent.click(within(menu).getByRole('button', { name: '28' }));

    expect(screen.getByText('האשראי יורד לפחות יומיים אחרי המשכורת')).toBeTruthy();
    expect(screen.getByText('התאריך הזה כבר מתאים למשכורת שלכם')).toBeTruthy();
  });

  it('uses no dashes in the copy', () => {
    expect(JSON.stringify(article)).not.toMatch(/[–—]|[א-ת]-\d|\s-\s/);
  });
});
