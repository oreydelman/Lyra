import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Box, Collapse, IconButton, Typography } from '@mui/material';
import { ReactNode, useState } from 'react';

import Row from '@/components/shared/layout/containers/Row';

import { getSectionCardStyle, getSectionTitleStyle } from './styles';

interface CollapsibleSectionProps {
  title: string;
  isInitiallyOpen?: boolean;
  children: ReactNode;
}

const CollapsibleSection = ({
  title,
  isInitiallyOpen = false,
  children,
}: CollapsibleSectionProps) => {
  const [isOpen, setIsOpen] = useState(isInitiallyOpen);

  return (
    <Box sx={getSectionCardStyle()}>
      <Row
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2, py: 1.5, cursor: 'pointer' }}
        onClick={() => setIsOpen(open => !open)}
      >
        <Typography variant="caption" sx={getSectionTitleStyle()}>
          {title.toUpperCase()}
        </Typography>
        <IconButton
          size="small"
          aria-label={title}
          aria-expanded={isOpen}
          sx={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }}
        >
          <ExpandMoreIcon fontSize="small" />
        </IconButton>
      </Row>
      <Collapse in={isOpen} timeout="auto" unmountOnExit>
        <Box sx={{ px: 2, pb: 2 }}>{children}</Box>
      </Collapse>
    </Box>
  );
};

export default CollapsibleSection;
