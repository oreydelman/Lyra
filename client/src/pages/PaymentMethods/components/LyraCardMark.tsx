import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import lyraIcon from '@/assets/lyraIcon.webp';

const LyraCardMark = () => (
  <Row alignItems="center" spacing={0.75} dir="ltr">
    <img src={lyraIcon} alt="" width={22} height={22} />
    <Typography component="span" sx={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: 4 }}>
      LYRA
    </Typography>
  </Row>
);

export default LyraCardMark;
