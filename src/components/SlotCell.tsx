import { Sample, SampleType } from '@/lib/types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SlotCellProps {
  coordinate: string;
  sample?: Sample;
  isHighlighted?: boolean;
  isDimmed?: boolean;
  onClick: () => void;
}

export const typeColors: Record<SampleType, string> = {
  'Cell Line': 'bg-emerald-500 border-emerald-600 text-emerald-50',
  'Plasmid': 'bg-indigo-500 border-indigo-600 text-indigo-50',
  'Antibody': 'bg-amber-500 border-amber-600 text-amber-50',
  'Enzyme': 'bg-rose-500 border-rose-600 text-rose-50',
  'Other': 'bg-slate-500 border-slate-600 text-slate-50',
};

export default function SlotCell({ coordinate, sample, isHighlighted, isDimmed, onClick }: SlotCellProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative w-full aspect-square rounded-md border-2 transition-all duration-200 flex flex-col items-center justify-center overflow-hidden group",
        sample 
          ? typeColors[sample.type] 
          : "bg-zinc-900/40 border-zinc-700/50 hover:border-zinc-500",
        isHighlighted && "ring-4 ring-white ring-opacity-70 scale-105 z-10 shadow-lg shadow-white/20 animate-pulse",
        isDimmed && "opacity-30"
      )}
    >
      <span className={cn(
        "text-[10px] absolute top-1 left-1 opacity-50 font-medium",
        sample ? "text-white" : "text-zinc-500"
      )}>
        {coordinate}
      </span>
      {sample && (
        <div className="flex flex-col items-center text-center p-1">
          <span className="text-[10px] font-bold leading-tight truncate w-full px-1">
            {sample.name}
          </span>
          <span className="text-[8px] opacity-80 truncate w-full px-1">
            {sample.passageOrConcentration}
          </span>
        </div>
      )}
      
      {/* Tooltip on hover */}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
    </button>
  );
}
