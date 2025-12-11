import React, { useState, useMemo } from 'react';
import { Sidebar } from '../components/Sidebar';
import { DatasetCard } from '../components/DatasetCard';
import { MOCK_DATASETS } from '../data/mockData';
import { FilterState, FilterCategory } from '../types';
import { Search } from 'lucide-react';

const INITIAL_FILTERS: FilterState = {
  [FilterCategory.ORGANISM]: [],
  [FilterCategory.TISSUE]: [],
  [FilterCategory.DISEASE]: [],
  [FilterCategory.ASSAY]: [],
  [FilterCategory.SEX]: [],
  [FilterCategory.ETHNICITY]: [],
};

export const DatasetsPage: React.FC = () => {
  const [selectedFilters, setSelectedFilters] = useState<FilterState>(INITIAL_FILTERS);

  const handleFilterChange = (category: FilterCategory, value: string) => {
    setSelectedFilters(prev => {
      const current = prev[category];
      const isSelected = current.includes(value);
      if (isSelected) {
        return { ...prev, [category]: current.filter(item => item !== value) };
      } else {
        return { ...prev, [category]: [...current, value] };
      }
    });
  };

  const handleClearAll = () => {
    setSelectedFilters(INITIAL_FILTERS);
  };

  const filteredDatasets = useMemo(() => {
    return MOCK_DATASETS.filter(dataset => {
      // Check every category in FilterState
      return (Object.keys(selectedFilters) as FilterCategory[]).every(category => {
        const activeFilters = selectedFilters[category];
        if (activeFilters.length === 0) return true; // No filters active for this category
        return activeFilters.includes(dataset[category]);
      });
    });
  }, [selectedFilters]);

  return (
    <div className="flex pt-16 min-h-screen bg-gray-50">
      <Sidebar 
        datasets={MOCK_DATASETS} // Pass full datasets to calculate counts
        selectedFilters={selectedFilters}
        onFilterChange={handleFilterChange}
        onClearAll={handleClearAll}
      />
      
      <main className="flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Datasets</h1>
            <p className="text-gray-600 mb-6 max-w-3xl">
              Browse and download standardized single-cell datasets. Use the sidebar to filter by metadata.
            </p>

            <div className="flex items-center justify-between">
              <span className="text-gray-500 text-sm font-medium">
                Showing {filteredDatasets.length} datasets
              </span>
              <div className="flex gap-2">
                 <select className="border border-gray-300 rounded-md text-sm py-1.5 px-3 bg-white focus:ring-blue-500 focus:border-blue-500">
                   <option>Sort by: Recently Published</option>
                   <option>Sort by: Cell Count (High to Low)</option>
                   <option>Sort by: Title (A-Z)</option>
                 </select>
              </div>
            </div>
          </div>

          {filteredDatasets.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-lg border border-dashed border-gray-300">
              <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                 <Search className="text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">No datasets found</h3>
              <p className="text-gray-500 mt-1">Try adjusting your filters.</p>
              <button onClick={handleClearAll} className="mt-4 text-blue-700 font-medium hover:underline">
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredDatasets.map(dataset => (
                <DatasetCard key={dataset.id} dataset={dataset} />
              ))}
            </div>
          )}
          
        </div>
      </main>
    </div>
  );
};