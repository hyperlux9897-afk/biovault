import { Sample, SampleType } from './types';

const SAMPLE_TYPES: SampleType[] = ['Cell Line', 'Plasmid', 'Antibody', 'Enzyme', 'Other'];

export const generateTemplateCsv = (): string => {
  const headers = ['Coordinate', 'Sample Name', 'Type', 'Passage/Concentration', 'Volume', 'Owner', 'Date Stored', 'Notes'];
  const example = ['A1', 'HEK293', 'Cell Line', 'P12', '1.0 mL', 'Dr. Smith', '2023-10-27', 'BioVault Test Aliquot'];
  return [headers.join(','), example.join(',')].join('\n');
};

export const downloadCsv = (filename: string, content: string) => {
  if (typeof window === 'undefined') return;
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

export const parseCsv = (csvText: string): { coordinate: string; sample: Partial<Sample> }[] => {
  const lines = csvText.split('\n');
  if (lines.length < 2) return [];

  const results: { coordinate: string; sample: Partial<Sample> }[] = [];
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const values = line.split(',').map(v => v.trim());
    if (values.length < 2) continue;

    const row: Record<string, string> = {};
    headers.forEach((header, index) => {
      row[header] = values[index] ?? '';
    });

    const coord = (row['coordinate'] || '').toUpperCase();
    if (!/^[A-I][1-9]$/.test(coord)) continue;
    const type = SAMPLE_TYPES.includes(row['type'] as SampleType) ? (row['type'] as SampleType) : 'Other';

    results.push({
      coordinate: coord,
      sample: {
        name: row['sample name'] || row['name'] || 'Unnamed Sample',
        type,
        passageOrConcentration: row['passage/concentration'] || row['concentration'] || row['passage'] || '',
        volume: row['volume'] || '',
        owner: row['owner'] || '',
        dateStored: row['date stored'] || row['date'] || new Date().toISOString().split('T')[0],
        notes: row['notes'] || ''
      }
    });
  }

  return results;
};
