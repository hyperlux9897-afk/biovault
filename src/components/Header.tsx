import { ThermometerSnowflake, Settings, HelpCircle, User } from 'lucide-react';

export default function Header() {
  return (
    <header className="border-b border-zinc-800 bg-zinc-950/50 backdrop-blur-xl sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
            <ThermometerSnowflake className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tight">BioVault</h1>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest leading-none">Freezer Sample Tracker</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-full px-4 py-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-zinc-400 font-medium">Freezer Status: Normal</span>
          </div>
          
          <div className="flex items-center gap-1">
            <button className="p-2 hover:bg-zinc-800 rounded-full text-zinc-400 transition-colors">
              <Settings className="w-5 h-5" />
            </button>
            <button className="p-2 hover:bg-zinc-800 rounded-full text-zinc-400 transition-colors">
              <HelpCircle className="w-5 h-5" />
            </button>
            <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 ml-2">
              <User className="w-4 h-4 text-zinc-400" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
