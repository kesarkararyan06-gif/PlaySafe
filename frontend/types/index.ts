export type UserRole = 'parent' | 'teen' | 'kid';
export type RiskLevel = 'SAFE' | 'SUSPICIOUS' | 'DANGEROUS';

export interface User {
  id: string;
  role: UserRole;
  age?: number;
  parent_name: string;
  parent_phone: string;
  created_at: string;
}

export interface GameMonitoringSettings {
  id: string;
  user_id: string;
  monitor_roblox: boolean;
  monitor_minecraft: boolean;
  updated_at: string;
}

export interface ChatMessage {
  sender: 'child' | 'other';
  text: string;
  timestamp?: string;
}

export interface AIClassifierResponse {
  label: RiskLevel;
  confidence: number;
  reason: string;
}

export interface ChatAnalysisResponse {
  analysis: AIClassifierResponse;
  should_alert: boolean;
  alert_id?: string;
}

export interface Alert {
  id: string;
  user_id: string;
  game: string;
  risk_level: RiskLevel;
  message: string;
  details: string;
  read: boolean;
  created_at: string;
}

export interface BlockedUser {
  id: string;
  user_id: string;
  game: string;
  blocked_username: string;
  reason: string;
  blocked_at: string;
}
