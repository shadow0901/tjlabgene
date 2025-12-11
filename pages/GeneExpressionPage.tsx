import React, { useState, useMemo } from 'react';
import { X, Plus, Info, Download, Settings, Search, ChevronDown } from 'lucide-react';
import { MOCK_DATASETS } from '../data/mockData';

// --- Types ---

interface DotPlotDataPoint {
  tissue: string;
  gene: string;
  expression: number; // 0 to 1 (Color intensity)
  percentExpressed: number; // 0 to 1 (Circle size)
}

// --- Constants ---

const TISSUES = Array.from(new Set(MOCK_DATASETS.map(d => d.tissue))).sort();
const DEFAULT_GENES = ['ACE2', 'TP53', 'CD4', 'CD8A', 'MALAT1', 'GAPDH'];
const AVAILABLE_GENES = [
  'ACE2', 'ACTB', 'AIF1', 'C1QA', 'C1QB', 'C1QC', 'CCR7', 'CD14', 'CD19', 'CD3D', 
  'CD3E', 'CD4', 'CD74', 'CD79A', 'CD79B', 'CD8A', 'COTL1', 'CST3', 'FCER1A', 
  'FCGR3A', 'FCN1', 'FTH1', 'FTL', 'GAPDH', 'GNLY', 'HLA-DPB1', 'HLA-DQA1', 
  'HLA-DRA', 'IL7R', 'LST1', 'LYZ', 'MALAT1', 'MS4A1', 'MS4A7', 'NKG7', 'PF4', 
  'PPBP', 'RPL13', 'RPS2', 'S100A4', 'SAT1', 'SELL', 'TP53', 'TYROBP'
].sort();

// --- Mock Data Generators ---

// Deterministic mock data generation based on strings
const getMockExpression = (tissue: string, gene: string) => {
  const seed = tissue.length + gene.length;
  // Create a pseudo-random number based on the inputs
  const random = (Math.sin(seed) + 1) / 2;
  
  // Simulate biology slightly:
  // GAPDH is high everywhere
  if (gene === 'GAPDH') return { expression: 0.8 + (random * 0.2), percentExpressed: 0.9 + (random * 0.1) };
  // CD4/CD8A high in Blood/Spleen
  if ((gene === 'CD4' || gene === 'CD8A') && (tissue === 'Blood' || tissue === 'Spleen')) {
    return { expression: 0.7 + (random * 0.3), percentExpressed: 0.6 + (random * 0.3) };
  }
  
  return {
    expression: random, // Mean expression (Color)
    percentExpressed: (Math.cos(seed) + 1) / 2 * 0.8 // % Expressed (Size)
  };
};

// --- Helper Functions ---

const getHeatmapColor = (value: number) => {
  // Map value (0 to 1) to a Hue (240 to 0) => Blue to Red
  // 0.0 -> Blue (240)
  // 0.5 -> Green (120)
  // 1.0 -> Red (0)
  const hue = 240 - (value * 240);
  return `hsl(${hue}, 85%, 50%)`;
};

// --- Components ---

export const GeneExpressionPage: React.FC = () => {
  const [selectedGenes, setSelectedGenes] = useState<string[]>(DEFAULT_GENES);
  const [selectedTissues, setSelectedTissues] = useState<string[]>(TISSUES.slice(0, 8)); // Default first 8 tissues
  const [organism, setOrganism] = useState('Homo sapiens');

  // Add Gene Handler
  const handleGeneSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const gene = e.target.value;
    if (gene && !selectedGenes.includes(gene)) {
      setSelectedGenes([...selectedGenes, gene]);
    }
  };

  const removeGene = (gene: string) => {
    setSelectedGenes(selectedGenes.filter(g => g !== gene));
  };

  const toggleTissue = (tissue: string) => {
    if (selectedTissues.includes(tissue)) {
      setSelectedTissues(selectedTissues.filter(t => t !== tissue));
    } else {
      setSelectedTissues([...selectedTissues, tissue]);
    }
  };

  return (
    <div className="flex pt-16 h-screen bg-white overflow-hidden">
      
      {/* --- Left Sidebar: Controls --- */}
      <aside className="w-80 flex-shrink-0 border-r border-gray-200 bg-gray-50 flex flex-col h-full overflow-y-auto custom-scrollbar">
        <div className="p-5 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900 mb-1">Gene Expression</h2>
          <p className="text-xs text-gray-500">Visualize expression across tissues.</p>
        </div>

        {/* Gene Selection */}
        <div className="p-5 border-b border-gray-200">
          <div className="flex items-center justify-between mb-3">
             <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Genes</h3>
             <span className="text-xs text-gray-400">{selectedGenes.length} selected</span>
          </div>
          
          <div className="mb-4 relative">
             <div className="relative">
               <select
                 value=""
                 onChange={handleGeneSelect}
                 className="w-full pl-3 pr-8 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-700 appearance-none bg-white text-gray-700"
               >
                 <option value="" disabled>Select a gene to add...</option>
                 {AVAILABLE_GENES.filter(g => !selectedGenes.includes(g)).map(gene => (
                   <option key={gene} value={gene}>{gene}</option>
                 ))}
               </select>
               <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                 <ChevronDown size={14} />
               </div>
             </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {selectedGenes.map(gene => (
              <div key={gene} className="inline-flex items-center bg-white border border-gray-300 rounded px-2 py-1 shadow-sm">
                <span className="text-sm font-medium text-gray-700">{gene}</span>
                <button onClick={() => removeGene(gene)} className="ml-2 text-gray-400 hover:text-red-500">
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Metadata Filters */}
        <div className="p-5">
           <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-3">Filters</h3>
           
           <div className="mb-6">
             <label className="text-xs text-gray-500 font-medium mb-1.5 block">Organism</label>
             <select 
               value={organism}
               onChange={(e) => setOrganism(e.target.value)}
               className="w-full text-sm border-gray-300 rounded shadow-sm focus:border-blue-500 focus:ring-blue-500"
             >
               <option value="Homo sapiens">Homo sapiens</option>
               <option value="Mus musculus">Mus musculus</option>
             </select>
           </div>

           <div>
             <div className="flex items-center justify-between mb-2">
                <label className="text-xs text-gray-500 font-medium block">Tissues</label>
                <button 
                  onClick={() => setSelectedTissues(TISSUES)}
                  className="text-[10px] text-blue-700 hover:underline"
                >
                  Select All
                </button>
             </div>
             <div className="space-y-1 max-h-60 overflow-y-auto custom-scrollbar border border-gray-200 rounded bg-white p-2">
               {TISSUES.map(tissue => (
                 <label key={tissue} className="flex items-center px-2 py-1 hover:bg-gray-50 rounded cursor-pointer">
                   <input 
                    type="checkbox"
                    checked={selectedTissues.includes(tissue)}
                    onChange={() => toggleTissue(tissue)}
                    className="h-3.5 w-3.5 text-blue-700 border-gray-300 rounded focus:ring-blue-700"
                   />
                   <span className="ml-2 text-sm text-gray-700">{tissue}</span>
                 </label>
               ))}
             </div>
           </div>
        </div>
      </aside>

      {/* --- Main Visualization Area --- */}
      <main className="flex-1 flex flex-col min-w-0 bg-white">
        
        {/* Toolbar */}
        <div className="h-14 border-b border-gray-200 flex items-center justify-between px-6 bg-white">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
               <span className="text-xs font-semibold text-gray-500 uppercase">Color:</span>
               <span className="text-sm text-gray-900">Mean Expression</span>
               {/* Spectral Legend */}
               <div 
                 className="w-20 h-3 rounded-sm border border-gray-200" 
                 style={{ 
                   background: 'linear-gradient(to right, hsl(240, 85%, 50%), hsl(180, 85%, 50%), hsl(120, 85%, 50%), hsl(60, 85%, 50%), hsl(0, 85%, 50%))' 
                 }} 
                 title="Low to High Expression (Blue -> Red)"
               ></div>
            </div>
            <div className="flex items-center space-x-2">
               <span className="text-xs font-semibold text-gray-500 uppercase">Size:</span>
               <span className="text-sm text-gray-900">% Expressed</span>
               <div className="flex items-end space-x-1">
                 <div className="w-1 h-1 rounded-full bg-gray-400"></div>
                 <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                 <div className="w-3 h-3 rounded-full bg-gray-400"></div>
               </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
             <button className="flex items-center space-x-1 text-gray-600 hover:text-gray-900 px-3 py-1.5 rounded hover:bg-gray-100 transition-colors">
               <Settings size={14} />
               <span className="text-sm font-medium">Settings</span>
             </button>
             <button className="flex items-center space-x-1 text-white bg-blue-700 hover:bg-blue-800 px-3 py-1.5 rounded transition-colors shadow-sm">
               <Download size={14} />
               <span className="text-sm font-medium">Download</span>
             </button>
          </div>
        </div>

        {/* Dot Plot Container */}
        <div className="flex-1 overflow-auto custom-scrollbar p-6">
          {selectedGenes.length === 0 || selectedTissues.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
               <Search size={48} className="mb-4 opacity-20" />
               <p className="text-lg font-medium text-gray-500">No data to display</p>
               <p className="text-sm mt-2">Add genes and select tissues to generate a dot plot.</p>
            </div>
          ) : (
            <div className="inline-block min-w-full">
              
              {/* Table Header (Genes) */}
              <div className="flex">
                {/* Spacer for Tissue Labels */}
                <div className="w-40 flex-shrink-0 sticky left-0 bg-white z-10 border-b border-gray-200"></div>
                
                {/* Gene Labels */}
                <div className="flex border-b border-gray-200 pb-2">
                  {selectedGenes.map(gene => (
                    <div key={gene} className="w-16 flex-shrink-0 flex items-end justify-center px-1">
                      <span className="transform -rotate-45 origin-bottom-left translate-x-4 text-sm font-bold text-gray-900">
                        {gene}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Table Body (Rows) */}
              <div className="mt-2">
                {selectedTissues.map(tissue => (
                  <div key={tissue} className="flex items-center hover:bg-gray-50 transition-colors">
                    {/* Row Label (Tissue) */}
                    <div className="w-40 flex-shrink-0 sticky left-0 bg-white/95 z-10 py-3 pr-4 text-right border-r border-transparent hover:border-gray-200">
                      <span className="text-sm font-medium text-gray-700">{tissue}</span>
                    </div>

                    {/* Data Cells */}
                    <div className="flex">
                      {selectedGenes.map(gene => {
                        const data = getMockExpression(tissue, gene);
                        
                        // Scale calculations
                        // Max size typically 20px
                        const sizePx = Math.max(4, data.percentExpressed * 24);
                        const color = getHeatmapColor(data.expression);

                        return (
                          <div key={`${tissue}-${gene}`} className="w-16 h-12 flex items-center justify-center border-b border-gray-50 border-r border-gray-50 group relative">
                            <div 
                              className="rounded-full transition-all duration-300"
                              style={{ 
                                width: `${sizePx}px`, 
                                height: `${sizePx}px`,
                                backgroundColor: color
                              }}
                            ></div>
                            
                            {/* Tooltip */}
                            <div className="absolute bottom-full mb-2 hidden group-hover:block bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap z-50 shadow-lg pointer-events-none">
                              <div className="font-bold mb-0.5">{gene} in {tissue}</div>
                              <div>Mean Exp: {data.expression.toFixed(2)}</div>
                              <div>% Expressed: {(data.percentExpressed * 100).toFixed(0)}%</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* Footer/Legend Info */}
        <div className="bg-gray-50 border-t border-gray-200 px-6 py-3 flex items-start space-x-4">
           <Info size={16} className="text-gray-400 mt-0.5 flex-shrink-0" />
           <p className="text-xs text-gray-500 leading-relaxed">
             This dot plot visualizes the mean expression (color intensity from Blue to Red) and percentage of cells expressing the gene (dot size) across the selected tissues. 
             This data is aggregated from multiple datasets within the {organism} atlas.
           </p>
        </div>

      </main>
    </div>
  );
};