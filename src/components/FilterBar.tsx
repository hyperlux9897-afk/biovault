'use client';

import { Search, Download, Upload } from 'lucide-react';
import { SampleType } from '@/lib/types';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filterType: SampleType | 'All';
  onFilterChange: (type: SampleType | 'All') => void;
  onImportClick: () => void;
  onExportClick: () => void;
}

const TYPES: (SampleType | 'All')[] = ['All', 'Cell Line', 'Plasmid', 'Antibody', 'Enzyme', 'Other'];

export default function FilterBar({ 
  searchQuery, 
  onSearchChange, 
  filterType, 
  onFilterChange, 
  onImportClick, 
  onExportClick 
}: FilterBarProps) {
  return (
    <div className="flex flex-col md:flex-row gap-4 mb-6">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-2.5 w-5 h-5 text-zinc-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="Search samples by name, owner, or notes..."
          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2 pl-10 pr-4 text-white outline-none focus:border-indigo-500 transition-colors"
        />
      </div>
      
      <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
        {TYPES.map(t => (
          <button
            key={t}
            onClick={() => onFilterChange(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              filterType === t 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:border-zinc-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          onClick={onImportClick}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-zinc-300 border border-zinc-800 rounded-xl hover:bg-zinc-800 transition-colors"
        >
          <Upload className="w-4 h-4" />
          Import
        </button>
        <button
          onClick={onExportClick}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-zinc-300 border border-zinc-800 rounded-xl hover:bg-zinc-800 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>
    </div>
  );
}
