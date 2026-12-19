import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import lyraIcon from '@/assets/lyraIconNoBg.webp';

const LyraCardMark = () => (
  <Row alignItems="center" spacing={1} dir="ltr">
    <img src={lyraIcon} alt="" width={34} height={34} />
    <Typography component="span" sx={{ fontSize: '1rem', fontWeight: 700, letterSpacing: 5 }}>
      LYRA
    </Typography>
  </Row>
);

export default LyraCardMark;
