import { CategoryIcon } from '../utils/icons';

interface CategoryBadgeProps {
  name: string;
  color: string;
  icon: string;
}

export function CategoryBadge({ name, color, icon }: CategoryBadgeProps) {
  return (
    <span className="category-badge" style={{ color, backgroundColor: `${color}1A` }}>
      <CategoryIcon name={icon} size={14} />
      {name}
    </span>
  );
}
