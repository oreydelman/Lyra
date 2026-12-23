import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Accordion, AccordionDetails, AccordionSummary, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import ArticleBlocks from '@/pages/Blog/shared/ArticleBlocks';
import { getArticleDetailsStyle } from '@/pages/Blog/shared/styles';
import { ArticleDetailsContent } from '@/pages/Blog/shared/types';

interface ArticleDetailsProps {
  details: ArticleDetailsContent;
}

// The folded text stays mounted, so search engines still read it.
const ArticleDetails = ({ details }: ArticleDetailsProps) => (
  <Accordion disableGutters elevation={0} sx={getArticleDetailsStyle()}>
    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
      <Typography component="span" sx={{ fontWeight: 600 }}>
        {details.title}
      </Typography>
    </AccordionSummary>
    <AccordionDetails>
      <Column spacing={1.5}>
        <ArticleBlocks content={details} />
      </Column>
    </AccordionDetails>
  </Accordion>
);

export default ArticleDetails;
