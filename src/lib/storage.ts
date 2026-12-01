import { AppState, Freezer, FreezerBox, Rack } from './types';
import { getInitialData } from './initialData';

const STORAGE_KEY = 'biovault_freezer_boxes_v2';
const LEGACY_KEY = 'biovault_freezer_boxes_v1';

export const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
export const COLS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export const generateEmptyBox = (id: string, name: string): FreezerBox => {
  const slots: Record<string, { coordinate: string }> = {};
  ROWS.forEach((row) => {
    COLS.forEach((col) => {
      const coord = `${row}${col}`;
      slots[coord] = { coordinate: coord };
    });
  });
  return { id, name, slots };
};

export const createDefaultRack = (id: string, name: string, boxName = 'Box 1'): Rack => ({
  id, name, boxes: [generateEmptyBox(`${id}-box-1`, boxName)]
});

export const createDefaultFreezer = (id: string, name: string): Freezer => ({
  id, name, racks: [createDefaultRack(`${id}-rack-a`, 'Rack A')]
});

const normalizeState = (state: AppState): AppState => {
  const freezers = state.freezers?.length ? state.freezers : getInitialState().freezers;
  const currentFreezer = freezers.find(f => f.id === state.currentFreezerId) ?? freezers[0];
  const currentRack = currentFreezer.racks.find(r => r.id === state.currentRackId) ?? currentFreezer.racks[0];
  const currentBox = currentRack.boxes.find(b => b.id === state.currentBoxId) ?? currentRack.boxes[0];
  return {
    ...getInitialState(),
    ...state,
    freezers,
    samples: state.samples ?? {},
    currentFreezerId: currentFreezer.id,
    currentRackId: currentRack.id,
    currentBoxId: currentBox.id,
    searchQuery: state.searchQuery ?? '',
    filterType: state.filterType ?? 'All',
  };
};

const migrateLegacy = (legacy: any): AppState | null => {
  if (!legacy || !Array.isArray(legacy.boxes)) return null;
  const freezer = createDefaultFreezer('fz-1', '-80°C Freezer 1');
  freezer.racks[0].boxes = legacy.boxes;
  const boxId = legacy.currentBoxId || freezer.racks[0].boxes[0]?.id;
  return normalizeState({
    freezers: [freezer],
    samples: legacy.samples ?? {},
    currentFreezerId: freezer.id,
    currentRackId: freezer.racks[0].id,
    currentBoxId: boxId,
    searchQuery: legacy.searchQuery ?? '',
    filterType: legacy.filterType ?? 'All',
  });
};

export const loadState = (): AppState => {
  if (typeof window === 'undefined') return getInitialState();
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try { return normalizeState(JSON.parse(saved)); } catch (e) { console.error('Failed to parse saved state', e); }
  }
  const legacy = localStorage.getItem(LEGACY_KEY);
  if (legacy) {
    try {
      const migrated = migrateLegacy(JSON.parse(legacy));
      if (migrated) { localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated)); return migrated; }
    } catch (e) { console.error('Failed to migrate legacy state', e); }
  }
  return getInitialState();
};

export const saveState = (state: AppState) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
};

const getInitialState = (): AppState => getInitialData();
