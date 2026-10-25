export interface Country {
  name: string;
  code: string;
  dialCode: string;
  flag: string;
  format: string;
}

export interface SecurityAuditResult {
  rule1Valid: boolean; // Exact 6-digit code transcription in bold *XXXXXX*
  rule2Valid: boolean; // Zero internal architectural leaks (no supabase, database, tokens)
  rule3Valid: boolean; // Direct, to-the-point greeting
  rule4Valid: boolean; // Subtle security warning included
  rule5Valid: boolean; // Concise for WhatsApp floating notification (< 180 chars)
  allPassed: boolean;
  score: number; // 0 - 100
  details: {
    rule1: string;
    rule2: string;
    rule3: string;
    rule4: string;
    rule5: string;
  };
  forbiddenWordsFound: string[];
  charCount: number;
}

export interface DispatchedLog {
  id: string;
  timestamp: string;
  phone: string;
  maskedPhone: string;
  code: string;
  webName: string;
  userName?: string;
  message: string;
  status: 'sent' | 'simulated' | 'failed';
  source: 'template' | 'ai' | 'manual';
}

export interface MessageTemplate {
  id: string;
  title: string;
  description: string;
  category: 'direct' | 'lockscreen' | 'friendly' | 'security' | 'expiry';
  build: (webName: string, code: string, userName?: string, expiryMinutes?: number) => string;
}

export type WhatsAppSessionStatus = 'disconnected' | 'generating_qr' | 'qr_ready' | 'connecting' | 'connected' | 'error';

export interface WhatsAppSession {
  status: WhatsAppSessionStatus;
  qrDataUrl?: string;
  pairingCode?: string;
  qrExpiresAt?: number;
  connectedPhone?: string;
  connectedName?: string;
  isBusiness: boolean;
  batteryLevel?: number;
  platform?: string;
  linkedAt?: string;
}

export interface AntiBanSettings {
  minDelaySeconds: number; // 3 to 8 seconds random delay
  maxDelaySeconds: number;
  simulateTyping: boolean; // "composing" presence
  typingDurationSeconds: number;
  dedicatedSimConfirmed: boolean; // SIM exclusive confirmed (not personal)
  warmupDays: number; // 1 to 30 days
  dailySentCount: number;
  hourlySentCount: number;
  maxDailyWarmupLimit: number;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface DispatchProgress {
  stage: 'idle' | 'humanizing_delay' | 'simulating_typing' | 'transmitting' | 'completed' | 'error';
  currentDelayMs: number;
  typingDelayMs: number;
  message: string;
}

