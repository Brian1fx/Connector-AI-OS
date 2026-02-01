import React, { useState, useEffect } from 'react';
import { PCBDiagram } from '../types';

export const EngineeringLab: React.FC = () => {
  const [circuits, setCircuits] = useState<PCBDiagram[]>([
    { id: '1', name: 'NEURAL_MESH_PCB', complexity: 'HIGH', status: 'OPTIMIZED', efficiency: 98.2 },
    { id: '2', name: 'SIGNAL_AMPLIFIER_X1', complexity: 'MED', status: 'SIMULATING', efficiency: 74.5 },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCircuits(prev => prev.map(c => {
        if (c.status === 'SIMULATING') {
          const nextEff = Math.min(99.9, c.efficiency + Math.random());
          return { ...c, efficiency: nextEff, status: nextEff > 95 ? 'OPTIMIZED' : 'SIMULATING' };
        }
        return c;
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-full flex flex-col gap-3 font-mono text-[10px]">
      <div className="flex justify-between items-center px-1">
        <span className="text-slate-500 font-bold uppercase tracking-tighter">Hardware_Synthesis</span>
        <span className="text-emerald-500 text-[8px] font-black">LAB_ONLINE</span>
      </div>

      {/* PCB Visualization Placeholder */}
      <div className="h-24 bg-slate-950 rounded border border-slate-800 overflow-hidden relative group">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
        <svg className="absolute inset-0 w-full h-full opacity-40" viewBox="0 0 100 100">
          <path d="M10 10 L40 10 L40 40 L70 40 L70 70 L90 70" stroke="#10b981" fill="none" strokeWidth="0.5" strokeDasharray="2,2" />
          <path d="M10 90 L30 90 L30 60 L60 60 L60 30 L90 30" stroke="#22d3ee" fill="none" strokeWidth="0.5" strokeDasharray="1,3" />
          <circle cx="40" cy="10" r="1.5" fill="#10b981" />
          <circle cx="70" cy="40" r="1.5" fill="#10b981" />
          <circle cx="30" cy="60" r="1.5" fill="#22d3ee" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-[8px] text-slate-700 uppercase font-black tracking-[0.5em] pointer-events-none group-hover:text-cyan-500 transition-colors">
          CAD_ENGINE_v4.2
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-hide">
        {circuits.map(c => (
          <div key={c.id} className="p-2 border border-slate-800/60 bg-slate-900/10 rounded flex flex-col gap-1.5 hover:border-cyan-500/30 transition-all group">
            <div className="flex justify-between items-center">
              <span className="text-white font-bold group-hover:text-cyan-400 transition-colors truncate">{c.name}</span>
              <span className={`text-[7px] font-black ${c.status === 'OPTIMIZED' ? 'text-emerald-500' : 'text-amber-500 animate-pulse'}`}>{c.status}</span>
            </div>
            <div className="flex justify-between text-[7px] text-slate-500 uppercase">
              <span>Complexity: {c.complexity}</span>
              <span>Efficiency: {c.efficiency.toFixed(1)}%</span>
            </div>
            <div className="w-full h-0.5 bg-slate-800/50 rounded-full overflow-hidden">
              <div className="h-full bg-cyan-500/50" style={{ width: `${c.efficiency}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-2">
        <button className="py-1.5 bg-slate-900 border border-slate-800 text-slate-500 hover:text-white hover:border-slate-600 text-[8px] font-black uppercase tracking-tighter transition-all">Export_Gerber</button>
        <button className="py-1.5 bg-cyan-950/20 border border-cyan-800/50 text-cyan-400 hover:bg-cyan-500 hover:text-slate-950 transition-all uppercase text-[8px] font-black tracking-tighter">Run_Simulation</button>
      </div>
    </div>
  );
};
