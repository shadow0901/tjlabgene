import React from 'react';
import { Dataset } from '../types';
import { Download, ExternalLink, Database, Activity } from 'lucide-react';

export const DatasetCard: React.FC<{ dataset: Dataset }> = ({ dataset }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow duration-200 group flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start">
          <h3 className="text-lg font-bold text-blue-700 group-hover:underline cursor-pointer line-clamp-2">
            {dataset.title}
          </h3>
          <span className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ml-2">
            Published
          </span>
        </div>
        
        <p className="text-sm text-gray-500 mt-1 mb-4">{dataset.collectionName}</p>

        <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-gray-700 mb-6">
          <div className="flex flex-col">
             <span className="text-xs text-gray-400 uppercase">Organism</span>
             <span className="font-medium">{dataset.organism}</span>
          </div>
          <div className="flex flex-col">
             <span className="text-xs text-gray-400 uppercase">Tissue</span>
             <span className="font-medium">{dataset.tissue}</span>
          </div>
          <div className="flex flex-col">
             <span className="text-xs text-gray-400 uppercase">Disease</span>
             <span className="font-medium">{dataset.disease}</span>
          </div>
           <div className="flex flex-col">
             <span className="text-xs text-gray-400 uppercase">Assay</span>
             <span className="font-medium">{dataset.assay}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-auto">
         <div className="flex items-center space-x-4 text-xs text-gray-500 font-mono">
            <span className="flex items-center" title="Cell Count">
               <Database size={14} className="mr-1.5" />
               {dataset.cellCount.toLocaleString()}
            </span>
            <span title="Download Size">{dataset.downloadSize}</span>
         </div>
         
         <div className="flex space-x-2">
            <button className="p-2 text-gray-500 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors" title="Explore">
               <Activity size={18} />
            </button>
            <button className="p-2 text-gray-500 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors" title="Download">
               <Download size={18} />
            </button>
         </div>
      </div>
    </div>
  );
};
