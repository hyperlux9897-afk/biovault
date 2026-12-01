'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Header from '@/components/Header';
import NaturalLanguageBar from '@/components/NaturalLanguageBar';
import FreezerGrid from '@/components/FreezerGrid';
import SampleModal from '@/components/SampleModal';
import FilterBar from '@/components/FilterBar';
import BoxStats from '@/components/BoxStats';
import CsvImportModal from '@/components/CsvImportModal';
import AuthPanel from '@/components/AuthPanel';
import { AppState, ParsedCommandResult, Sample, SampleType } from '@/lib/types';
import { COLS, ROWS, createDefaultFreezer, createDefaultRack, generateEmptyBox, loadState, saveState } from '@/lib/storage';
import { inferSampleType, parseNaturalLanguage } from '@/lib/nlpParser';
import { downloadCsv } from '@/lib/csvHelper';
import { isSupabaseConfigured } from '@/lib/supabase';
import { CloudSession, createWorkspace, deleteSampleCloud, getSessionWorkspace, joinWorkspaceByCode, loadCloudState, signInWithEmail, signInWithMagicLink, signOut, signUpWithEmail, subscribeWorkspace, upsertBox, upsertFreezer, upsertRack, upsertSample } from '@/lib/cloudStore';

const coordToIndex = (coord: string) => { const row = coord[0]?.toUpperCase(); const col = parseInt(coord.slice(1), 10); return ROWS.indexOf(row) * COLS.length + (col - 1); };
const indexToCoord = (i: number) => `${ROWS[Math.floor(i / COLS.length)]}${COLS[i % COLS.length]}`;
const expandRange = (start: string, end: string) => { const a = coordToIndex(start), b = coordToIndex(end); if (a < 0 || b < 0 || Number.isNaN(a) || Number.isNaN(b)) return []; const [lo, hi] = a <= b ? [a, b] : [b, a]; return Array.from({ length: hi - lo + 1 }, (_, i) => indexToCoord(lo + i)); };
const norm = (s?: string) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

export default function Home() {
  const [state, setState] = useState<AppState | null>(null);
  const [selectedCoord, setSelectedCoord] = useState<string | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null);
  const [mode, setMode] = useState<'loading' | 'demo' | 'cloud'>('loading');
  const [session, setSession] = useState<CloudSession | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [needsWorkspace, setNeedsWorkspace] = useState(false);
  const stateRef = useRef<AppState | null>(null);
  useEffect(() => { stateRef.current = state; }, [state]);

  useEffect(() => {
    const init = async () => {
      const local = loadState();
      if (!isSupabaseConfigured) { setState(local); setMode('demo'); return; }
      try {
        const sess = await getSessionWorkspace();
        if (sess) {
          setSession(sess);
          const cloud = await loadCloudState(sess.workspaceId, local);
          setState(cloud); setMode('cloud');
        } else {
          setState(local); setMode('loading'); // show auth panel
        }
      } catch { setState(local); setMode('demo'); }
    };
    init();
  }, []);

  useEffect(() => { if (state && mode === 'demo') saveState(state); }, [state, mode]);

  useEffect(() => {
    if (mode !== 'cloud' || !session) return;
    return subscribeWorkspace(session.workspaceId, async () => {
      if (!stateRef.current) return;
      const fresh = await loadCloudState(session.workspaceId, stateRef.current);
      setState(fresh);
    });
  }, [mode, session]);

  const current = useMemo(() => {
    if (!state) return null;
    const freezer = state.freezers.find(f => f.id === state.currentFreezerId) ?? state.freezers[0];
    const rack = freezer.racks.find(r => r.id === state.currentRackId) ?? freezer.racks[0];
    const box = rack.boxes.find(b => b.id === state.currentBoxId) ?? rack.boxes[0];
    return { freezer, rack, box };
  }, [state]);

  const refreshCloud = async () => { if (session && stateRef.current) setState(await loadCloudState(session.workspaceId, stateRef.current)); };

   if (mode === 'loading' && isSupabaseConfigured && !session) {
    return (
      <AuthPanel
        configured
        needsWorkspace={needsWorkspace}
        loading={authLoading}
        error={authError}
        onSignIn={async (e, p) => {
          setAuthLoading(true);
          setAuthError(null);
          try {
            await signInWithEmail(e, p);
            const s = await getSessionWorkspace();
            if (s) {
              setSession(s);
              setState(await loadCloudState(s.workspaceId, loadState()));
              setMode('cloud');
            } else {
              setNeedsWorkspace(true);
            }
          } catch (err: any) {
            setAuthError(err.message || 'Sign in failed');
          } finally {
            setAuthLoading(false);
          }
        }}
        onSignUp={async (e, p) => {
          setAuthLoading(true);
          setAuthError(null);
          try {
            await signUpWithEmail(e, p);
            setAuthError('Check your email to confirm signup, then sign in.');
          } catch (err: any) {
            setAuthError(err.message || 'Sign up failed');
          } finally {
            setAuthLoading(false);
          }
        }}
        onMagicLink={async (e) => {
          setAuthLoading(true);
          setAuthError(null);
          try {
            await signInWithMagicLink(e);
            setAuthError('Magic link sent. Check your email.');
          } catch (err: any) {
            setAuthError(err.message || 'Failed to send magic link');
          } finally {
            setAuthLoading(false);
          }
        }}
        onCreateWorkspace={async (name) => {
          setAuthLoading(true);
          setAuthError(null);
          try {
            const s = await createWorkspace(name);
            setSession(s);
            setNeedsWorkspace(false);
            setState(await loadCloudState(s.workspaceId, loadState()));
            setMode('cloud');
          } catch (err: any) {
            setAuthError(err.message || 'Failed to create workspace');
          } finally {
            setAuthLoading(false);
          }
        }}
 onJoinWorkspace={async (code) => {
          setAuthLoading(true);
          setAuthError(null);
          try {
            await joinWorkspaceByCode(code);
            const s = await getSessionWorkspace();
            if (s) {
              setSession(s);
              setNeedsWorkspace(false);
              setState(await loadCloudState(s.workspaceId, loadState()));
              setMode('cloud');
            }
          } catch (err: any) {
            setAuthError(err.message || 'Failed to join workspace');
          } finally {
            setAuthLoading(false);
          }
        }}
        onDemo={() => {
          setState(loadState());
          setMode('demo');
        }}
      />
    );
  }


  if (!state || !current) return <div className="min-h-screen bg-zinc-950 text-zinc-400 flex items-center justify-center">Loading BioVault...</div>;
  const { freezer: currentFreezer, rack: currentRack, box: currentBox } = current;
  const update = (fn: (s: AppState) => AppState) => setState(prev => (prev ? fn(prev) : prev));

  const persistSample = async (boxId: string, coord: string, sample: Sample | null) => {
    if (mode !== 'cloud' || !session) return;
    if (sample) await upsertSample(session.workspaceId, boxId, coord, sample);
    else await deleteSampleCloud(session.workspaceId, boxId, coord);
  };

  const selectFreezer = (id: string) => update(s => { const f = s.freezers.find(x => x.id === id) ?? s.freezers[0]; const r = f.racks[0]; const b = r.boxes[0]; return { ...s, currentFreezerId: f.id, currentRackId: r.id, currentBoxId: b.id }; });
  const selectRack = (id: string) => update(s => { const f = s.freezers.find(x => x.id === s.currentFreezerId)!; const r = f.racks.find(x => x.id === id) ?? f.racks[0]; const b = r.boxes[0]; return { ...s, currentRackId: r.id, currentBoxId: b.id }; });
  const selectBox = (id: string) => update(s => ({ ...s, currentBoxId: id }));

  const addFreezer = async () => { const name = prompt('New freezer name', `-20°C Freezer ${state.freezers.length + 1}`); if (!name) return;
    const f = createDefaultFreezer(`fz-${Date.now()}`, name.trim()); update(s => ({ ...s, freezers: [...s.freezers, f], currentFreezerId: f.id, currentRackId: f.racks[0].id, currentBoxId: f.racks[0].boxes[0].id }));
    if (mode === 'cloud' && session) { await upsertFreezer(session.workspaceId, f, state.freezers.length); await upsertRack(session.workspaceId, f.id, f.racks[0], 0); await upsertBox(session.workspaceId, f.racks[0].id, f.racks[0].boxes[0], 0); await refreshCloud(); } };
  const addRack = async () => { const name = prompt('New rack name', `Rack ${String.fromCharCode(65 + currentFreezer.racks.length)}`); if (!name) return;
    const r = createDefaultRack(`${currentFreezer.id}-rack-${Date.now()}`, name.trim()); update(s => ({ ...s, freezers: s.freezers.map(f => f.id === currentFreezer.id ? { ...f, racks: [...f.racks, r] } : f) }));
    if (mode === 'cloud' && session) { await upsertRack(session.workspaceId, currentFreezer.id, r, currentFreezer.racks.length); await upsertBox(session.workspaceId, r.id, r.boxes[0], 0); await refreshCloud(); } };
  const addBox = async () => { const name = prompt('New box name', `Box ${currentRack.boxes.length + 1}`); if (!name) return;
    const b = generateEmptyBox(`${currentRack.id}-box-${Date.now()}`, name.trim()); update(s => ({ ...s, freezers: s.freezers.map(f => f.id === currentFreezer.id ? { ...f, racks: f.racks.map(rk => rk.id === currentRack.id ? { ...rk, boxes: [...rk.boxes, b] } : rk) } : f) }));
    if (mode === 'cloud' && session) { await upsertBox(session.workspaceId, currentRack.id, b, currentRack.boxes.length); await refreshCloud(); } };

  const saveSample = async (coordinate: string, data: Partial<Sample>) => {
    let saved: Sample | null = null;
    update(s => {
      const f = s.freezers.find(x => x.id === s.currentFreezerId); const r = f?.racks.find(x => x.id === s.currentRackId); const b = r?.boxes.find(x => x.id === s.currentBoxId);
      const slot = b?.slots[coordinate]; if (!f || !r || !b || !slot) return s;
      const sampleId = slot.sampleId ?? crypto.randomUUID();
      saved = { id: sampleId, name: data.name?.trim() || 'Unnamed Sample', type: (data.type as SampleType) || 'Other', passageOrConcentration: data.passageOrConcentration?.trim() || '', volume: data.volume?.trim() || '', owner: data.owner?.trim() || '', dateStored: data.dateStored || new Date().toISOString().split('T')[0], notes: data.notes?.trim() || '' };
      return { ...s, samples: { ...s.samples, [sampleId]: saved! }, freezers: s.freezers.map(fz => fz.id === f.id ? { ...fz, racks: fz.racks.map(rk => rk.id === r.id ? { ...rk, boxes: rk.boxes.map(bx => bx.id === b.id ? { ...bx, slots: { ...bx.slots, [coordinate]: { ...slot, sampleId } } } : bx) } : rk) } : fz) };
    });
    if (saved) await persistSample(currentBox.id, coordinate, saved);
    setNotice({ type: 'ok', text: `Saved sample at ${coordinate}.` });
  };

  const deleteSample = async (coordinate: string) => {
    update(s => {
      const f = s.freezers.find(x => x.id === s.currentFreezerId); const r = f?.racks.find(x => x.id === s.currentRackId); const b = r?.boxes.find(x => x.id === s.currentBoxId);
      const slot = b?.slots[coordinate]; if (!f || !r || !b || !slot?.sampleId) return s;
      const samples = { ...s.samples }; delete samples[slot.sampleId];
      return { ...s, samples, freezers: s.freezers.map(fz => fz.id === f.id ? { ...fz, racks: fz.racks.map(rk => rk.id === r.id ? { ...rk, boxes: rk.boxes.map(bx => bx.id === b.id ? { ...bx, slots: { ...bx.slots, [coordinate]: { coordinate } } } : bx) } : rk) } : fz) };
    });
    await persistSample(currentBox.id, coordinate, null);
    setNotice({ type: 'ok', text: `Deleted sample at ${coordinate}.` });
  };

  const resolveTarget = (s: AppState, p: ParsedCommandResult) => {
    const f = s.freezers.find(x => norm(x.name).includes(norm(p.freezerName))) ?? s.freezers.find(x => x.id === s.currentFreezerId)!;
    const r = f.racks.find(x => norm(x.name).includes(norm(p.rackName))) ?? (f.id === s.currentFreezerId ? f.racks.find(x => x.id === s.currentRackId)! : f.racks[0]);
    const b = r.boxes.find(x => norm(x.name).includes(norm(p.boxName))) ?? (r.id === s.currentRackId ? r.boxes.find(x => x.id === s.currentBoxId)! : r.boxes[0]);
    return { f, r, b };
  };

  const applyParsed = async (parsed: ParsedCommandResult, command: string) => {
    const cloudOps: Promise<void>[] = [];
    update(s => {
      const { f, r, b } = resolveTarget(s, parsed);
      const slots = { ...b.slots }; const samples = { ...s.samples };
      const action = parsed.action || 'add';
      if (action === 'remove') {
        const coord = (parsed.slotStart || '').toUpperCase(); const sid = slots[coord]?.sampleId;
        if (!sid) { setNotice({ type: 'warn', text: `No sample found at ${coord}.` }); return s; }
        delete samples[sid]; slots[coord] = { coordinate: coord }; cloudOps.push(persistSample(b.id, coord, null));
        setNotice({ type: 'ok', text: `Removed sample from ${coord}.` });
      } else if (action === 'move') {
        const from = (parsed.slotStart || '').toUpperCase(); const to = (parsed.slotEnd || '').toUpperCase(); const sid = slots[from]?.sampleId;
        if (!sid) { setNotice({ type: 'warn', text: `No sample to move at ${from}.` }); return s; }
        if (slots[to]?.sampleId) { setNotice({ type: 'warn', text: `Target ${to} occupied. Move cancelled.` }); return s; }
        slots[to] = { coordinate: to, sampleId: sid }; slots[from] = { coordinate: from };
        cloudOps.push(persistSample(b.id, to, samples[sid])); cloudOps.push(persistSample(b.id, from, null));
        setNotice({ type: 'ok', text: `Moved sample ${from} → ${to}.` });
      } else {
        const start = (parsed.slotStart || 'A1').toUpperCase(); const end = (parsed.slotEnd || start).toUpperCase();
        const targets = expandRange(start, end).slice(0, Math.max(1, parsed.count || 1));
        const skipped: string[] = []; let placed = 0;
        targets.forEach(coord => {
          if (slots[coord]?.sampleId) { skipped.push(coord); return; }
          const id = crypto.randomUUID();
          const sample: Sample = { id, name: parsed.sampleName || 'Unnamed Sample', type: (parsed.sampleType as SampleType) || inferSampleType(parsed.sampleName || ''), passageOrConcentration: parsed.passageOrConcentration || '', volume: '', owner: parsed.owner || '', dateStored: new Date().toISOString().split('T')[0], notes: parsed.notes || `Added via NLP: "${command}"` };
          samples[id] = sample; slots[coord] = { coordinate: coord, sampleId: id }; placed++; cloudOps.push(persistSample(b.id, coord, sample));
        });
        setNotice(skipped.length ? { type: 'warn', text: `Placed ${placed}. Skipped occupied: ${skipped.join(', ')}` } : { type: 'ok', text: `Placed ${placed} vial(s).` });
      }
      return { ...s, currentFreezerId: f.id, currentRackId: r.id, currentBoxId: b.id, samples, freezers: s.freezers.map(fz => fz.id === f.id ? { ...fz, racks: fz.racks.map(rk => rk.id === r.id ? { ...rk, boxes: rk.boxes.map(bx => bx.id === b.id ? { ...bx, slots } : bx) } : rk) } : fz) };
    });
    await Promise.all(cloudOps);
  };

  const handleNlp = async (command: string) => {
    setIsProcessing(true);
    try {
      const res = await fetch('/api/parse-sample', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: command }) });
      const data = await res.json();
      const parsed = data?.parsed as ParsedCommandResult | null;
      if (!parsed) { setNotice({ type: 'warn', text: 'Could not parse command.' }); return; }
      await applyParsed(parsed, command);
    } catch {
      const parsed = parseNaturalLanguage(command);
      if (!parsed) setNotice({ type: 'warn', text: 'Could not parse command.' }); else await applyParsed(parsed, command);
    } finally { setIsProcessing(false); }
  };

  const handleImport = (rows: { coordinate: string; sample: Partial<Sample> }[]) => {
    let imported = 0; const skipped: string[] = []; const ops: Promise<void>[] = [];
    update(s => {
      const f = s.freezers.find(x => x.id === s.currentFreezerId); const r = f?.racks.find(x => x.id === s.currentRackId); const b = r?.boxes.find(x => x.id === s.currentBoxId);
      if (!f || !r || !b) return s;
      const samples = { ...s.samples }; const slots = { ...b.slots };
      for (const row of rows) {
        const coord = row.coordinate;
        if (!slots[coord] || slots[coord].sampleId) { skipped.push(coord || '?'); continue; }
        const id = crypto.randomUUID();
        const sample: Sample = { id, name: row.sample.name?.trim() || 'Unnamed Sample', type: (row.sample.type as SampleType) || 'Other', passageOrConcentration: row.sample.passageOrConcentration || '', volume: row.sample.volume || '', owner: row.sample.owner || '', dateStored: row.sample.dateStored || new Date().toISOString().split('T')[0], notes: row.sample.notes || '' };
        samples[id] = sample; slots[coord] = { coordinate: coord, sampleId: id }; imported++; ops.push(persistSample(b.id, coord, sample));
      }
      return { ...s, samples, freezers: s.freezers.map(fz => fz.id === f.id ? { ...fz, racks: fz.racks.map(rk => rk.id === r.id ? { ...rk, boxes: rk.boxes.map(bx => bx.id === b.id ? { ...bx, slots } : bx) } : rk) } : fz) };
    });
    void Promise.all(ops);
    setNotice({ type: skipped.length ? 'warn' : 'ok', text: `Imported ${imported}. ${skipped.length ? `Skipped: ${skipped.join(', ')}` : ''}`.trim() });
    return { imported, skipped };
  };

  const handleExport = () => {
    const headers = ['Coordinate', 'Sample Name', 'Type', 'Passage/Concentration', 'Volume', 'Owner', 'Date Stored', 'Notes'];
    const rows = ROWS.flatMap(rw => COLS.map(c => { const coord = `${rw}${c}`; const sample = currentBox.slots[coord]?.sampleId ? state.samples[currentBox.slots[coord].sampleId!] : undefined; return [coord, sample?.name ?? '', sample?.type ?? '', sample?.passageOrConcentration ?? '', sample?.volume ?? '', sample?.owner ?? '', sample?.dateStored ?? '', sample?.notes ?? ''].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','); }));
    downloadCsv(`${currentFreezer.name}_${currentRack.name}_${currentBox.name}`.replace(/\s+/g, '_').toLowerCase() + '_export.csv', [headers.join(','), ...rows].join('\n'));
    setNotice({ type: 'ok', text: `Exported ${currentBox.name}.` });
  };

  const handleSignOut = async () => { await signOut(); setSession(null); setMode('loading'); setState(loadState()); };
  const enterDemo = () => { setMode('demo'); setSession(null); setState(loadState()); setNotice({ type: 'ok', text: 'Demo / Offline mode enabled. Data stays in this browser.' }); };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-white">Freezer Dashboard</h2>
              <p className="text-zinc-500 text-sm">Organize by Freezer → Rack → Box. {mode === 'cloud' ? `Cloud sync on${session ? ` (${session.workspaceName})` : ''}` : 'Demo / Offline mode (local browser storage)'}.</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              {isSupabaseConfigured && mode === 'demo' && <button onClick={() => { setMode('loading'); setSession(null); }} className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm">Cloud Sign In</button>}
              {mode === 'cloud' && <button onClick={handleSignOut} className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm">Sign Out</button>}
              {mode === 'cloud' && <button onClick={enterDemo} className="px-3 py-2 rounded-lg border border-zinc-700 hover:bg-zinc-800 text-sm">Demo / Offline</button>}
              {mode === 'cloud' && session && <div className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-400">Lab Code: <span className="font-mono text-zinc-200">{session.labCode}</span></div>}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3"><label className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">Freezer</label><div className="flex gap-2 mt-1"><select value={state.currentFreezerId} onChange={e => selectFreezer(e.target.value)} className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm">{state.freezers.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}</select><button onClick={addFreezer} className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm">+</button></div></div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3"><label className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">Rack / Shelf</label><div className="flex gap-2 mt-1"><select value={state.currentRackId} onChange={e => selectRack(e.target.value)} className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm">{currentFreezer.racks.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select><button onClick={addRack} className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm">+</button></div></div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3"><label className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">Box</label><div className="flex gap-2 mt-1"><select value={state.currentBoxId} onChange={e => selectBox(e.target.value)} className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm">{currentRack.boxes.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select><button onClick={addBox} className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm">+</button></div></div>
          </div>
        </div>

        <NaturalLanguageBar onExecute={handleNlp} isProcessing={isProcessing} />
        {notice && <div className={`rounded-lg px-4 py-3 text-sm border ${notice.type === 'ok' ? 'bg-emerald-950/30 border-emerald-900/50 text-emerald-300' : 'bg-amber-950/30 border-amber-900/50 text-amber-300'}`}>{notice.text}</div>}
        <BoxStats box={currentBox} samples={state.samples} />
        <FilterBar searchQuery={state.searchQuery} onSearchChange={(q) => update(s => ({ ...s, searchQuery: q }))} filterType={state.filterType} onFilterChange={(t) => update(s => ({ ...s, filterType: t }))} onImportClick={() => setShowImport(true)} onExportClick={handleExport} />
        <div className="overflow-x-auto"><div className="min-w-[720px]"><FreezerGrid box={currentBox} samples={state.samples} searchQuery={state.searchQuery} filterType={state.filterType} onSlotClick={setSelectedCoord} /></div></div>
      </main>
      <SampleModal isOpen={!!selectedCoord} onClose={() => setSelectedCoord(null)} coordinate={selectedCoord ?? 'A1'} sample={selectedCoord && currentBox.slots[selectedCoord]?.sampleId ? state.samples[currentBox.slots[selectedCoord].sampleId!] : undefined} onSave={saveSample} onDelete={deleteSample} />
      <CsvImportModal isOpen={showImport} onClose={() => setShowImport(false)} onImport={handleImport} />
    </div>
  );
}
