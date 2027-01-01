import { categoryIconMap } from '@/constants/categoryIconMap';

interface CategoryGlyphProps {
  icon: string;
  color: string;
}

const CategoryGlyph = ({ icon, color }: CategoryGlyphProps) => {
  const Icon = categoryIconMap[icon] ?? categoryIconMap.Category;

  return <Icon sx={{ color, fontSize: 24 }} />;
};

export default CategoryGlyph;
