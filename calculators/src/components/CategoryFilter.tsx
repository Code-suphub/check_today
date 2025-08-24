import React from 'react';

interface CategoryFilterProps {
  categories: Array<{ id: string; name: string; icon: string }>;
  activeCategory: string;
  onCategoryChange: (categoryId: string) => void;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  activeCategory,
  onCategoryChange
}) => {
  return (
    <div className="sticky top-0 bg-white z-30 border-b border-gray-100 pb-4 mb-6">
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => onCategoryChange('all')}
          className={`flex-shrink-0 px-4 py-2 rounded-full font-medium transition-colors ${
            activeCategory === 'all'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          全部
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-colors ${
              activeCategory === category.id
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <span>{category.icon}</span>
            <span>{category.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoryFilter;