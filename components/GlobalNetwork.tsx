
import React, { useEffect, useState } from 'react';

export const GlobalNetwork: React.FC = () => {
  const [nodes, setNodes] = useState<{ id: string; status: string; load: number }[]>([]);
  const [activeTasks, setActiveTasks] = useState<string[]>([]);

  useEffect(() => {
    const tasks = [
      'Scraping: Neural_Architecture_Search',
      'Ingesting: Kernel_Deltas_v4',
      'Syncing: Knowledge_Graph_RAG',
      'Analyzing: CVE_Vulnerability_DB',
      'Crawling: Local_IoT_Symphony'
    ];

    const interval = setInterval(() => {
      setNodes(Array.from({ length: 4 }).map((_, i) => ({
        id: `GW_${i+1}`,
        status: Math.random() > 0.05 ? 'ONLINE' : 'SYNCING',
        load: Math.floor(Math.random() * 40) + 10
      })));
      
      if (Math.random() > 0.7) {
        setActiveTasks(prev => [tasks[Math.floor(Math.random() * tasks.length)], ...prev.slice(0, 3)]);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-full flex flex-col gap-3 font-mono text-[10px]">
      <div className="grid grid-cols-2 gap-2">
        {nodes.map(node => (
          <div key={node.id} className="p-2 bg-slate-900/40 border border-slate-800 rounded flex flex-col justify-between">
            <div className="flex justify-between items-center mb-1">
              <span className="text-slate-300 font-bold">{node.id}</span>
              <div className={`w-1 h-1 rounded-full ${node.status === 'ONLINE' ? 'bg-cyan-500 shadow-[0_0_5px_#22d3ee]' : 'bg-amber-500 animate-pulse'}`} />
            </div>
            <div className="w-full h-0.5 bg-slate-800 rounded-full overflow-hidden">
               <div className="h-full bg-cyan-500/30" style={{ width: `${node.load}%` }} />
            </div>
          </div>
        ))}
      </div>
      
      <div className="flex-1 flex flex-col gap-2 overflow-hidden">
        <span className="text-[7px] text-slate-600 font-black uppercase tracking-widest border-b border-slate-800 pb-1">Live_Ingestion_Pipe</span>
        <div className="flex-1 overflow-y-auto space-y-1.5 scrollbar-hide">
          {activeTasks.map((task, i) => (
            <div key={i} className="flex items-center gap-2 animate-in slide-in-from-top-1 duration-300">
               <div className="w-1 h-1 bg-emerald-500 rounded-full" />
               <span className="text-[8px] text-slate-400 truncate tracking-tight uppercase font-bold">{task}</span>
            </div>
          ))}
        </div>
      </div>
      
      <div className="p-2 bg-slate-950 border border-slate-800 rounded flex justify-between items-center text-[7px]">
         <span className="text-slate-600 uppercase font-black">Sync Rate</span>
         <span className="text-cyan-400 font-bold">2.4 GB/s</span>
      </div>
    </div>
  );
};
