import { FreezerBox, Sample, SampleType } from '@/lib/types';
import { ROWS, COLS } from '@/lib/storage';
import SlotCell from './SlotCell';

interface FreezerGridProps {
  box: FreezerBox;
  samples: Record<string, Sample>;
  searchQuery: string;
  filterType?: SampleType | 'All';
  onSlotClick: (coordinate: string) => void;
}

export default function FreezerGrid({ box, samples, searchQuery, filterType = 'All', onSlotClick }: FreezerGridProps) {
  const isMatch = (sample?: Sample) => {
    if (!searchQuery || !sample) return false;
    const q = searchQuery.toLowerCase();
    return (
      sample.name.toLowerCase().includes(q) ||
      sample.owner.toLowerCase().includes(q) ||
      sample.type.toLowerCase().includes(q) ||
      sample.passageOrConcentration.toLowerCase().includes(q) ||
      (sample.notes || '').toLowerCase().includes(q)
    );
  };
  const isDimmed = (sample?: Sample) => !!sample && filterType !== 'All' && sample.type !== filterType;

  return (
    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 shadow-2xl">
      <div className="grid grid-cols-[30px_repeat(9,1fr)] gap-2">
        {/* Empty top-left corner */}
        <div />
        
        {/* Column Headers: 1-9 */}
        {COLS.map(col => (
          <div key={col} className="text-zinc-500 text-xs font-bold flex items-center justify-center h-8">
            {col}
          </div>
        ))}

        {/* Rows: A-I */}
        {ROWS.map(row => (
          <div key={row} className="contents">
            <div className="text-zinc-500 text-xs font-bold flex items-center justify-center">
              {row}
            </div>
            {COLS.map(col => {
              const coord = `${row}${col}`;
              const slot = box.slots[coord];
              const sample = slot?.sampleId ? samples[slot.sampleId] : undefined;
              return (
                <SlotCell
                  key={coord}
                  coordinate={coord}
                  sample={sample}
                  isHighlighted={isMatch(sample)}
                  isDimmed={isDimmed(sample)}
                  onClick={() => onSlotClick(coord)}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
