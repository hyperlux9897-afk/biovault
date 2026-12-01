export type SampleType = 'Cell Line' | 'Plasmid' | 'Antibody' | 'Enzyme' | 'Other';

export interface Sample {
  id: string;
  name: string;
  type: SampleType;
  passageOrConcentration: string;
  volume: string;
  owner: string;
  dateStored: string;
  notes?: string;
}

export interface Slot {
  coordinate: string; // e.g., "A1", "I9"
  sampleId?: string;
}

export interface FreezerBox {
  id: string;
  name: string;
  slots: Record<string, Slot>; // Keyed by coordinate
}

export interface Rack {
  id: string;
  name: string;
  boxes: FreezerBox[];
}

export interface Freezer {
  id: string;
  name: string;
  racks: Rack[];
}

export interface AppState {
  freezers: Freezer[];
  samples: Record<string, Sample>; // Keyed by sampleId
  currentFreezerId: string;
  currentRackId: string;
  currentBoxId: string;
  searchQuery: string;
  filterType: SampleType | 'All';
}

export interface ParsedCommandResult {
  action?: 'add' | 'remove' | 'move';
  count?: number;
  freezerName?: string;
  rackName?: string;
  boxName?: string;
  slotStart?: string;
  slotEnd?: string;
  sampleName?: string;
  sampleType?: SampleType;
  passageOrConcentration?: string;
  owner?: string;
  notes?: string;
}
