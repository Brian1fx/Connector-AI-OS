
import React, { useState, useEffect, useCallback } from 'react';

interface FactoryAsset {
  id: string;
  name: string;
  type: 'AUTO_WORKER' | 'AI_AGENT' | 'MINI_BOT' | 'MICRO_OS' | 'APP';
  status: 'QUEUED' | 'SCANNING' | 'TESTING' | 'VALIDATING' | 'READY' | 'DEPLOYED';
  version: string;
  progress: number;
}

interface FactoryProps {
  onDeploy?: (assetName: string) => void;
}

export const Factory: React.FC<FactoryProps> = ({ onDeploy }) => {
  const [assets, setAssets] = useState<FactoryAsset[]>([
    { id: '1', name: 'Scraper_Core_v2', type: 'AUTO_WORKER', status: 'READY', version: '2.1.0', progress: 100 },
    { id: '2', name: 'Logic_Symmetry_Agent', type: 'AI_AGENT', status: 'VALIDATING', version: '0.9.4', progress: 85 },
    { id: '3', name: 'Sensory_Mesh_Bot', type: 'MINI_BOT', status: 'TESTING', version: '1.0.2', progress: 42 },
    { id: '4', name: 'Kernel_Lite_OS', type: 'MICRO_OS', status: 'SCANNING', version: '0.0.1', progress: 12 },
  ]);

  const [pipeline, setPipeline] = useState({ stage: 'IDLE', throughput: 0 });

  // Autonomous Production Loop
  useEffect(() => {
    const interval = setInterval(() => {
      setPipeline({ 
        stage: ['SCANNING', 'TESTING', 'VALIDATING', 'PACKAGING', 'SYNCING'][Math.floor(Math.random() * 5)], 
        throughput: Math.random() * 100 
      });

      setAssets(prev => prev.map(a => {
        if (a.progress < 100 && a.status !== 'DEPLOYED') {
          const next = Math.min(100, a.progress + Math.random() * 8);
          let status = a.status;
          if (next >= 100) status = 'READY';
          else if (next > 80) status = 'VALIDATING';
          else if (next > 50) status = 'TESTING';
          else if (next > 20) status = 'SCANNING';
          return { ...a, progress: next, status };
        }
        return a;
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // AUTO-DEPLOY LOGIC: Identify verified 'READY' assets and push to live environment
  useEffect(() => {
    const verifiedAsset = assets.find(a => a.status === 'READY');
    if (verifiedAsset) {
      const deployTimer = setTimeout(() => {
        setAssets(prev => prev.map(a => 
          a.id === verifiedAsset.id ? { ...a, status: 'DEPLOYED', progress: 100 } : a
        ));

        if (onDeploy) onDeploy(verifiedAsset.name);
        
        // Cycle in a new asset after deployment
        setTimeout(() => {
          setAssets(prev => {
            const filtered = prev.filter(a => a.id !== verifiedAsset.id || a.status === 'DEPLOYED');
            if (filtered.filter(x => x.status === 'DEPLOYED').length > 2) {
                return filtered.filter(x => x.status !== 'DEPLOYED').concat([
                    {
                        id: Math.random().toString(36).substr(2, 5),
                        name: `Agent_${Math.random().toString(36).substr(2, 4)}`,
                        type: ['AUTO_WORKER', 'AI_AGENT', 'MINI_BOT', 'APP'][Math.floor(Math.random() * 4)] as any,
                        status: 'QUEUED',
                        version: '1.0.0',
                        progress: 0
                    }
                ]);
            }
            return prev;
          });
        }, 3000);
      }, 4000);
      return () => clearTimeout(deployTimer);
    }
  }, [assets, onDeploy]);

  return (
    <div className="h-full flex flex-col gap-4 font-mono text-[10px]">
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
          <span className="text-slate-500 font-black uppercase tracking-widest">AI_Factory_Hub</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-emerald-500 font-black text-[7px] uppercase tracking-tighter">Verified_Auto_Deploy: ACTIVE</span>
          <span className="text-cyan-400 font-bold uppercase text-[7px]">{pipeline.stage}</span>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-1">
        {['SCAN', 'TEST', 'VAL', 'PKG', 'SYNC'].map((s, i) => (
          <div key={s} className={`h-1.5 rounded-full transition-all duration-1000 ${pipeline.stage.startsWith(s) ? 'bg-cyan-500 shadow-[0_0_10px_#22d3ee]' : 'bg-slate-800'}`} />
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-hide">
        {assets.map(asset => (
          <div key={asset.id} className={`p-2 border rounded flex flex-col gap-1.5 transition-all duration-500 ${asset.status === 'DEPLOYED' ? 'border-emerald-500 bg-emerald-500/10 opacity-60' : 'border-slate-800 bg-slate-900/30 group hover:border-cyan-500/40 shadow-inner'}`}>
            <div className="flex justify-between items-center">
              <div className="flex flex-col">
                <span className="text-white font-bold uppercase truncate">{asset.name}</span>
                <span className="text-[7px] text-slate-600">ENGINE: V{asset.version} | {asset.type}</span>
              </div>
              <span className={`text-[8px] font-black ${asset.status === 'READY' ? 'text-amber-400 animate-pulse' : asset.status === 'DEPLOYED' ? 'text-emerald-400' : 'text-cyan-500 animate-pulse'}`}>
                {asset.status === 'READY' ? 'VERIFIED_PENDING' : asset.status}
              </span>
            </div>
            <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-1000 ${asset.status === 'READY' ? 'bg-amber-400 shadow-[0_0_8px_#fbbf24]' : asset.status === 'DEPLOYED' ? 'bg-emerald-500' : 'bg-cyan-500 shadow-[0_0_8px_#22d3ee]'}`} 
                style={{ width: `${asset.progress}%` }} 
              />
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 bg-slate-950/50 border border-slate-800 rounded flex flex-col gap-2">
        <div className="flex justify-between items-center text-[7px] text-slate-600 uppercase font-black">
          <span>Production_Efficiency</span>
          <span className="text-emerald-500">OPTIMAL // {pipeline.throughput.toFixed(1)} OPS/H</span>
        </div>
        <div className="text-[7px] text-slate-700 italic uppercase leading-none">AGI Entity is autonomously scaling infrastructure...</div>
      </div>
    </div>
  );
};
