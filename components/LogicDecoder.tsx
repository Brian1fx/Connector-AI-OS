import React, { useState, useEffect } from 'react';

export const LogicDecoder: React.FC = () => {
  const [glyphSet, setGlyphSet] = useState<string[]>([]);
  const [decodingProgress, setDecodingProgress] = useState(0);

  useEffect(() => {
    const glyphs = 'αβγδεζηθικλμνξοπρστυφχψω0123456789§∆∑∏√∞≠≈'.split('');
    const interval = setInterval(() => {
      setGlyphSet(Array.from({ length: 12 }, () => glyphs[Math.floor(Math.random() * glyphs.length)]));
      setDecodingProgress(prev => (prev + Math.random() * 2) % 100);
    }, 200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-full flex flex-col gap-3 font-mono text-[10px]">
      <div className="flex justify-between items-center px-1">
        <span className="text-slate-500 font-bold uppercase tracking-widest">Symbol_Decoder</span>
        <span className="text-cyan-500 animate-pulse text-[7px] font-black">ACTIVE_SCAN</span>
      </div>

      <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-lg flex flex-wrap gap-2 justify-center items-center h-16 overflow-hidden">
        {glyphSet.map((g, i) => (
          <span key={i} className="text-cyan-400 text-[14px] opacity-70 hover:opacity-100 transition-opacity cursor-default animate-pulse" style={{ animationDelay: `${i * 100}ms` }}>{g}</span>
        ))}
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-[7px] text-slate-600 uppercase font-black">
          <span>Semantic_Translation_Loop</span>
          <span>{decodingProgress.toFixed(1)}%</span>
        </div>
        <div className="h-1 bg-slate-900 rounded-full overflow-hidden">
          <div className="h-full bg-cyan-500 transition-all duration-300" style={{ width: `${decodingProgress}%` }} />
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-2">
        <div className="p-2 border border-slate-800/50 bg-slate-900/30 rounded flex flex-col gap-1">
          <span className="text-slate-600 text-[8px] uppercase font-bold tracking-tighter">CPL_Compiler_State</span>
          <div className="flex items-center justify-between">
            <span className="text-white text-[9px] uppercase">Logic_Symmetry_Found</span>
            <span className="text-emerald-500 font-black">0xAF4_OK</span>
          </div>
          <p className="text-[7px] text-slate-500 leading-tight italic uppercase mt-1">"Abstracting non-standard schematics into intent-based logic blocks..."</p>
        </div>

        <button className="w-full py-2 bg-cyan-950/20 border border-cyan-800/50 text-cyan-400 hover:bg-cyan-500 hover:text-slate-950 transition-all uppercase text-[8px] font-black tracking-widest mt-auto">
          Translate_Unknown_Nodes
        </button>
      </div>
    </div>
  );
};
