import React, { useState, useMemo, useEffect } from 'react';
import { MOCK_DATASETS } from '../data/mockData';
import { ChevronDown, ChevronRight, HelpCircle, Download, ArrowRight, Activity, Filter, Info } from 'lucide-react';

// --- Types ---

interface DEResult {
  gene: string;
  logFoldChange: number;
  pvalue: number; // -log10 format for easier plotting
  adjustedPValue: number;
  isSignificant: boolean;
}

// --- Mock Data Generator ---

const GENE_LIST = [
  'CD3D', 'CD3E', 'CD4', 'CD8A', 'IL7R', 'SELL', 'CCR7', 'S100A4', 'TP53', 
  'GNLY', 'NKG7', 'MS4A1', 'CD79A', 'CD79B', 'LYZ', 'CD14', 'FCGR3A', 'MS4A7', 
  'FCER1A', 'CST3', 'PPBP', 'PF4', 'GAPDH', 'ACTB', 'MALAT1', 'RPL13', 'RPS2',
  'CD19', 'CD74', 'HLA-DRA', 'HLA-DPB1', 'HLA-DQA1', 'C1QA', 'C1QB', 'C1QC',
  'TYROBP', 'AIF1', 'FTL', 'FTH1', 'LST1', 'COTL1', 'SAT1', 'FCN1'
];

const generateMockDEData = (datasetId: string, groupA: string, groupB: string): DEResult[] => {
  // Deterministic-ish random data based on inputs
  const seedStr = datasetId + groupA + groupB;
  let seed = seedStr.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

  const random = () => {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  };

  return GENE_LIST.map(gene => {
    // Generate logical-looking distribution for volcano plot
    // Most genes near 0 fold change, high p-val (insignificant)
    
    // Randomize significance
    const isRegulated = random() > 0.7; // 30% chance of being somewhat interesting
    
    let logFoldChange = (random() - 0.5) * 1; // Default narrow range
    let pvalScore = random() * 2; // Default low significance (-log10)

    if (isRegulated) {
      // Make it significant
      logFoldChange = (random() - 0.5) * 6; // -3 to +3
      pvalScore = 1.3 + (random() * 10); // > 1.3 is usually p < 0.05
    }

    // Force some known genes to be significant for demo
    if (gene === 'CD4' || gene === 'IL7R') {
        logFoldChange = 2.5 + random();
        pvalScore = 8 + random();
    }
    if (gene === 'CD8A' || gene === 'NKG7') {
        logFoldChange = -2.8 - random();
        pvalScore = 9 + random();
    }

    return {
      gene,
      logFoldChange,
      pvalue: pvalScore,
      adjustedPValue: Math.pow(10, -pvalScore),
      isSignificant: pvalScore > 1.301 && Math.abs(logFoldChange) > 1 // -log10(0.05) ~= 1.301
    };
  }).sort((a, b) => b.pvalue - a.pvalue);
};

// --- Components ---

const VolcanoPlot: React.FC<{ data: DEResult[] }> = ({ data }) => {
  const width = 600;
  const height = 400;
  const padding = 50;

  // Scales
  const maxFC = 4; // limit axis
  const minFC = -4;
  const maxP = 12; // limit axis

  const xScale = (val: number) => {
    const clamped = Math.max(minFC, Math.min(maxFC, val));
    return padding + ((clamped - minFC) / (maxFC - minFC)) * (width - 2 * padding);
  };

  const yScale = (val: number) => {
    const clamped = Math.max(0, Math.min(maxP, val));
    return height - padding - (clamped / maxP) * (height - 2 * padding);
  };

  return (
    <div className="relative w-full aspect-[3/2] bg-white border border-gray-200 rounded-lg shadow-sm">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
        {/* Axes Lines */}
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#9CA3AF" strokeWidth="1" />
        <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#9CA3AF" strokeWidth="1" />

        {/* Threshold Lines */}
        <line x1={padding} y1={yScale(1.301)} x2={width - padding} y2={yScale(1.301)} stroke="#E5E7EB" strokeDasharray="4 2" />
        <line x1={xScale(-1)} y1={padding} x2={xScale(-1)} y2={height - padding} stroke="#E5E7EB" strokeDasharray="4 2" />
        <line x1={xScale(1)} y1={padding} x2={xScale(1)} y2={height - padding} stroke="#E5E7EB" strokeDasharray="4 2" />

        {/* Labels */}
        <text x={width / 2} y={height - 10} textAnchor="middle" className="text-xs fill-gray-500">Log2 Fold Change</text>
        <text x={15} y={height / 2} textAnchor="middle" transform={`rotate(-90, 15, ${height / 2})`} className="text-xs fill-gray-500">-Log10 P-value</text>

        {/* Data Points */}
        {data.map((d) => {
          let color = '#9CA3AF'; // Gray
          if (d.isSignificant) {
            color = d.logFoldChange > 0 ? '#DC2626' : '#2563EB'; // Red : Blue
          }
          
          return (
            <g key={d.gene} className="group">
               <circle 
                  cx={xScale(d.logFoldChange)} 
                  cy={yScale(d.pvalue)} 
                  r={d.isSignificant ? 4 : 2} 
                  fill={color} 
                  opacity={d.isSignificant ? 0.8 : 0.4}
                  className="transition-all duration-200 hover:r-6 hover:opacity-100 cursor-pointer"
               />
               <title>{d.gene} (LFC: {d.logFoldChange.toFixed(2)}, p: {d.adjustedPValue.toExponential(2)})</title>
            </g>
          );
        })}
      </svg>
      
      {/* Legend */}
      <div className="absolute top-4 right-4 bg-white/90 p-3 rounded border border-gray-100 shadow-sm text-xs">
         <div className="flex items-center mb-1">
           <div className="w-3 h-3 rounded-full bg-red-600 mr-2 opacity-80"></div>
           <span>Up-regulated</span>
         </div>
         <div className="flex items-center mb-1">
           <div className="w-3 h-3 rounded-full bg-blue-600 mr-2 opacity-80"></div>
           <span>Down-regulated</span>
         </div>
         <div className="flex items-center">
           <div className="w-3 h-3 rounded-full bg-gray-400 mr-2 opacity-40"></div>
           <span>Not significant</span>
         </div>
      </div>
    </div>
  );
};

export const GenePage: React.FC = () => {
  // --- State ---
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>(MOCK_DATASETS[0].id);
  const [populationA, setPopulationA] = useState<string>('Lung');
  const [populationB, setPopulationB] = useState<string>('Heart');
  const [results, setResults] = useState<DEResult[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // --- Derived ---
  const selectedDataset = MOCK_DATASETS.find(d => d.id === selectedDatasetId);
  
  // Mock aggregation of potential groups based on the dataset (Simplified)
  const availableGroups = ['Lung', 'Heart', 'Brain', 'Blood', 'Kidney', 'B cells', 'T cells', 'Macrophages'];

  // --- Actions ---
  const runAnalysis = () => {
    setIsLoading(true);
    // Simulate API delay
    setTimeout(() => {
      const data = generateMockDEData(selectedDatasetId, populationA, populationB);
      setResults(data);
      setIsLoading(false);
    }, 600);
  };

  return (
    <div className="pt-16 min-h-screen bg-gray-50 flex flex-col md:flex-row">
      
      {/* --- Sidebar Configuration --- */}
      <aside className="w-full md:w-80 bg-white border-r border-gray-200 flex-shrink-0 h-auto md:h-[calc(100vh-64px)] overflow-y-auto custom-scrollbar sticky top-16">
        <div className="p-6">
          <div className="flex items-center space-x-2 mb-6">
            <Activity className="text-blue-700" size={24} />
            <h1 className="text-xl font-bold text-gray-900 leading-tight">Differential Expression</h1>
          </div>
          <p className="text-sm text-gray-500 mb-8 leading-relaxed">
            Identify genes that are significantly up or down-regulated between two biological groups within a dataset.
          </p>

          <div className="space-y-6">
            
            {/* 1. Dataset Selection */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
                1. Select Dataset
              </label>
              <div className="relative">
                <select 
                  className="block w-full pl-3 pr-10 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm"
                  value={selectedDatasetId}
                  onChange={(e) => setSelectedDatasetId(e.target.value)}
                >
                  {MOCK_DATASETS.slice(0, 10).map(ds => (
                    <option key={ds.id} value={ds.id}>{ds.title.substring(0, 35)}...</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="border-t border-gray-100 my-2"></div>

            {/* 2. Define Groups */}
            <div>
               <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-4">
                2. Define Comparison
              </label>
              
              <div className="space-y-4">
                <div className="bg-red-50 p-3 rounded-md border border-red-100">
                   <span className="text-xs font-semibold text-red-800 uppercase block mb-1">Group A (Up-regulated)</span>
                   <select 
                      className="block w-full py-1.5 px-2 text-sm border-gray-300 rounded focus:ring-red-500 focus:border-red-500"
                      value={populationA}
                      onChange={(e) => setPopulationA(e.target.value)}
                   >
                      {availableGroups.map(g => <option key={g} value={g}>{g}</option>)}
                   </select>
                </div>

                <div className="flex justify-center text-gray-400">
                   <div className="bg-gray-100 rounded-full p-1">
                      <ArrowRight size={16} className="transform rotate-90 md:rotate-0" />
                   </div>
                </div>

                <div className="bg-blue-50 p-3 rounded-md border border-blue-100">
                   <span className="text-xs font-semibold text-blue-800 uppercase block mb-1">Group B (Reference)</span>
                   <select 
                      className="block w-full py-1.5 px-2 text-sm border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500"
                      value={populationB}
                      onChange={(e) => setPopulationB(e.target.value)}
                   >
                      {availableGroups.map(g => <option key={g} value={g}>{g}</option>)}
                   </select>
                </div>
              </div>
            </div>

            {/* Action Button */}
            <button 
              onClick={runAnalysis}
              className="w-full mt-4 flex items-center justify-center space-x-2 bg-blue-700 hover:bg-blue-800 text-white py-2.5 rounded-md font-medium transition-colors shadow-sm"
            >
              <span>Calculate Differential Expression</span>
            </button>
            
          </div>
        </div>
      </aside>

      {/* --- Main Content Area --- */}
      <main className="flex-1 p-6 md:p-10 overflow-x-hidden">
        {!results && !isLoading && (
          <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 mt-20 md:mt-0">
             <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-md">
                <Filter size={48} className="mx-auto text-blue-100 mb-4" />
                <h3 className="text-lg font-bold text-gray-900">Ready to Analyze</h3>
                <p className="mt-2 text-sm text-gray-600">
                  Select a dataset and two cell populations from the sidebar to visualize differentially expressed genes.
                </p>
                <button onClick={runAnalysis} className="mt-6 text-blue-700 font-medium hover:underline">
                  Load example data
                </button>
             </div>
          </div>
        )}

        {isLoading && (
          <div className="h-full flex flex-col items-center justify-center mt-20 md:mt-0">
             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-700"></div>
             <p className="mt-4 text-gray-600 font-medium">Calculating differential expression...</p>
          </div>
        )}

        {results && !isLoading && (
          <div className="max-w-5xl mx-auto space-y-8">
            
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
               <div>
                 <h2 className="text-2xl font-bold text-gray-900">Analysis Results</h2>
                 <div className="flex items-center text-sm text-gray-500 mt-1 space-x-2">
                    <span className="font-medium text-red-700">{populationA}</span>
                    <span>vs</span>
                    <span className="font-medium text-blue-700">{populationB}</span>
                    <span className="text-gray-300">|</span>
                    <span>{selectedDataset?.title}</span>
                 </div>
               </div>
               <button className="flex items-center space-x-2 text-gray-600 hover:text-blue-700 bg-white border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium transition-colors">
                 <Download size={16} />
                 <span>Export CSV</span>
               </button>
            </div>

            {/* Visuals */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Volcano Plot */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Volcano Plot</h3>
                  <button className="text-gray-400 hover:text-gray-600"><HelpCircle size={16} /></button>
                </div>
                <VolcanoPlot data={results} />
              </div>

              {/* Top Genes Table */}
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Top Differentially Expressed Genes</h3>
                </div>
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden flex-1">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gene</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Log2 FC</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Adj. P-Value</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {results.slice(0, 8).map((row) => (
                          <tr key={row.gene} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{row.gene}</td>
                            <td className={`px-6 py-3 whitespace-nowrap text-sm text-right font-mono ${row.logFoldChange > 0 ? 'text-red-600' : 'text-blue-600'}`}>
                              {row.logFoldChange > 0 ? '+' : ''}{row.logFoldChange.toFixed(2)}
                            </td>
                            <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-500 text-right font-mono">
                              {row.adjustedPValue.toExponential(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 text-center">
                    <button className="text-sm text-blue-700 font-medium hover:underline">View all {results.length} genes</button>
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Info */}
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex items-start space-x-3">
               <Info className="text-blue-700 mt-0.5 flex-shrink-0" size={18} />
               <div className="text-sm text-blue-900">
                 <p className="font-medium mb-1">Interpretation Guide</p>
                 <p className="opacity-90">
                   Genes in <span className="text-red-700 font-bold">red</span> are significantly upregulated in {populationA} compared to {populationB}. 
                   Genes in <span className="text-blue-700 font-bold">blue</span> are significantly downregulated. 
                   Significance thresholds are set at |Log2FC| > 1 and Adjusted P-value {'<'} 0.05.
                 </p>
               </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
};