import { categoryIconMap } from '@/constants/categoryIconMap';

interface ToastGlyphProps {
  icon: string;
  color: string;
}

const ToastGlyph = ({ icon, color }: ToastGlyphProps) => {
  const Icon = categoryIconMap[icon] ?? categoryIconMap.Category;

  return <Icon sx={{ fontSize: 20, color }} />;
};

export default ToastGlyph;
