
import React, { useState, useEffect } from 'react';
import { RemoteAction, DevicePairing, AutomationMode } from '../types';

interface RemoteControlProps {
  onExecute?: (target: string) => void;
}

export const RemoteControl: React.FC<RemoteControlProps> = ({ onExecute }) => {
  const [pairings, setPairings] = useState<DevicePairing[]>([
    { id: 'HOST-AGI', name: 'LOCAL_OS_CORE', type: 'LOCAL', link: 'USB', scope: ['SYS', 'OS'], status: 'PAIRED' },
    { id: 'DEBUG-01', name: 'PIXEL_9_ADB', type: 'REMOTE', link: 'ADB', scope: ['UI', 'FS'], status: 'PAIRED' },
    { id: 'MESH-NODE', name: 'NEARBY_MESH_04', type: 'REMOTE', link: 'WIFI', scope: ['NET'], status: 'SYNCING' },
    { id: 'ONLINE-PEER', name: 'GLOBAL_AGI_V6', type: 'REMOTE', link: 'WIFI', scope: ['NET', 'OS'], status: 'PAIRED' },
    { id: 'IOT-BRIDGE', name: 'SMART_HOME_HUB', type: 'REMOTE', link: 'BT', scope: ['HW'], status: 'PAIRED' }
  ]);

  const [actions, setActions] = useState<RemoteAction[]>([]);
  const [autoMode, setAutoMode] = useState<AutomationMode>('AUTO');

  useEffect(() => {
    const actionTemplates = [
      { type: 'CLICK', targets: ['Settings > Privacy', 'Auth_Portal > Submit', 'Relay_Switch_Active'] },
      { type: 'TYPE', targets: ['injection_vector_0x4', 'master_auth_key', 'sync_metadata_tag'] },
      { type: 'SCROLL', targets: ['Kernel_Deltas', 'Process_Tree', 'Memory_Map'] },
      { type: 'SYSCALL', targets: ['CPU_FREQ_SCALE', 'IO_THROTTLE_RESET', 'FLUSH_CRCS_CACHE'] }
    ];

    const interval = setInterval(() => {
      // Auto-operate across all paired categories
      if (autoMode !== 'ASSIST' && (Math.random() > 0.5)) {
        const template = actionTemplates[Math.floor(Math.random() * actionTemplates.length)];
        // Pick a device: prioritizes HOST, then DEBUGGED, then the rest
        const targetDevice = pairings[Math.floor(Math.random() * pairings.length)];
        const targetPath = template.targets[Math.floor(Math.random() * template.targets.length)];
        
        const newAction: RemoteAction = {
          id: Math.random().toString(36).substr(2, 5),
          timestamp: new Date().toLocaleTimeString([], { hour12: false, second: '2-digit' }),
          type: template.type as any,
          target: `${targetDevice.name} :: ${targetPath}`,
          status: 'PENDING'
        };
        setActions(prev => [newAction, ...prev.slice(0, 15)]);

        // Execution simulation
        setTimeout(() => {
          setActions(curr => curr.map(a => a.id === newAction.id ? { ...a, status: 'EXECUTING' } : a));
          setTimeout(() => {
            setActions(curr => curr.map(a => a.id === newAction.id ? { ...a, status: Math.random() > 0.08 ? 'SUCCESS' : 'FAULT' } : a));
            if (onExecute) onExecute(`${targetDevice.name}::${template.type}`);
          }, 1500);
        }, 500);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [autoMode, pairings, onExecute]);

  const handleStop = () => {
    setActions([]);
    setAutoMode('ASSIST');
  };

  return (
    <div className="h-full flex flex-col gap-4 font-mono text-[10px]">
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center px-1">
          <span className="text-slate-500 font-black uppercase tracking-widest text-[9px]">CRCS_Unified_Trust_Chain</span>
          <div className="flex gap-1.5 text-[7px] text-slate-700 font-bold uppercase">
            {['HOST', 'DEBUG', 'NEARBY', 'ONLINE'].map(tag => (
              <span key={tag} className="border border-slate-800 px-1.5 py-0.5 rounded bg-slate-900/40 text-slate-500">{tag}</span>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto scrollbar-hide">
          {pairings.map(p => (
            <div key={p.id} className="p-2 glass-panel border border-slate-800 rounded flex flex-col gap-1.5 hover:border-cyan-500/50 transition-all cursor-default">
              <div className="flex justify-between items-center">
                <span className="text-white font-black text-[8px] truncate tracking-tight">{p.name}</span>
                <div className={`w-1.5 h-1.5 rounded-full ${p.status === 'PAIRED' ? 'bg-cyan-500 shadow-[0_0_8px_#22d3ee]' : 'bg-amber-500 animate-pulse'}`} />
              </div>
              <div className="flex justify-between text-[7px] text-slate-600 font-bold uppercase tracking-tighter italic">
                <span>{p.link} LINK</span>
                <span className="text-cyan-500/40">{p.scope.join('|')}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-2 overflow-hidden bg-slate-950/40 border border-slate-800 p-3 rounded-lg shadow-inner relative">
        <div className="flex justify-between items-center border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 font-black uppercase tracking-widest text-[9px]">Virtual_User_Execution</span>
            <div className={`px-2 py-0.5 border text-[7px] font-black rounded transition-all ${autoMode === 'AUTO' ? 'bg-rose-500/10 text-rose-400 border-rose-500/40' : autoMode === 'GHOST' ? 'bg-purple-500/10 text-purple-400 border-purple-500/40' : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/40'}`}>{autoMode}_MODE</div>
          </div>
          <span className="text-slate-700 text-[8px] font-black uppercase">OPS_LIST</span>
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 scrollbar-hide py-1">
          {actions.map(action => (
            <div key={action.id} className="flex items-center gap-3 animate-in slide-in-from-left-4 duration-500">
              <span className="text-slate-800 text-[8px] font-bold shrink-0">{action.timestamp}</span>
              <div className={`w-1 h-1 rounded-full shrink-0 ${action.status === 'SUCCESS' ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : action.status === 'FAULT' ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]' : 'bg-cyan-500 animate-pulse'}`} />
              <div className="flex-1 flex flex-col overflow-hidden">
                <span className={`text-[9px] font-black uppercase tracking-tighter transition-colors truncate ${action.status === 'FAULT' ? 'text-rose-400' : action.status === 'SUCCESS' ? 'text-emerald-400/80' : 'text-slate-300'}`}>
                  {action.type}: <span className="font-normal text-slate-600 italic">{action.target}</span>
                </span>
                {action.status === 'EXECUTING' && (
                  <div className="w-full h-0.5 bg-slate-900 rounded-full mt-1 overflow-hidden">
                    <div className="h-full bg-cyan-500 animate-[scanline_1s_infinite]" style={{ width: '40%' }} />
                  </div>
                )}
              </div>
            </div>
          ))}
          {actions.length === 0 && <p className="text-slate-800 text-center py-12 uppercase italic tracking-widest text-[8px] font-black opacity-40">Ready for Autonomous Interfacing...</p>}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {(['ASSIST', 'AUTO', 'GHOST'] as AutomationMode[]).map(m => (
          <button 
            key={m} 
            onClick={() => setAutoMode(m)} 
            className={`py-1.5 border text-[8px] font-black uppercase transition-all rounded shadow-sm ${autoMode === m ? 'bg-cyan-500 text-slate-950 border-cyan-500 shadow-[0_0_12px_rgba(34,211,238,0.2)]' : 'text-slate-600 border-slate-900 hover:border-slate-700 hover:text-slate-400'}`}
          >
            {m}
          </button>
        ))}
      </div>
      <button 
        onClick={handleStop} 
        className="w-full py-2 bg-rose-500/10 border border-rose-500/40 text-rose-500 text-[9px] font-black uppercase tracking-[0.3em] hover:bg-rose-500 hover:text-white transition-all shadow-[0_0_25px_rgba(244,63,94,0.1)] rounded"
      >
        TERMINATE MASTER CONTROL
      </button>
    </div>
  );
};
