
import React from 'react';

export const COLORS = {
  bg: '#020617',
  surface: '#0f172a',
  primary: '#22d3ee', // cyan-400
  secondary: '#34d399', // emerald-400
  danger: '#f43f5e', // rose-500
  warning: '#fbbf24', // amber-400
  text: '#94a3b8',
  textBright: '#f8fafc',
};

export const INITIAL_LOGS = [
  { id: '1', timestamp: '12:00:01', module: 'KERNEL', message: 'Connector AI Boot Sequence Initiated', type: 'info' },
  { id: '2', timestamp: '12:00:02', module: 'EVO', message: 'Evolution Engine: v4.2.1 initialized', type: 'success' },
  { id: '3', timestamp: '12:00:05', module: 'VISION', message: 'Camera stream synchronized', type: 'success' },
];

export const TOOL_LIST = [
  { id: 'scraper', name: 'Web Scraper' },
  { id: 'terminal', name: 'SSH Tunnel' },
  { id: 'vision', name: 'Pattern Recog' },
  { id: 'voice', name: 'Audio Synth' },
  { id: 'net', name: 'Global Mesh' },
  { id: 'crypto', name: 'Vault-K' },
];
