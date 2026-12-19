import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';


interface TransactionNoteTextProps {
  note: string;
}

const TransactionNoteText = ({ note }: TransactionNoteTextProps) => (
  <Row alignItems="center" spacing={1} minWidth={0} color="text.secondary">
    <ChatBubbleOutlineIcon fontSize="small" sx={{ opacity: 0.6 }} />
    <Typography variant="body2" noWrap>
      {note}
    </Typography>
  </Row>
);

export default TransactionNoteText;
