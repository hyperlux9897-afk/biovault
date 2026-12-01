import { getSupabase } from './supabase';
import { AppState, Freezer, Rack, FreezerBox, Sample, SampleType } from './types';
import { COLS, ROWS, generateEmptyBox } from './storage';

export type CloudSession = { userId: string; email?: string; workspaceId: string; workspaceName: string; labCode: string };

const SAMPLE_TYPES: SampleType[] = ['Cell Line', 'Plasmid', 'Antibody', 'Enzyme', 'Other'];
const asType = (t: string): SampleType => (SAMPLE_TYPES.includes(t as SampleType) ? (t as SampleType) : 'Other');

export async function getSessionWorkspace(): Promise<CloudSession | null> {
  const sb = getSupabase(); if (!sb) return null;
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data: member } = await sb.from('workspace_members').select('workspace_id, workspaces(name,lab_code)').eq('user_id', user.id).limit(1).maybeSingle();
  const ws: any = member?.workspaces;
  if (!member?.workspace_id || !ws) return null;
  return { userId: user.id, email: user.email ?? undefined, workspaceId: member.workspace_id, workspaceName: ws.name, labCode: ws.lab_code };
}

export async function signInWithEmail(email: string, password: string) {
  const sb = getSupabase(); if (!sb) throw new Error('Supabase not configured');
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signUpWithEmail(email: string, password: string) {
  const sb = getSupabase(); if (!sb) throw new Error('Supabase not configured');
  const { error } = await sb.auth.signUp({ email, password });
  if (error) throw error;
}

export async function signInWithMagicLink(email: string) {
  const sb = getSupabase(); if (!sb) throw new Error('Supabase not configured');
  const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined } });
  if (error) throw error;
}

export async function signOut() { await getSupabase()?.auth.signOut(); }

export async function createWorkspace(name: string): Promise<CloudSession> {
  const sb = getSupabase(); if (!sb) throw new Error('Supabase not configured');
  const { data: { user } } = await sb.auth.getUser(); if (!user) throw new Error('Not signed in');
  const labCode = Math.random().toString(36).slice(2, 8).toUpperCase();
  const { data: ws, error } = await sb.from('workspaces').insert({ name, lab_code: labCode, created_by: user.id }).select().single();
  if (error) throw error;
  const { error: mErr } = await sb.from('workspace_members').insert({ workspace_id: ws.id, user_id: user.id, role: 'owner' });
  if (mErr) throw mErr;
  await seedDefaultWorkspace(ws.id);
  return { userId: user.id, email: user.email ?? undefined, workspaceId: ws.id, workspaceName: ws.name, labCode };
}

export async function joinWorkspaceByCode(code: string): Promise<void> {
  const sb = getSupabase(); if (!sb) throw new Error('Supabase not configured');
  const { error } = await sb.rpc('join_workspace_by_code', { code: code.trim().toUpperCase() });
  if (error) throw error;
}

async function seedDefaultWorkspace(workspaceId: string) {
  const sb = getSupabase(); if (!sb) return;
  const { data: freezer } = await sb.from('freezers').insert({ workspace_id: workspaceId, name: '-80°C Freezer 1', position: 0 }).select().single();
  if (!freezer) return;
  const { data: rack } = await sb.from('racks').insert({ workspace_id: workspaceId, freezer_id: freezer.id, name: 'Rack A', position: 0 }).select().single();
  if (!rack) return;
  await sb.from('boxes').insert({ workspace_id: workspaceId, rack_id: rack.id, name: 'Box 1', position: 0 });
}

export async function loadCloudState(workspaceId: string, current: AppState): Promise<AppState> {
  const sb = getSupabase(); if (!sb) return current;
  const [{ data: freezers }, { data: racks }, { data: boxes }, { data: samples }] = await Promise.all([
    sb.from('freezers').select('*').eq('workspace_id', workspaceId).order('position').order('created_at'),
    sb.from('racks').select('*').eq('workspace_id', workspaceId).order('position').order('created_at'),
    sb.from('boxes').select('*').eq('workspace_id', workspaceId).order('position').order('created_at'),
    sb.from('samples').select('*').eq('workspace_id', workspaceId),
  ]);
  const sampleMap: Record<string, Sample> = {};
  (samples || []).forEach((s: any) => { sampleMap[s.id] = { id: s.id, name: s.name, type: asType(s.type), passageOrConcentration: s.passage_or_concentration || '', volume: s.volume || '', owner: s.owner || '', dateStored: s.date_stored || '', notes: s.notes || '' }; });
  const boxesByRack: Record<string, FreezerBox[]> = {};
  (boxes || []).forEach((b: any) => {
    const box = generateEmptyBox(b.id, b.name);
    (samples || []).filter((s: any) => s.box_id === b.id).forEach((s: any) => { if (box.slots[s.coordinate]) box.slots[s.coordinate].sampleId = s.id; });
    (boxesByRack[b.rack_id] ||= []).push(box);
  });
  const racksByFreezer: Record<string, Rack[]> = {};
  (racks || []).forEach((r: any) => { (racksByFreezer[r.freezer_id] ||= []).push({ id: r.id, name: r.name, boxes: boxesByRack[r.id] || [] }); });
  const fzs: Freezer[] = (freezers || []).map((f: any) => ({ id: f.id, name: f.name, racks: racksByFreezer[f.id] || [] }));
  if (!fzs.length) return current;
  const cf = fzs.find(f => f.id === current.currentFreezerId) ?? fzs[0];
  const cr = cf.racks.find(r => r.id === current.currentRackId) ?? cf.racks[0] ?? { id: '', name: '', boxes: [] };
  const cb = cr.boxes.find(b => b.id === current.currentBoxId) ?? cr.boxes[0] ?? generateEmptyBox('empty', 'Box 1');
  return { ...current, freezers: fzs, samples: sampleMap, currentFreezerId: cf.id, currentRackId: cr.id, currentBoxId: cb.id };
}

export async function upsertFreezer(workspaceId: string, freezer: Freezer, position: number) {
  const sb = getSupabase(); if (!sb) return;
  await sb.from('freezers').upsert({ id: freezer.id, workspace_id: workspaceId, name: freezer.name, position });
}
export async function upsertRack(workspaceId: string, freezerId: string, rack: Rack, position: number) {
  const sb = getSupabase(); if (!sb) return;
  await sb.from('racks').upsert({ id: rack.id, workspace_id: workspaceId, freezer_id: freezerId, name: rack.name, position });
}
export async function upsertBox(workspaceId: string, rackId: string, box: FreezerBox, position: number) {
  const sb = getSupabase(); if (!sb) return;
  await sb.from('boxes').upsert({ id: box.id, workspace_id: workspaceId, rack_id: rackId, name: box.name, position });
}
export async function upsertSample(workspaceId: string, boxId: string, coordinate: string, sample: Sample) {
  const sb = getSupabase(); if (!sb) return;
  await sb.from('samples').upsert({ id: sample.id, workspace_id: workspaceId, box_id: boxId, coordinate, name: sample.name, type: sample.type, passage_or_concentration: sample.passageOrConcentration, volume: sample.volume, owner: sample.owner, date_stored: sample.dateStored || null, notes: sample.notes || '' }, { onConflict: 'box_id,coordinate' });
}
export async function deleteSampleCloud(workspaceId: string, boxId: string, coordinate: string) {
  const sb = getSupabase(); if (!sb) return;
  await sb.from('samples').delete().eq('workspace_id', workspaceId).eq('box_id', boxId).eq('coordinate', coordinate);
}

export function subscribeWorkspace(workspaceId: string, onChange: () => void) {
  const sb = getSupabase(); if (!sb) return () => {};
  const ch = sb.channel(`ws-${workspaceId}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'samples', filter: `workspace_id=eq.${workspaceId}` }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'boxes', filter: `workspace_id=eq.${workspaceId}` }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'racks', filter: `workspace_id=eq.${workspaceId}` }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'freezers', filter: `workspace_id=eq.${workspaceId}` }, onChange)
    .subscribe();
  return () => { sb.removeChannel(ch); };
}
