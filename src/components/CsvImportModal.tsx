'use client';

import { useMemo, useState } from 'react';
import { X, Upload, FileSpreadsheet, AlertTriangle } from 'lucide-react';
import { parseCsv } from '@/lib/csvHelper';
import { Sample } from '@/lib/types';

interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (rows: { coordinate: string; sample: Partial<Sample> }[]) => { imported: number; skipped: string[] };
}

export default function CsvImportModal({ isOpen, onClose, onImport }: CsvImportModalProps) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ imported: number; skipped: string[] } | null>(null);

  const rows = useMemo(() => (text.trim() ? parseCsv(text) : []), [text]);

  if (!isOpen) return null;

  const handleFile = async (file?: File) => {
    if (!file) return;
    const content = await file.text();
    setText(content);
    setError('');
    setResult(null);
  };

  const handleImport = () => {
    if (!rows.length) {
      setError('No valid rows found. Include header and at least one data row.');
      return;
    }
    const res = onImport(rows);
    setResult(res);
    if (res.imported > 0) setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-600/20 text-indigo-300 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Import CSV</h2>
              <p className="text-xs text-zinc-500">Upload or paste CSV. Occupied slots are skipped for safety.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full text-zinc-400"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex flex-wrap gap-3 items-center">
            <label className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg cursor-pointer text-sm font-medium">
              <Upload className="w-4 h-4" />
              Choose CSV
              <input type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
            </label>
            <a href="/samples_template.csv" download className="text-sm text-indigo-400 hover:text-indigo-300 underline">
              Download template
            </a>
            <span className="text-xs text-zinc-500">{rows.length} row(s) detected</span>
          </div>

          <textarea
            value={text}
            onChange={(e) => { setText(e.target.value); setResult(null); setError(''); }}
            placeholder="Coordinate,Sample Name,Type,Passage/Concentration,Volume,Owner,Date Stored,Notes"
            className="w-full min-h-[180px] bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm text-zinc-200 font-mono outline-none focus:border-indigo-500"
          />

          {rows.length > 0 && (
            <div className="max-h-40 overflow-auto border border-zinc-800 rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-zinc-950 text-zinc-400 sticky top-0">
                  <tr>
                    <th className="text-left p-2">Coord</th><th className="text-left p-2">Name</th><th className="text-left p-2">Type</th><th className="text-left p-2">Owner</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 8).map((r, i) => (
                    <tr key={i} className="border-t border-zinc-800 text-zinc-300">
                      <td className="p-2 font-mono">{r.coordinate}</td>
                      <td className="p-2">{r.sample.name}</td>
                      <td className="p-2">{r.sample.type}</td>
                      <td className="p-2">{r.sample.owner}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {error && <div className="text-sm text-red-400 flex items-center gap-2"><AlertTriangle className="w-4 h-4" />{error}</div>}
          {result && (
            <div className="text-sm text-zinc-300 bg-zinc-950 border border-zinc-800 rounded-lg p-3">
              <div className="text-emerald-400 font-medium">Imported {result.imported} sample(s).</div>
              {result.skipped.length > 0 && <div className="text-amber-400 mt-1">Skipped occupied/invalid: {result.skipped.join(', ')}</div>}
            </div>
          )}
        </div>

        <div className="p-5 border-t border-zinc-800 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-zinc-300 hover:bg-zinc-800">Close</button>
          <button onClick={handleImport} className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium">Import Samples</button>
        </div>
      </div>
    </div>
  );
}
