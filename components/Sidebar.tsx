import React, { useState } from 'react';
import { ChevronDown, ChevronRight, X } from 'lucide-react';
import { Dataset, FilterCategory, FacetOption, FilterState } from '../types';
import { getFacets } from '../data/mockData';

interface SidebarProps {
  datasets: Dataset[];
  selectedFilters: FilterState;
  onFilterChange: (category: FilterCategory, value: string) => void;
  onClearAll: () => void;
}

const FilterSection: React.FC<{
  title: string;
  category: FilterCategory;
  options: FacetOption[];
  selectedValues: string[];
  onChange: (value: string) => void;
}> = ({ title, category, options, selectedValues, onChange }) => {
  const [isOpen, setIsOpen] = useState(true);

  if (options.length === 0) return null;

  return (
    <div className="border-b border-gray-200 py-4">
      <button 
        className="flex items-center justify-between w-full text-left mb-2 group"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="font-semibold text-gray-900 text-sm uppercase tracking-wide">{title}</span>
        {isOpen ? <ChevronDown size={16} className="text-gray-500" /> : <ChevronRight size={16} className="text-gray-500" />}
      </button>
      
      {isOpen && (
        <div className="space-y-1 mt-2 max-h-60 overflow-y-auto custom-scrollbar pr-2">
          {options.map((option) => (
            <label key={option.value} className="flex items-center justify-between py-1 cursor-pointer hover:bg-gray-50 px-1 rounded">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedValues.includes(option.value)}
                  onChange={() => onChange(option.value)}
                  className="rounded border-gray-300 text-blue-700 focus:ring-blue-700 h-4 w-4"
                />
                <span className="ml-2 text-sm text-gray-700 truncate max-w-[140px]" title={option.label}>
                  {option.label}
                </span>
              </div>
              <span className="text-xs text-gray-400 font-mono">{option.count}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({ datasets, selectedFilters, onFilterChange, onClearAll }) => {
  const categories = [
    { title: 'Organism', id: FilterCategory.ORGANISM },
    { title: 'Tissue', id: FilterCategory.TISSUE },
    { title: 'Disease', id: FilterCategory.DISEASE },
    { title: 'Assay', id: FilterCategory.ASSAY },
    { title: 'Sex', id: FilterCategory.SEX },
    { title: 'Ethnicity', id: FilterCategory.ETHNICITY },
  ];

  const totalActiveFilters = Object.values(selectedFilters).flat().length;

  return (
    <div className="w-64 flex-shrink-0 bg-white border-r border-gray-200 h-[calc(100vh-64px)] overflow-y-auto p-4 custom-scrollbar sticky top-16">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-900">Filters</h2>
        {totalActiveFilters > 0 && (
          <button 
            onClick={onClearAll}
            className="text-xs text-blue-700 hover:text-blue-900 font-medium flex items-center"
          >
            Clear all <X size={12} className="ml-1" />
          </button>
        )}
      </div>

      {categories.map((cat) => (
        <FilterSection
          key={cat.id}
          title={cat.title}
          category={cat.id}
          options={getFacets(datasets, cat.id)} // In a real app, facets might count filtered or unfiltered based on logic
          selectedValues={selectedFilters[cat.id]}
          onChange={(val) => onFilterChange(cat.id, val)}
        />
      ))}
    </div>
  );
};
