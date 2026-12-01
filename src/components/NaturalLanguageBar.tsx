'use client';

import { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, Mic, MicOff } from 'lucide-react';

interface NaturalLanguageBarProps {
  onExecute: (command: string) => void | Promise<void>;
  isProcessing?: boolean;
}

export default function NaturalLanguageBar({ onExecute, isProcessing }: NaturalLanguageBarProps) {
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    setSpeechSupported(true);
    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = 'en-US';
    rec.onresult = (e: any) => {
      let transcript = '';
      for (let i = e.resultIndex; i < e.results.length; i++) transcript += e.results[i][0].transcript;
      setInput(transcript.trim());
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
    return () => { try { rec.abort(); } catch {} };
  }, []);

  const toggleVoice = () => {
    const rec = recognitionRef.current;
    if (!rec) return;
    if (listening) { rec.stop(); setListening(false); }
    else { setInput(''); setListening(true); try { rec.start(); } catch { setListening(false); } }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;
    await onExecute(input);
    setInput('');
  };

  return (
    <div className="w-full max-w-4xl mx-auto mb-8">
      <form onSubmit={handleSubmit} className="relative group">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <Sparkles className="w-5 h-5 text-indigo-400 group-focus-within:text-indigo-300 transition-colors" />
        </div>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Put 3 vials of HEK293 P12 in Freezer 1 Rack A Box 1 slots A1 to A3..."
          className="w-full bg-zinc-900 border-2 border-zinc-800 focus:border-indigo-500 rounded-full py-4 pl-12 pr-32 text-zinc-100 placeholder-zinc-500 outline-none transition-all shadow-xl focus:shadow-indigo-500/10"
        />
        <div className="absolute inset-y-2 right-2 flex gap-2">
          <button
            type="button"
            onClick={toggleVoice}
            disabled={!speechSupported}
            title={speechSupported ? (listening ? 'Stop recording' : 'Voice input') : 'Speech recognition not supported'}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${listening ? 'bg-red-600 text-white animate-pulse shadow-lg shadow-red-600/40' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed'}`}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <button
            type="submit"
            disabled={isProcessing}
            className="px-5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white rounded-full font-bold flex items-center justify-center transition-colors shadow-lg"
          >
            <Send className="w-4 h-4 mr-2" />
            {isProcessing ? '...' : 'Log'}
          </button>
        </div>
      </form>
      <p className="mt-2 text-center text-xs text-zinc-500">
        {listening ? <span className="text-red-400 font-medium">Listening... speak your command.</span> : <>Try: <span className="italic text-zinc-400">"Store 2 vials of pUC19 from Sarah in Rack B Box 1 at B1"</span></>}
      </p>
    </div>
  );
}
