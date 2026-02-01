
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { DebugDevice } from '../types';

interface DebuggerProps {
  onAction?: (action: string) => void;
}

export const Debugger: React.FC<DebuggerProps> = ({ onAction }) => {
  const [devices, setDevices] = useState<DebugDevice[]>([
    { 
      id: 'HOST-CORE', 
      name: 'CONNECTOR_MASTER_NODE', 
      os: 'Con-OS v26.5', 
      arch: 'ARM',
      connection: 'SERIAL', 
      authLevel: 'MASTER', 
      status: 'DEBUGGING', 
      capabilities: 99,
      health: { software: 98, hardware: 95, network: 100 }
    },
    { 
      id: 'NODE-02', 
      name: 'WS_SERVER_HUB', 
      os: 'Ubuntu 24.04', 
      arch: 'x86',
      connection: 'WIFI', 
      authLevel: 'ENGINEER', 
      status: 'CONNECTED', 
      capabilities: 72,
      health: { software: 64, hardware: 92, network: 45 }
    },
    { 
      id: 'MOBILE-X', 
      name: 'PIXEL_9_DEV', 
      os: 'Android 15', 
      arch: 'ARM',
      connection: 'ADB', 
      authLevel: 'DEVELOPER', 
      status: 'CONNECTED', 
      capabilities: 85,
      health: { software: 82, hardware: 79, network: 91 }
    },
  ]);

  const [masteryTrace, setMasteryTrace] = useState<string[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>('HOST-CORE');
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [isRollingBack, setIsRollingBack] = useState(false);
  
  const opInProgress = useRef(false);

  const addTrace = useCallback((msg: string) => {
    setMasteryTrace(prev => [msg, ...prev.slice(0, 15)]);
  }, []);

  const handleDeepDiagnose = useCallback((deviceId: string) => {
    if (opInProgress.current) return;
    setIsDiagnosing(true);
    opInProgress.current = true;
    setSelectedDevice(deviceId);
    addTrace(`SYSTEM: Initiating Deep Diagnosis on high-authority node ${deviceId}...`);
    if (onAction) onAction(`Deep Diagnosis started for ${deviceId}`);
    
    const steps = [
      "SCANNING: Memory segment parity check...",
      "AUDITING: Authority tokens and encryption keys...",
      "PATCHING: Hot-fixing identified kernel inefficiencies...",
      "DIAGNOSIS COMPLETE: Mastery link at 100% stability."
    ];

    steps.forEach((step, i) => {
      setTimeout(() => {
        addTrace(step);
        if (i === steps.length - 1) {
          setIsDiagnosing(false);
          opInProgress.current = false;
          if (onAction) onAction(`Deep Diagnosis complete for ${deviceId}`);
        }
      }, (i + 1) * 800);
    });
  }, [addTrace, onAction]);

  const handleRollback = useCallback((deviceId: string) => {
    if (opInProgress.current) return;
    setIsRollingBack(true);
    opInProgress.current = true;
    setSelectedDevice(deviceId);
    addTrace(`EMERGENCY: Failure in ${deviceId}. Rolling back to P0 image...`);
    if (onAction) onAction(`Emergency Rollback triggered for ${deviceId}`);
    
    const steps = [
      "FLUSHING: In-flight telemetry buffers...",
      "RESTORING: Stable BIOS/Kernel configuration...",
      "REBOOTING: Node environment...",
      "SUCCESS: Node stabilized."
    ];

    steps.forEach((step, i) => {
      setTimeout(() => {
        addTrace(step);
        if (i === steps.length - 1) {
          setIsRollingBack(false);
          opInProgress.current = false;
          if (onAction) onAction(`Emergency Rollback finalized for ${deviceId}`);
        }
      }, (i + 1) * 1000);
    });
  }, [addTrace, onAction]);

  // Autonomous Mastery Loop: Health monitoring and Auto-triggering
  useEffect(() => {
    const interval = setInterval(() => {
      setDevices(prev => {
        const updated = prev.map(d => ({
          ...d,
          health: {
            software: Math.max(0, Math.min(100, d.health.software + (Math.random() - 0.5) * 4)),
            hardware: Math.max(0, Math.min(100, d.health.hardware + (Math.random() - 0.5) * 1)),
            network: Math.max(0, Math.min(100, d.health.network + (Math.random() - 0.5) * 6)),
          }
        }));

        if (!opInProgress.current) {
          const criticalNode = updated.find(d => d.health.software < 25 || d.health.network < 20);
          if (criticalNode) {
            handleRollback(criticalNode.id);
          } 
          else if (Math.random() > 0.96) {
            const priorityNodes = updated.filter(d => d.authLevel === 'MASTER' || d.authLevel === 'ENGINEER');
            if (priorityNodes.length > 0) {
              const target = priorityNodes[Math.floor(Math.random() * priorityNodes.length)];
              handleDeepDiagnose(target.id);
            }
          }
        }

        return updated;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [handleDeepDiagnose, handleRollback]);

  const currentDev = devices.find(d => d.id === selectedDevice) || devices[0];

  return (
    <div className="h-full flex flex-col gap-3 font-mono text-[10px]">
      <div className="flex flex-col gap-2 p-3 bg-slate-900/60 border border-slate-800 rounded-lg shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-1 opacity-10 pointer-events-none select-none">
          <span className="text-[20px] font-black uppercase italic tracking-tighter">AGI_MASTER_DEBUG</span>
        </div>
        
        <div className="flex justify-between items-start z-10">
          <div className="flex flex-col">
            <span className="text-cyan-400 font-black text-[11px] tracking-tight uppercase">
              {currentDev.name} <span className="text-slate-600 font-normal">[{currentDev.arch}]</span>
            </span>
            <span className="text-[8px] text-slate-500 font-bold">{currentDev.os} // {currentDev.connection}</span>
          </div>
          <div className="flex flex-col items-end">
             <div className="flex gap-0.5">
               {['OBS', 'AST', 'DEV', 'ENG', 'MST'].map((lvl, i) => (
                 <span key={lvl} className={`px-1 text-[7px] font-black border ${i <= devices.indexOf(currentDev) + 3 ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40 shadow-[0_0_5px_rgba(34,211,238,0.2)]' : 'bg-slate-950 text-slate-800 border-slate-900'}`}>{lvl}</span>
               ))}
             </div>
             <span className="text-[7px] text-slate-700 mt-1 uppercase font-bold tracking-widest">Authority: {currentDev.authLevel}</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-1">
          {Object.entries(currentDev.health).map(([key, val]) => {
            const value = val as number;
            return (
              <div key={key} className="flex flex-col gap-1">
                <div className="flex justify-between text-[7px] text-slate-500 font-black uppercase tracking-tighter">
                  <span>{key}</span>
                  <span className={value < 40 ? 'text-rose-500' : value < 70 ? 'text-amber-400' : 'text-emerald-400'}>{value.toFixed(0)}%</span>
                </div>
                <div className="h-1 bg-slate-950 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${value < 30 ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]' : value < 70 ? 'bg-amber-400' : 'bg-cyan-500 shadow-[0_0_5px_#22d3ee]'}`}
                    style={{ width: `${value}%` }} 
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto scrollbar-hide py-0.5">
        {devices.map(dev => (
          <button 
            key={dev.id}
            onClick={() => setSelectedDevice(dev.id)}
            className={`px-3 py-1.5 border text-[8px] font-black uppercase transition-all shrink-0 rounded ${selectedDevice === dev.id ? 'bg-cyan-500 text-slate-950 border-cyan-500 shadow-lg' : 'bg-slate-900/50 text-slate-600 border-slate-800 hover:border-slate-700'}`}
          >
            {dev.id}
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col gap-2 overflow-hidden bg-slate-950/60 border border-slate-800 p-3 rounded-lg relative">
        <div className="flex justify-between items-center border-b border-slate-800 pb-2">
           <span className="text-slate-500 font-black uppercase tracking-widest text-[9px]">Mastery_Engine_Stream</span>
           <div className="flex items-center gap-1.5">
              <div className={`w-1.5 h-1.5 rounded-full ${isDiagnosing ? 'bg-emerald-500 animate-ping' : isRollingBack ? 'bg-rose-500 animate-ping' : 'bg-cyan-500'}`} />
              <span className={`text-[7px] font-black uppercase ${isDiagnosing ? 'text-emerald-500' : isRollingBack ? 'text-rose-500' : 'text-cyan-500'}`}>
                {isDiagnosing ? 'DEEP_DIAG_AUTONOMOUS' : isRollingBack ? 'ROLLBACK_ACTIVE' : 'IDLE_HEALTH_SCAN'}
              </span>
           </div>
        </div>
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-hide font-mono py-1">
          {masteryTrace.map((log, i) => (
            <div key={i} className="flex gap-2 animate-in slide-in-from-right-2 duration-300">
              <span className="text-slate-800 font-black shrink-0 tracking-tighter">
                [0x{(Math.random() * 0xFFFF | 0).toString(16).toUpperCase()}]
              </span>
              <p className={`italic leading-tight text-[9px] font-bold uppercase tracking-tight transition-colors ${log.includes('COMPLETE') || log.includes('SUCCESS') ? 'text-emerald-400' : log.includes('EMERGENCY') || log.includes('FAILURE') ? 'text-rose-500' : 'text-slate-400'}`}>
                {log}
              </p>
            </div>
          ))}
          {masteryTrace.length === 0 && <p className="text-slate-800 text-center py-8 font-black uppercase tracking-[0.5em] italic opacity-50 animate-pulse">Establishing Node Context...</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button 
          onClick={() => handleRollback(selectedDevice)}
          disabled={opInProgress.current}
          className="py-2 border border-rose-500/30 text-rose-500 text-[8px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all rounded"
        >
          Manual_Rollback
        </button>
        <button 
          onClick={() => handleDeepDiagnose(selectedDevice)}
          disabled={opInProgress.current}
          className="py-2 border border-cyan-500/30 text-cyan-400 text-[8px] font-black uppercase tracking-widest hover:bg-cyan-500 hover:text-slate-950 transition-all rounded"
        >
          Force_Deep_Diag
        </button>
      </div>
    </div>
  );
};
