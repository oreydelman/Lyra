import { ROUTES } from '@/constants/Routes';

export interface ArticleTableContent {
  columns: string[];
  rows: string[][];
  highlightRows?: number[];
  note?: string;
}

export interface ArticleBlocksContent {
  paragraphs?: string[];
  bullets?: string[];
  numbered?: string[];
  table?: ArticleTableContent;
  after?: string[];
}

export interface ArticleDetailsContent extends ArticleBlocksContent {
  title: string;
}

export interface ArticleSectionContent extends ArticleBlocksContent {
  id: string;
  title: string;
  level?: 2 | 3;
  variant?: 'callout';
  details?: ArticleDetailsContent[];
  linkRoute?: keyof typeof ROUTES;
  linkLabel?: string;
}

export interface ArticleFaqItem {
  q: string;
  a: string;
}

export interface ArticleContent {
  title: string;
  intro: string[];
  keyFacts?: string[];
  sections: ArticleSectionContent[];
  cta: string;
  faq: { heading: string; items: ArticleFaqItem[] };
}
