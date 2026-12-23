import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import ArticleBlocks from '@/pages/Blog/shared/ArticleBlocks';
import ArticleCallout from '@/pages/Blog/shared/ArticleCallout';
import ArticleDetails from '@/pages/Blog/shared/ArticleDetails';
import ArticleLink from '@/pages/Blog/shared/ArticleLink';
import { ArticleSectionContent } from '@/pages/Blog/shared/types';

const bodyTextSx = { color: 'text.secondary', lineHeight: 1.8 } as const;
const headingSx = { fontWeight: 700, color: 'text.primary' } as const;

interface ArticleSectionProps {
  section: ArticleSectionContent;
  embed?: ReactNode;
}

const ArticleSection = ({ section, embed }: ArticleSectionProps) => {
  const { t } = useTranslation('blog');

  if (section.variant === 'callout') {
    return <ArticleCallout title={section.title} paragraphs={section.paragraphs ?? []} />;
  }

  const isSubsection = section.level === 3;

  return (
    <Column component="section" spacing={1.5}>
      <Typography
        component={isSubsection ? 'h3' : 'h2'}
        variant={isSubsection ? 'h6' : 'h5'}
        sx={headingSx}
      >
        {section.title}
      </Typography>
      <ArticleBlocks content={section} embed={embed} />
      {section.details && (
        <Column>
          {section.details.map(details => (
            <ArticleDetails key={details.title} details={details} />
          ))}
        </Column>
      )}
      {section.linkRoute && section.linkLabel && (
        <Typography variant="body1" sx={bodyTextSx}>
          {t('alsoRead')} <ArticleLink route={section.linkRoute} label={section.linkLabel} />
        </Typography>
      )}
    </Column>
  );
};

export default ArticleSection;
