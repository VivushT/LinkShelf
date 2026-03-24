import React from 'react';
import { FiFilter } from 'react-icons/fi';

const FilterDropdown = ({ categories, selectedCategory, onCategoryChange, isLoading }) => {
  const handleChange = (e) => {
    onCategoryChange(e.target.value);
  };

  return (
    <div className="filter-dropdown">
      <div className="filter-wrapper">
        <FiFilter className="filter-icon" />
        <select
          value={selectedCategory}
          onChange={handleChange}
          className="filter-select"
          disabled={isLoading}
        >
          <option value="all">All Categories</option>
          {categories.map(category => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default FilterDropdown;
