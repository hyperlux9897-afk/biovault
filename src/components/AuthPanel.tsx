'use client';

import { useState } from 'react';
import { Cloud, LogIn, UserPlus, KeyRound, Mail, FlaskConical } from 'lucide-react';

interface Props {
  configured: boolean;
  loading?: boolean;
  error?: string | null;
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<void>;
  onMagicLink: (email: string) => Promise<void>;
  onCreateWorkspace: (name: string) => Promise<void>;
  onJoinWorkspace: (code: string) => Promise<void>;
  onDemo: () => void;
  needsWorkspace?: boolean;
}

export default function AuthPanel({ configured, loading, error, onSignIn, onSignUp, onMagicLink, onCreateWorkspace, onJoinWorkspace, onDemo, needsWorkspace }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [workspaceName, setWorkspaceName] = useState('My Lab');
  const [labCode, setLabCode] = useState('');

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-600/20 text-indigo-300 flex items-center justify-center"><Cloud className="w-6 h-6" /></div>
          <div>
            <h1 className="text-2xl font-bold">BioVault Cloud</h1>
            <p className="text-sm text-zinc-500">Sync freezer data across devices with Supabase.</p>
          </div>
        </div>

        {!configured && (
          <div className="text-sm bg-amber-950/30 border border-amber-900/50 text-amber-300 rounded-lg p-3">
            Supabase env vars missing. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to enable cloud sync.
          </div>
        )}

        {configured && !needsWorkspace && (
          <>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase">Email</label>
              <input value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5" placeholder="you@lab.org" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5" placeholder="Password (for email/password auth)" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button disabled={loading || !email || !password} onClick={() => onSignIn(email, password)} className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-sm font-medium flex items-center justify-center gap-2"><LogIn className="w-4 h-4" />Sign In</button>
              <button disabled={loading || !email || !password} onClick={() => onSignUp(email, password)} className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-sm font-medium flex items-center justify-center gap-2"><UserPlus className="w-4 h-4" />Sign Up</button>
              <button disabled={loading || !email} onClick={() => onMagicLink(email)} className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-sm font-medium flex items-center justify-center gap-2"><Mail className="w-4 h-4" />Magic Link</button>
            </div>
          </>
        )}

        {configured && needsWorkspace && (
          <>
            <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 space-y-3">
              <div className="text-sm font-medium flex items-center gap-2"><FlaskConical className="w-4 h-4 text-indigo-400" />Create a Lab Workspace</div>
              <input value={workspaceName} onChange={e => setWorkspaceName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2" placeholder="Workspace name" />
              <button disabled={loading || !workspaceName.trim()} onClick={() => onCreateWorkspace(workspaceName.trim())} className="w-full px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-sm font-medium">Create Workspace</button>
            </div>
            <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 space-y-3">
              <div className="text-sm font-medium flex items-center gap-2"><KeyRound className="w-4 h-4 text-emerald-400" />Join with Lab Code</div>
              <input value={labCode} onChange={e => setLabCode(e.target.value.toUpperCase())} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 font-mono" placeholder="LABCODE" />
              <button disabled={loading || !labCode.trim()} onClick={() => onJoinWorkspace(labCode.trim())} className="w-full px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-sm font-medium">Join Workspace</button>
            </div>
          </>
        )}

        {error && <div className="text-sm text-red-400 bg-red-950/20 border border-red-900/40 rounded-lg p-3">{error}</div>}

        <button onClick={onDemo} className="w-full px-3 py-2.5 rounded-lg border border-zinc-700 hover:bg-zinc-800 text-sm font-medium">
          Continue in Demo / Offline Mode
        </button>
      </div>
    </div>
  );
}
