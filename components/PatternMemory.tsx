
import React from 'react';
import { MemoryPattern } from '../types';

const MOCK_PATTERNS: MemoryPattern[] = [
  { id: '1', label: 'Work Intensity', observation: 'Resident focuses best between 22:00-02:00.', strength: 0.92 },
  { id: '2', label: 'Context Shift', observation: 'Pauses often when code logic complexity spikes.', strength: 0.78 },
  { id: '3', label: 'Environment Preference', observation: 'Prefers low ambient light during deep work.', strength: 0.65 },
  { id: '4', label: 'Interaction Tone', observation: 'Responds best to concise, data-driven summaries.', strength: 0.88 },
];

export const PatternMemory: React.FC = () => {
  return (
    <div className="h-full flex flex-col gap-3 font-mono text-[10px]">
      <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-hide">
        {MOCK_PATTERNS.map(pattern => (
          <div key={pattern.id} className="p-2 border border-slate-800/50 bg-slate-900/30 rounded group hover:border-cyan-500/30 transition-all">
            <div className="flex justify-between items-center mb-1">
              <span className="text-cyan-400 font-bold uppercase tracking-tighter">{pattern.label}</span>
              <span className="text-[8px] text-slate-600">STRENGTH: {(pattern.strength * 100).toFixed(0)}%</span>
            </div>
            <p className="text-slate-500 italic leading-relaxed text-[9px]">"{pattern.observation}"</p>
            <div className="mt-2 w-full h-0.5 bg-slate-800 overflow-hidden">
               <div className="h-full bg-cyan-500/50 transition-all duration-1000" style={{ width: `${pattern.strength * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="pt-2 border-t border-slate-800/50">
        <div className="flex justify-between items-center text-[8px] text-slate-600 mb-2">
           <span>STORAGE: LOCAL_ID_MEMORY</span>
           <span>NODES: 14,293</span>
        </div>
        <button className="w-full py-1 text-[8px] border border-slate-800 hover:bg-slate-800 text-slate-500 transition-all rounded uppercase tracking-widest">
           Purge Pattern Cache
        </button>
      </div>
    </div>
  );
};
