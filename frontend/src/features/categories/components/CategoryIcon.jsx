import { categoryIcons } from '../categoryIcons.js';

const CategoryIcon = ({ name, className = 'size-5' }) => {
  const { Icon } = categoryIcons[name] ?? categoryIcons.tag;
  return <Icon aria-hidden="true" className={className} />;
};

export default CategoryIcon;
