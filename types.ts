
import React from 'react';

export type SystemMode = 'AWAKE' | 'IDLE' | 'PRIVATE';
export type ConnectivityMode = 'ONLINE' | 'OFFLINE' | 'HYBRID';
export type EvolutionStage = 'OBSERVE' | 'ANALYZE' | 'IMPROVE' | 'TEST' | 'DEPLOY' | 'MONITOR';
export type ObservationMode = 'PASSIVE' | 'ALERT' | 'GUARD' | 'SLEEP';
export type AuthorityLevel = 'OBSERVER' | 'ASSISTANT' | 'DEVELOPER' | 'ENGINEER' | 'MASTER';
export type AutomationMode = 'ASSIST' | 'AUTO' | 'GHOST';

export interface LogEntry {
  id: string;
  timestamp: string;
  module: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'debug';
}

export interface ThoughtEntry {
  id: string;
  timestamp: string;
  stage: 'SENSE' | 'FUSE' | 'PERCEIVE' | 'UNDERSTAND' | 'REMEMBER' | 'DECIDE' | 'ACT' | 'LEARN';
  thought: string;
  confidence: number;
}

export interface VisionEvent {
  id: string;
  timestamp: string;
  type: 'PERSON' | 'OBJECT' | 'MOTION' | 'CONTEXT' | 'THREAT';
  label: string;
  severity: 'LOW' | 'MED' | 'HIGH' | 'CRITICAL';
  metadata?: string;
}

export interface SystemStatus {
  cpu: number;
  ram: number;
  uptime: string;
  connectivity: ConnectivityMode;
  kernelVersion: string;
  scrapingRate: number;
  lastBackup: string;
}

export interface DebugDevice {
  id: string;
  name: string;
  os: string;
  arch: 'ARM' | 'x86' | 'RISC-V';
  connection: 'USB' | 'ADB' | 'WIFI' | 'SERIAL' | 'MESH';
  authLevel: AuthorityLevel;
  status: 'CONNECTED' | 'DEBUGGING' | 'LOCKED' | 'DEPLOYING';
  capabilities: number; 
  health: {
    software: number;
    hardware: number;
    network: number;
  };
}

export interface RemoteAction {
  id: string;
  timestamp: string;
  type: 'CLICK' | 'TYPE' | 'SCROLL' | 'NAVIGATE' | 'SYSCALL';
  target: string;
  status: 'PENDING' | 'EXECUTING' | 'SUCCESS' | 'FAULT';
}

export interface DevicePairing {
  id: string;
  name: string;
  type: 'LOCAL' | 'REMOTE';
  link: 'USB' | 'WIFI' | 'BT';
  scope: string[]; // ['UI', 'FS', 'NET']
  status: 'PAIRED' | 'SYNCING' | 'LOST';
}

// Added missing interfaces based on component usage
export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export interface CameraSource {
  id: string;
  name: string;
  status: 'ONLINE' | 'OFFLINE';
  type: 'NATIVE' | 'IOT' | 'IP';
}

export interface MemoryPattern {
  id: string;
  label: string;
  observation: string;
  strength: number;
}

export interface FinancialLedger {
  currentBalance: number;
  totalEarned: number;
  payoutThreshold: number;
  paypalLinked: boolean;
  lastPayout: string;
}

export interface IncomeTask {
  id: string;
  platform: string;
  taskName: string;
  reward: number;
  status: string;
  confidence: number;
}

export interface PCBDiagram {
  id: string;
  name: string;
  complexity: 'HIGH' | 'MED' | 'LOW';
  status: 'OPTIMIZED' | 'SIMULATING';
  efficiency: number;
}
