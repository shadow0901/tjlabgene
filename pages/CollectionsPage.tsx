import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MOCK_DATASETS } from '../data/mockData';
import { ChevronDown, ChevronRight, X, Search, ArrowUpDown } from 'lucide-react';
import { Dataset } from '../types';

// --- Types & Interfaces ---

interface Collection {
  id: string;
  name: string;
  datasets: Dataset[];
  organism: string[];
  tissue: string[];
  disease: string[];
  assay: string[];
  datasetCount: number;
  publicationDate: string; // Latest date
}

type CollectionFilterCategory = 'organism' | 'tissue' | 'disease';

interface FilterState {
  organism: string[];
  tissue: string[];
  disease: string[];
}

// --- Helper Components ---

const FilterSection: React.FC<{
  title: string;
  options: { label: string; count: number }[];
  selectedValues: string[];
  onChange: (value: string) => void;
}> = ({ title, options, selectedValues, onChange }) => {
  const [isOpen, setIsOpen] = useState(true);

  if (options.length === 0) return null;

  return (
    <div className="border-b border-gray-200 py-4">
      <button 
        className="flex items-center justify-between w-full text-left mb-2 group"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="font-bold text-gray-900 text-sm tracking-tight">{title}</span>
        {isOpen ? <ChevronDown size={16} className="text-gray-500" /> : <ChevronRight size={16} className="text-gray-500" />}
      </button>
      
      {isOpen && (
        <div className="space-y-1 mt-2 max-h-64 overflow-y-auto custom-scrollbar pr-2">
          {options.map((option) => (
            <label key={option.label} className="flex items-center justify-between py-1.5 cursor-pointer hover:bg-gray-50 px-1 rounded -ml-1">
              <div className="flex items-center min-w-0">
                <input
                  type="checkbox"
                  checked={selectedValues.includes(option.label)}
                  onChange={() => onChange(option.label)}
                  className="rounded border-gray-300 text-blue-700 focus:ring-blue-700 h-4 w-4 flex-shrink-0"
                />
                <span className="ml-2 text-sm text-gray-700 truncate" title={option.label}>
                  {option.label}
                </span>
              </div>
              <span className="text-xs text-gray-400 font-mono ml-2 flex-shrink-0">{option.count}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
};

export const CollectionsPage: React.FC = () => {
  const [filters, setFilters] = useState<FilterState>({
    organism: [],
    tissue: [],
    disease: [],
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'title' | 'count'>('date');

  // 1. Aggregation Logic: Convert Datasets -> Collections
  const collections = useMemo(() => {
    const map = new Map<string, Collection>();

    MOCK_DATASETS.forEach(ds => {
      if (!map.has(ds.collectionName)) {
        map.set(ds.collectionName, {
          id: `col-${ds.collectionName.replace(/\s+/g, '-').toLowerCase()}`,
          name: ds.collectionName,
          datasets: [],
          organism: [],
          tissue: [],
          disease: [],
          assay: [],
          datasetCount: 0,
          publicationDate: ds.publicationDate,
        });
      }
      const col = map.get(ds.collectionName)!;
      col.datasets.push(ds);
      col.datasetCount++;
      // Keep track of latest date
      if (ds.publicationDate > col.publicationDate) {
        col.publicationDate = ds.publicationDate;
      }
    });

    // Post-process sets to arrays
    return Array.from(map.values()).map(col => {
      const organisms = new Set<string>();
      const tissues = new Set<string>();
      const diseases = new Set<string>();
      const assays = new Set<string>();

      col.datasets.forEach(ds => {
        organisms.add(ds.organism);
        tissues.add(ds.tissue);
        diseases.add(ds.disease);
        assays.add(ds.assay);
      });

      return {
        ...col,
        organism: Array.from(organisms).sort(),
        tissue: Array.from(tissues).sort(),
        disease: Array.from(diseases).sort(),
        assay: Array.from(assays).sort(),
      };
    });
  }, []);

  // 2. Filtering Logic
  const filteredCollections = useMemo(() => {
    return collections.filter(col => {
      // Search Term
      if (searchTerm && !col.name.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }

      // Category Filters (OR logic within category, AND logic across categories)
      // A collection matches 'Organism: Human' if ANY of its datasets are Human.
      const matchOrganism = filters.organism.length === 0 || col.organism.some(o => filters.organism.includes(o));
      const matchTissue = filters.tissue.length === 0 || col.tissue.some(t => filters.tissue.includes(t));
      const matchDisease = filters.disease.length === 0 || col.disease.some(d => filters.disease.includes(d));

      return matchOrganism && matchTissue && matchDisease;
    });
  }, [collections, filters, searchTerm]);

  // 3. Sorting Logic
  const sortedCollections = useMemo(() => {
    return [...filteredCollections].sort((a, b) => {
      if (sortBy === 'date') return b.publicationDate.localeCompare(a.publicationDate);
      if (sortBy === 'title') return a.name.localeCompare(b.name);
      if (sortBy === 'count') return b.datasetCount - a.datasetCount;
      return 0;
    });
  }, [filteredCollections, sortBy]);

  // 4. Facet Calculation (Dynamic based on current filtered set? Or static? 
  // Standard UI pattern: Facets usually reflect the counts of the global set 
  // or the set filtered by OTHER categories. For simplicity, we calculate based on the current filtered set 
  // BUT we don't want options to disappear when we select them.)
  const getFacets = (category: keyof FilterState) => {
    const counts: Record<string, number> = {};
    
    // We want to count how many collections match this option.
    // To mimic standard facet behavior properly, we usually compute facets based on 
    // the dataset filtered by *other* categories.
    // For this simple implementation, we'll count from the *currently filtered* list 
    // to show availability within current search.
    
    // Better UX: Compute counts from ALL collections to show total availability, 
    // or compute based on partial filters. Let's go with ALL collections for stability 
    // in this specific "Collection" view where availability is key.
    
    collections.forEach(col => {
      col[category].forEach(val => {
         counts[val] = (counts[val] || 0) + 1;
      });
    });

    return Object.entries(counts)
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);
  };

  const handleFilterChange = (category: keyof FilterState, value: string) => {
    setFilters(prev => {
      const current = prev[category];
      return current.includes(value)
        ? { ...prev, [category]: current.filter(item => item !== value) }
        : { ...prev, [category]: [...current, value] };
    });
  };

  const clearFilters = () => {
    setFilters({ organism: [], tissue: [], disease: [] });
    setSearchTerm('');
  };

  const activeFilterCount = filters.organism.length + filters.tissue.length + filters.disease.length;

  return (
    <div className="flex pt-16 min-h-screen bg-white">
      {/* --- Sidebar --- */}
      <aside className="w-72 flex-shrink-0 bg-white border-r border-gray-200 h-[calc(100vh-64px)] overflow-y-auto custom-scrollbar sticky top-16 hidden lg:block">
        <div className="p-5">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Filters</h2>
            {activeFilterCount > 0 && (
              <button 
                onClick={clearFilters}
                className="text-xs text-blue-700 hover:text-blue-900 font-medium flex items-center transition-colors"
              >
                Clear all <X size={12} className="ml-1" />
              </button>
            )}
          </div>

          <FilterSection 
            title="Organism" 
            options={getFacets('organism')} 
            selectedValues={filters.organism} 
            onChange={(v) => handleFilterChange('organism', v)} 
          />
          <FilterSection 
            title="Tissue" 
            options={getFacets('tissue')} 
            selectedValues={filters.tissue} 
            onChange={(v) => handleFilterChange('tissue', v)} 
          />
          <FilterSection 
            title="Disease" 
            options={getFacets('disease')} 
            selectedValues={filters.disease} 
            onChange={(v) => handleFilterChange('disease', v)} 
          />
        </div>
      </aside>

      {/* --- Main Content --- */}
      <main className="flex-1 min-w-0 bg-gray-50/50">
        <div className="max-w-6xl mx-auto px-6 py-8">
          
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-3 tracking-tight">Collections</h1>
            <p className="text-gray-600 text-lg max-w-3xl leading-relaxed">
              Explore aggregated datasets from specific studies. Filter collections by biological metadata to find relevant research data.
            </p>
          </div>

          {/* Controls Bar */}
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-lg">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Search className="h-4 w-4 text-gray-400" />
              </span>
              <input 
                type="text" 
                placeholder="Search collections..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-transparent transition-shadow"
              />
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-500 whitespace-nowrap">
                {filteredCollections.length} Collection{filteredCollections.length !== 1 ? 's' : ''}
              </span>
              <div className="h-6 w-px bg-gray-200"></div>
              <div className="flex items-center gap-2">
                 <ArrowUpDown size={14} className="text-gray-400" />
                 <select 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="text-sm border-none bg-transparent font-medium text-gray-700 focus:ring-0 cursor-pointer pr-8"
                 >
                   <option value="date">Recently Published</option>
                   <option value="title">Title (A-Z)</option>
                   <option value="count">Dataset Count (High to Low)</option>
                 </select>
              </div>
            </div>
          </div>

          {/* Collections List */}
          <div className="space-y-4">
            {sortedCollections.map(collection => (
              <div key={collection.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-all duration-200 group">
                <div className="flex flex-col md:flex-row gap-6">
                  
                  {/* Left: Info */}
                  <div className="flex-1 min-w-0">
                    <Link to={`/datasets?collection=${encodeURIComponent(collection.name)}`} className="block group-hover:text-blue-700">
                      <h3 className="text-xl font-bold text-blue-700 mb-2 truncate pr-4 leading-tight">
                        {collection.name}
                      </h3>
                    </Link>
                    
                    {/* Metadata Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm mt-4">
                      {collection.organism.length > 0 && (
                        <>
                          <span className="text-gray-500 font-medium">Organism</span>
                          <span className="text-gray-900">{collection.organism.join(', ')}</span>
                        </>
                      )}
                      
                      {collection.tissue.length > 0 && (
                        <>
                          <span className="text-gray-500 font-medium">Tissue</span>
                          <div className="text-gray-900 line-clamp-1">{collection.tissue.join(', ')}</div>
                        </>
                      )}

                      {collection.disease.length > 0 && (
                        <>
                          <span className="text-gray-500 font-medium">Disease</span>
                          <div className="text-gray-900 line-clamp-1">{collection.disease.join(', ')}</div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Right: Stats & Action */}
                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-start gap-4 md:border-l md:border-gray-100 md:pl-6 min-w-[140px]">
                    <div className="text-right">
                       <div className="text-2xl font-bold text-gray-900 leading-none">
                         {collection.datasetCount}
                       </div>
                       <div className="text-xs text-gray-500 font-medium uppercase mt-1">Datasets</div>
                    </div>
                    
                    <div className="md:mt-auto">
                        <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded border border-gray-100 whitespace-nowrap">
                          {collection.publicationDate}
                        </span>
                    </div>
                  </div>

                </div>
              </div>
            ))}

            {sortedCollections.length === 0 && (
               <div className="text-center py-24 bg-white rounded-lg border border-dashed border-gray-300">
                  <div className="mx-auto w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                       <Search className="text-gray-400 h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900">No collections found</h3>
                  <p className="text-gray-500 mt-2 max-w-md mx-auto">
                    We couldn't find any collections matching your filters. Try removing some filters or searching for something else.
                  </p>
                  <button onClick={clearFilters} className="mt-6 text-blue-700 font-semibold hover:text-blue-800 hover:underline">
                      Clear all filters
                  </button>
               </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
};
