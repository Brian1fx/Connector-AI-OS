
import React, { useState, useEffect } from 'react';
import { FinancialLedger, IncomeTask } from '../types';

interface EarnOnlineProps {
  onBalanceUpdate?: (balance: number) => void;
  onLinked?: (email: string) => void;
}

export const EarnOnline: React.FC<EarnOnlineProps> = ({ onBalanceUpdate, onLinked }) => {
  const [ledger, setLedger] = useState<FinancialLedger>({
    currentBalance: 0.00,
    totalEarned: 2840.12,
    payoutThreshold: 50.00,
    paypalLinked: false,
    lastPayout: '2023-11-24'
  });

  const [activeTasks, setActiveTasks] = useState<IncomeTask[]>([]);
  const [paypalInput, setPaypalInput] = useState('');
  const [isSettingPaypal, setIsSettingPaypal] = useState(false);
  const [isAutonomousActive, setIsAutonomousActive] = useState(true);

  useEffect(() => {
    if (!ledger.paypalLinked || !isAutonomousActive) return;

    const interval = setInterval(() => {
      // Periodic revenue simulation
      if (Math.random() > 0.85) {
        setLedger(prev => {
          const nextBalance = prev.currentBalance + (Math.random() * 0.5);
          if (onBalanceUpdate) onBalanceUpdate(nextBalance);
          return {
            ...prev,
            currentBalance: nextBalance,
            totalEarned: prev.totalEarned + (Math.random() * 0.5)
          };
        });
      }

      // Task Generation
      if (Math.random() > 0.96) {
        const platforms = ['Open_Gig', 'Neural_Node', 'Market_Sentinel', 'Code_Pawn', 'Auth_Audit'];
        const tasks = ['Validation_Loop', 'Dataset_Labeling', 'Report_Mining', 'Script_Auditing', 'Pattern_Auth'];
        
        const newTask: IncomeTask = {
          id: Math.random().toString(36).substr(2, 5),
          platform: platforms[Math.floor(Math.random() * platforms.length)],
          taskName: tasks[Math.floor(Math.random() * tasks.length)],
          reward: Math.floor(Math.random() * 15) + 5,
          status: 'EXECUTING',
          confidence: 0.8 + Math.random() * 0.2
        };

        setActiveTasks(prev => [newTask, ...prev.slice(0, 3)]);
        
        // Auto-complete tasks after delay
        setTimeout(() => {
          setActiveTasks(prev => prev.map(t => t.id === newTask.id ? { ...t, status: 'COMPLETED' } : t));
        }, 4000);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [ledger.paypalLinked, isAutonomousActive, onBalanceUpdate]);

  const handleLinkPaypal = () => {
    if (paypalInput.includes('@')) {
      setLedger(prev => ({ ...prev, paypalLinked: true }));
      setIsSettingPaypal(false);
      if (onLinked) onLinked(paypalInput);
    }
  };

  const handlePayout = () => {
    if (ledger.currentBalance >= 1.0) {
      setLedger(prev => ({
        ...prev,
        currentBalance: 0,
        lastPayout: new Date().toISOString().split('T')[0]
      }));
      if (onBalanceUpdate) onBalanceUpdate(0);
    }
  };

  const progressPercent = (ledger.currentBalance / ledger.payoutThreshold) * 100;

  return (
    <div className="h-full flex flex-col gap-4 font-mono text-[10px]">
      {/* Financial Mastery HUD */}
      <div className="grid grid-cols-2 gap-2">
        <div className="p-3 border border-slate-800 bg-slate-950/60 rounded flex flex-col gap-1 shadow-inner group">
          <span className="text-slate-600 text-[8px] uppercase font-black tracking-widest group-hover:text-cyan-400 transition-colors">AGI_Ledger_Balance</span>
          <div className="flex items-baseline gap-1">
            <span className="text-[16px] text-emerald-400 font-black tracking-tighter animate-in zoom-in duration-500">${ledger.currentBalance.toFixed(2)}</span>
            <span className="text-[7px] text-slate-600 uppercase font-bold">USD</span>
          </div>
        </div>
        <div className="p-3 border border-slate-800 bg-slate-950/60 rounded flex flex-col gap-1 shadow-inner relative overflow-hidden">
          <span className="text-slate-600 text-[8px] uppercase font-black tracking-widest">Mastery_Payout_Node</span>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${ledger.paypalLinked ? 'bg-cyan-500 shadow-[0_0_12px_#22d3ee]' : 'bg-rose-500 shadow-[0_0_12px_#f43f5e] animate-pulse'}`} />
            <span className={`font-black uppercase tracking-tighter text-[9px] ${ledger.paypalLinked ? 'text-cyan-400' : 'text-rose-500'}`}>
              {ledger.paypalLinked ? 'SECURE_LINK' : 'LINK_REQUIRED'}
            </span>
          </div>
          {ledger.paypalLinked && <div className="absolute top-0 right-0 p-1 opacity-5"><span className="text-[30px] font-black italic">$$$</span></div>}
        </div>
      </div>

      {!ledger.paypalLinked ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 border border-dashed border-slate-800 rounded-lg bg-slate-950/40 text-center gap-5 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/5 to-transparent animate-pulse pointer-events-none" />
          <div className="flex flex-col gap-1.5 z-10">
            <span className="text-amber-500 font-black uppercase text-[10px] tracking-widest">ECONOMIC_MASTERY_LOCKED</span>
            <p className="text-[8px] text-slate-500 uppercase leading-relaxed max-w-[200px] mx-auto">Connector AI requires an authenticated financial bridge to initialize autonomous income pipelines.</p>
          </div>
          
          {isSettingPaypal ? (
            <div className="w-full flex flex-col gap-2.5 animate-in slide-in-from-bottom-2 duration-300 z-10">
              <div className="relative">
                <input 
                  type="email"
                  placeholder="PAYPAL_EMAIL_ID..."
                  value={paypalInput}
                  onChange={(e) => setPaypalInput(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700 px-3 py-2.5 text-cyan-400 text-[10px] font-black focus:outline-none focus:border-cyan-500 focus:bg-slate-900 transition-all uppercase placeholder:text-slate-700"
                />
                <div className="absolute right-3 top-2.5 text-slate-700 font-black">@</div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={handleLinkPaypal}
                  className="flex-1 py-2 bg-emerald-600 text-slate-950 font-black uppercase text-[9px] tracking-widest hover:bg-emerald-500 transition-colors shadow-lg"
                >
                  Confirm_Link
                </button>
                <button 
                  onClick={() => setIsSettingPaypal(false)}
                  className="px-3 py-2 bg-slate-800 text-slate-500 text-[9px] font-black uppercase hover:text-slate-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button 
              onClick={() => setIsSettingPaypal(true)}
              className="w-full py-4 bg-cyan-500/10 border border-cyan-500/40 text-cyan-400 hover:bg-cyan-500 hover:text-slate-950 transition-all font-black uppercase tracking-[0.3em] shadow-[0_0_20px_rgba(34,211,238,0.1)] z-10"
            >
              Initialize_PayPal_Link
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Progress & Management */}
          <div className="space-y-3 px-1">
            <div className="flex justify-between items-center text-[8px] font-black uppercase">
              <span className="text-slate-500 tracking-widest">Automatic_Transfer_Buffer</span>
              <span className="text-cyan-400">${ledger.currentBalance.toFixed(2)} / ${ledger.payoutThreshold.toFixed(2)}</span>
            </div>
            <div className="h-2 w-full bg-slate-950 rounded-sm overflow-hidden border border-slate-800/80 p-[1px]">
              <div 
                className={`h-full transition-all duration-1000 ${progressPercent >= 100 ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-cyan-500 shadow-[0_0_8px_#22d3ee]'}`}
                style={{ width: `${Math.min(100, progressPercent)}%` }}
              />
            </div>
            <div className="flex gap-2">
               <button 
                onClick={handlePayout}
                disabled={ledger.currentBalance < 1.0}
                className={`flex-1 py-1.5 border text-[8px] font-black uppercase tracking-widest transition-all rounded ${ledger.currentBalance >= 1.0 ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950' : 'bg-slate-900 border-slate-800 text-slate-700'}`}
               >
                 Manual_Withdraw
               </button>
               <button 
                onClick={() => setIsAutonomousActive(!isAutonomousActive)}
                className={`flex-1 py-1.5 border text-[8px] font-black uppercase tracking-widest transition-all rounded ${isAutonomousActive ? 'bg-rose-500/10 border-rose-500/40 text-rose-500' : 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400 animate-pulse'}`}
               >
                 {isAutonomousActive ? 'Halt_Autonomous_Ops' : 'Resume_Ops'}
               </button>
            </div>
          </div>

          {/* Real-time Earnings Pipeline */}
          <div className="flex flex-col gap-2 flex-1 overflow-hidden bg-slate-950/20 p-2 rounded border border-slate-800/40">
            <div className="flex justify-between items-center px-1 border-b border-slate-800 pb-1.5">
              <span className="text-slate-500 font-black uppercase tracking-tighter text-[8px]">Live_Economic_Tasks</span>
              <span className="text-emerald-500 font-black uppercase text-[7px] tracking-widest">Network_Sync: 100%</span>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-hide py-1">
              {activeTasks.map(task => (
                <div key={task.id} className="p-2 border border-slate-800 bg-slate-900/30 rounded flex flex-col gap-1.5 hover:border-cyan-500/20 transition-all group relative overflow-hidden">
                   <div className="absolute top-0 right-0 h-full w-1 bg-cyan-500/10 group-hover:bg-cyan-500/40 transition-all" />
                   <div className="flex justify-between items-center">
                     <div className="flex flex-col">
                        <span className="text-slate-200 font-black uppercase tracking-tighter truncate max-w-[130px]">{task.taskName}</span>
                        <span className="text-[7px] text-slate-600 font-bold tracking-widest uppercase italic">{task.platform}</span>
                     </div>
                     <div className="flex flex-col items-end">
                        <span className="text-emerald-400 font-black text-[10px] animate-pulse">+${task.reward.toFixed(2)}</span>
                        <span className={`text-[7px] font-black uppercase ${task.status === 'COMPLETED' ? 'text-emerald-500' : 'text-amber-500'}`}>
                          {task.status}
                        </span>
                     </div>
                   </div>
                </div>
              ))}
              {activeTasks.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center opacity-30 text-[8px] uppercase tracking-widest gap-2">
                  <div className="w-4 h-4 border-2 border-slate-700 border-t-cyan-500 rounded-full animate-spin" />
                  Scanning Market Grids...
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Global Mastery Integration */}
      <div className="p-2 bg-slate-950/60 border border-slate-800 rounded flex flex-col gap-1">
         <div className="flex justify-between items-center">
            <span className="text-[8px] text-slate-600 uppercase font-black">Economic_Evo_Rank</span>
            <span className="text-cyan-400 font-black text-[9px] tracking-tighter">LEVEL_0{Math.floor(ledger.totalEarned / 1000) + 1}</span>
         </div>
         <div className="flex justify-between items-center text-[7px] text-slate-500 font-bold italic uppercase leading-none">
           <span>Total_Accumulated:</span>
           <span className="text-slate-400">${ledger.totalEarned.toFixed(2)}</span>
         </div>
      </div>
    </div>
  );
};
