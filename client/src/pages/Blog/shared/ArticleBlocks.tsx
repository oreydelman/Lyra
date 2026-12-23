import { Typography } from '@mui/material';
import { ReactNode } from 'react';

import ArticleList from '@/pages/Blog/shared/ArticleList';
import ArticleTable from '@/pages/Blog/shared/ArticleTable';
import { ArticleBlocksContent } from '@/pages/Blog/shared/types';

const bodyTextSx = { color: 'text.secondary', lineHeight: 1.8 } as const;

interface ArticleBlocksProps {
  content: ArticleBlocksContent;
  embed?: ReactNode;
}

const ArticleBlocks = ({ content, embed }: ArticleBlocksProps) => (
  <>
    {content.paragraphs?.map(paragraph => (
      <Typography key={paragraph} variant="body1" sx={bodyTextSx}>
        {paragraph}
      </Typography>
    ))}
    {embed}
    {content.bullets && <ArticleList items={content.bullets} markerFor={() => '•'} />}
    {content.numbered && (
      <ArticleList items={content.numbered} markerFor={index => `${index + 1}.`} />
    )}
    {content.table && <ArticleTable table={content.table} />}
    {content.after?.map(paragraph => (
      <Typography key={paragraph} variant="body1" sx={bodyTextSx}>
        {paragraph}
      </Typography>
    ))}
  </>
);

export default ArticleBlocks;
