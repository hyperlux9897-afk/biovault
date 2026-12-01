import { AppState, Sample } from './types';
import { createDefaultFreezer } from './storage';

export const getInitialData = (): AppState => {
  const freezer = createDefaultFreezer('fz-1', '-80°C Freezer 1');
  freezer.racks.push({ id: 'fz-1-rack-b', name: 'Rack B', boxes: [{ ...freezer.racks[0].boxes[0], id: 'fz-1-rack-b-box-1', name: 'Box 1', slots: { ...freezer.racks[0].boxes[0].slots } }] });
  // ensure rack B has its own empty slots
  freezer.racks[1].boxes[0] = { id: 'fz-1-rack-b-box-1', name: 'Box 1', slots: Object.fromEntries(Object.keys(freezer.racks[0].boxes[0].slots).map(k => [k, { coordinate: k }])) };

  const box1 = freezer.racks[0].boxes[0];
  box1.name = 'Box 1';

  const sample1: Sample = { id: 's1', name: 'HEK293T', type: 'Cell Line', passageOrConcentration: 'P15', volume: '1.0 mL', owner: 'Alex', dateStored: '2023-09-12', notes: 'Standard growth in DMEM + 10% FBS' };
  const sample2: Sample = { id: 's2', name: 'pUC19-GFP', type: 'Plasmid', passageOrConcentration: '240 ng/uL', volume: '50 uL', owner: 'Sarah', dateStored: '2023-10-05', notes: 'Ampicillin resistant' };
  const sample3: Sample = { id: 's3', name: 'Anti-Cas9', type: 'Antibody', passageOrConcentration: '1 mg/mL', volume: '100 uL', owner: 'Alex', dateStored: '2023-10-20', notes: 'Store at -80C for long term' };

  box1.slots['A1'].sampleId = 's1';
  box1.slots['B4'].sampleId = 's2';
  box1.slots['C5'].sampleId = 's3';

  return {
    freezers: [freezer],
    samples: { s1: sample1, s2: sample2, s3: sample3 },
    currentFreezerId: freezer.id,
    currentRackId: freezer.racks[0].id,
    currentBoxId: box1.id,
    searchQuery: '',
    filterType: 'All'
  };
};
