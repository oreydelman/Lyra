import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Box, Collapse, IconButton, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { ReactNode, useState } from 'react';

import { getSectionCardStyle, getSectionTitleStyle } from './styles';

interface AdminCollapsibleSectionProps {
  title: string;
  isOpenAtFirst: boolean;
  children: ReactNode;
}

const AdminCollapsibleSection = ({
  title,
  isOpenAtFirst,
  children,
}: AdminCollapsibleSectionProps) => {
  const [isOpen, setIsOpen] = useState(isOpenAtFirst);

  return (
    <Box sx={getSectionCardStyle()}>
      <Row
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2, py: 1.5, cursor: 'pointer' }}
        onClick={() => setIsOpen(previous => !previous)}
      >
        <Typography variant="caption" sx={getSectionTitleStyle()}>
          {title.toUpperCase()}
        </Typography>
        <IconButton
          size="small"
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

export default AdminCollapsibleSection;
