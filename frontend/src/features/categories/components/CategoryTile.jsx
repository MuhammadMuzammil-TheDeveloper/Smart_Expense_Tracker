import { categoryIcons } from '../categoryIcons.js';
import CategoryIcon from './CategoryIcon.jsx';

// The icon of a category on a tile in its own colour.
const CategoryTile = ({ icon }) => {
  const { hue } = categoryIcons[icon] ?? categoryIcons.tag;
  return (
    <span
      style={{ '--hue': hue }}
      className="category-tile grid size-11 shrink-0 place-items-center rounded-xl"
    >
      <CategoryIcon name={icon} className="size-5.5" />
    </span>
  );
};

export default CategoryTile;
