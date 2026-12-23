import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';

const bodyTextSx = { color: 'text.secondary', lineHeight: 1.8 } as const;

interface ArticleListProps {
  items: string[];
  markerFor: (index: number) => string;
}

const ArticleList = ({ items, markerFor }: ArticleListProps) => (
  <Column spacing={1} sx={{ pl: { xs: 1, sm: 2 } }}>
    {items.map((item, index) => (
      <Row key={item} spacing={1} alignItems="flex-start">
        <Typography sx={{ ...bodyTextSx, fontWeight: 700, flexShrink: 0 }}>
          {markerFor(index)}
        </Typography>
        <Typography sx={bodyTextSx}>{item}</Typography>
      </Row>
    ))}
  </Column>
);

export default ArticleList;
