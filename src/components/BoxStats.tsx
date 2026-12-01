import { FreezerBox, Sample, SampleType } from '@/lib/types';
import { typeColors } from './SlotCell';

interface BoxStatsProps {
  box: FreezerBox;
  samples: Record<string, Sample>;
}

export default function BoxStats({ box, samples }: BoxStatsProps) {
  const occupiedCount = Object.values(box.slots).filter(s => !!s.sampleId).length;
  const totalSlots = 81;
  const occupancy = Math.round((occupiedCount / totalSlots) * 100);

  const typeCounts: Record<SampleType, number> = {
    'Cell Line': 0,
    'Plasmid': 0,
    'Antibody': 0,
    'Enzyme': 0,
    'Other': 0
  };

  Object.values(box.slots).forEach(slot => {
    if (slot.sampleId && samples[slot.sampleId]) {
      typeCounts[samples[slot.sampleId].type]++;
    }
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col justify-center">
        <h3 className="text-zinc-500 text-sm font-bold uppercase tracking-wider mb-1">Occupancy</h3>
        <div className="flex items-end gap-2">
          <span className="text-4xl font-black text-white">{occupancy}%</span>
          <span className="text-zinc-500 mb-1">{occupiedCount} / {totalSlots} vials</span>
        </div>
        <div className="w-full bg-zinc-800 h-2 rounded-full mt-4 overflow-hidden">
          <div 
            className="bg-indigo-500 h-full transition-all duration-500" 
            style={{ width: `${occupancy}%` }}
          />
        </div>
      </div>

      <div className="md:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <h3 className="text-zinc-500 text-sm font-bold uppercase tracking-wider mb-4">Sample Breakdown</h3>
        <div className="flex flex-wrap gap-6">
          {(Object.keys(typeCounts) as SampleType[]).map(type => (
            <div key={type} className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${typeColors[type].split(' ')[0]}`} />
              <div>
                <div className="text-white font-bold leading-tight">{typeCounts[type]}</div>
                <div className="text-zinc-500 text-[10px] uppercase font-bold tracking-tighter">{type}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
