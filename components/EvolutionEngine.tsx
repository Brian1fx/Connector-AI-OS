
import React, { useEffect, useState, useMemo } from 'react';
import { EvolutionStage } from '../types';

const STAGES: EvolutionStage[] = ['OBSERVE', 'ANALYZE', 'IMPROVE', 'TEST', 'DEPLOY', 'MONITOR'];

interface EvolutionEngineProps {
  onMutate?: (module: string, message: string, type: 'info' | 'success' | 'warning' | 'error' | 'debug') => void;
}

export const EvolutionEngine: React.FC<EvolutionEngineProps> = ({ onMutate }) => {
  const [currentStage, setCurrentStage] = useState<EvolutionStage>('OBSERVE');
  const [points, setPoints] = useState<number[]>(Array(40).fill(50));
  const [skills, setSkills] = useState([
    { name: 'Auto-Healing', progress: 92, color: 'text-emerald-400', status: 'STABLE' },
    { name: 'Self-Programming', progress: 74, color: 'text-cyan-400', status: 'BUILDING' },
    { name: 'Logic Repair', progress: 85, color: 'text-purple-400', status: 'TESTING' },
    { name: 'Device Mastery', progress: 68, color: 'text-amber-400', status: 'LEARNING' },
  ]);

  useEffect(() => {
    const cycleInterval = setInterval(() => {
      setCurrentStage(prev => {
        const nextIdx = (STAGES.indexOf(prev) + 1) % STAGES.length;
        return STAGES[nextIdx];
      });
    }, 4000);

    const waveInterval = setInterval(() => {
      setPoints(prev => {
        const jitter = currentStage === 'IMPROVE' ? 40 : 15;
        const next = [...prev.slice(1), Math.floor(Math.random() * jitter) + 30];
        return next;
      });
      
      setSkills(prev => prev.map(s => {
        const mutateRoll = Math.random();
        const increase = mutateRoll > 0.99 ? 1 : 0;
        if (increase > 0 && onMutate) {
           onMutate('EVO', `Mutation Detected: ${s.name} logic evolved (+1%)`, 'success');
        }
        return {
          ...s,
          progress: Math.min(100, s.progress + increase),
          status: increase > 0 ? 'MUTATING' : s.status
        };
      }));
    }, 150);

    return () => {
      clearInterval(cycleInterval);
      clearInterval(waveInterval);
    };
  }, [currentStage, onMutate]);

  const pathData = useMemo(() => {
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${(i * 100) / 39} ${100 - p}`).join(' ');
  }, [points]);

  return (
    <div className="space-y-4 font-mono text-xs h-full flex flex-col overflow-hidden">
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
          <span className="text-[10px] text-white font-black tracking-widest uppercase italic">Evolution Loop</span>
        </div>
        <span className="text-[8px] text-slate-600 font-bold uppercase tracking-tighter">Loop: 0x{Math.random().toString(16).slice(2,6)}</span>
      </div>

      <div className="grid grid-cols-6 gap-0.5">
        {STAGES.map(stage => (
          <div 
            key={stage} 
            className={`h-1.5 transition-all duration-500 rounded-sm ${
              currentStage === stage ? 'bg-cyan-500 shadow-[0_0_8px_#22d3ee]' : 'bg-slate-800 opacity-30'
            }`}
            title={stage}
          />
        ))}
      </div>
      <div className="text-center text-[8px] text-cyan-400 font-bold tracking-[0.3em] uppercase animate-pulse">
        STAGE: {currentStage}
      </div>
      
      <div className="h-20 border border-slate-800/50 bg-slate-950/50 rounded-lg relative overflow-hidden group">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <path 
            d={pathData} 
            fill="none" 
            stroke={currentStage === 'IMPROVE' ? '#fbbf24' : '#10b981'} 
            strokeWidth="2" 
            className="transition-all duration-150"
            strokeLinejoin="round"
          />
          <path 
            d={`${pathData} L 100 100 L 0 100 Z`} 
            fill="url(#waveGradientEvo)" 
            className="opacity-10"
          />
          <defs>
            <linearGradient id="waveGradientEvo" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      
      <div className="flex-1 space-y-3 pt-1 overflow-y-auto scrollbar-hide">
        {skills.map(skill => (
          <div key={skill.name} className="space-y-1">
            <div className="flex justify-between items-center text-[9px]">
              <div className="flex items-center gap-1.5">
                 <span className="text-slate-500 uppercase tracking-tighter">{skill.name}</span>
                 <span className="text-[7px] text-slate-700 font-bold border border-slate-800 px-1 rounded-sm uppercase">{skill.status}</span>
              </div>
              <span className={`${skill.color} font-black`}>{skill.progress}%</span>
            </div>
            <div className="w-full bg-slate-900/50 h-1 rounded-full overflow-hidden border border-slate-800/40">
              <div 
                className={`h-full transition-all duration-1000 ${skill.color.replace('text-', 'bg-')}`}
                style={{ width: `${skill.progress}%`, boxShadow: `0 0 4px currentColor` }} 
              />
            </div>
          </div>
        ))}
      </div>

      <div className="pt-2 border-t border-slate-800/50 flex items-center justify-between">
        <span className="text-[8px] text-slate-600 uppercase font-bold">Auto-Save: ACTIVE</span>
        <span className="text-[8px] text-cyan-500/50 italic animate-pulse">V_BACKUP: 1.0.34</span>
      </div>
    </div>
  );
};
