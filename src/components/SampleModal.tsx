'use client';

import { useState, useEffect } from 'react';
import { Sample, SampleType } from '@/lib/types';
import { X, Beaker, User, Calendar, FileText, Trash2, Save } from 'lucide-react';
import { typeColors } from './SlotCell';

interface SampleModalProps {
  isOpen: boolean;
  onClose: () => void;
  coordinate: string;
  sample?: Sample;
  onSave: (coordinate: string, sample: Partial<Sample>) => void;
  onDelete: (coordinate: string) => void;
}

const SAMPLE_TYPES: SampleType[] = ['Cell Line', 'Plasmid', 'Antibody', 'Enzyme', 'Other'];

export default function SampleModal({ isOpen, onClose, coordinate, sample, onSave, onDelete }: SampleModalProps) {
  const [formData, setFormData] = useState<Partial<Sample>>({
    name: '',
    type: 'Other',
    passageOrConcentration: '',
    volume: '',
    owner: '',
    dateStored: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {
    if (sample) {
      setFormData(sample);
    } else {
      setFormData({
        name: '',
        type: 'Other',
        passageOrConcentration: '',
        volume: '',
        owner: '',
        dateStored: new Date().toISOString().split('T')[0],
        notes: ''
      });
    }
  }, [sample, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md h-full sm:h-auto sm:rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300">
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white shadow-lg ${sample ? typeColors[sample.type] : 'bg-zinc-800'}`}>
              {coordinate}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{sample ? 'Edit Sample' : 'Add Sample'}</h2>
              <p className="text-sm text-zinc-500">Slot {coordinate}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors text-zinc-400">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Sample Name</label>
            <div className="relative">
              <Beaker className="absolute left-3 top-3 w-5 h-5 text-zinc-500" />
              <input
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 pl-10 pr-4 text-white outline-none focus:border-indigo-500 transition-colors"
                placeholder="e.g. HEK293T"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Sample Type</label>
              <select
                value={formData.type}
                onChange={e => setFormData({ ...formData, type: e.target.value as SampleType })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 px-4 text-white outline-none focus:border-indigo-500 transition-colors appearance-none"
              >
                {SAMPLE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">P / Conc</label>
              <input
                value={formData.passageOrConcentration}
                onChange={e => setFormData({ ...formData, passageOrConcentration: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 px-4 text-white outline-none focus:border-indigo-500 transition-colors"
                placeholder="e.g. P15 or 200ng/uL"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Volume</label>
              <input
                value={formData.volume}
                onChange={e => setFormData({ ...formData, volume: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 px-4 text-white outline-none focus:border-indigo-500 transition-colors"
                placeholder="e.g. 50 uL"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Owner</label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                <input
                  value={formData.owner}
                  onChange={e => setFormData({ ...formData, owner: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 pl-10 pr-4 text-white outline-none focus:border-indigo-500 transition-colors"
                  placeholder="Scientist Name"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Date Stored</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
              <input
                type="date"
                value={formData.dateStored}
                onChange={e => setFormData({ ...formData, dateStored: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 pl-10 pr-4 text-white outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Notes</label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
              <textarea
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 pl-10 pr-4 text-white outline-none focus:border-indigo-500 transition-colors min-h-[100px]"
                placeholder="Storage medium, thaws, etc."
              />
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-zinc-800 bg-zinc-900/50 flex gap-3">
          {sample && (
            <button
              onClick={() => {
                if (confirm('Delete this sample?')) {
                  onDelete(coordinate);
                  onClose();
                }
              }}
              className="flex-1 bg-red-950/30 hover:bg-red-900/50 text-red-400 border border-red-900/50 rounded-xl py-3 flex items-center justify-center font-bold transition-all"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </button>
          )}
          <button
            onClick={() => {
              onSave(coordinate, formData);
              onClose();
            }}
            className="flex-[2] bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-3 flex items-center justify-center font-bold shadow-lg shadow-indigo-600/20 transition-all"
          >
            <Save className="w-4 h-4 mr-2" />
            Save Sample
          </button>
        </div>
      </div>
    </div>
  );
}
