// Tipos do sistema de discagem

export interface Contact {
  id: string;
  name: string;
  phone: string;
  email?: string;
  company?: string;
  tags?: string[];
  notes?: string;
  createdAt: string;
  lastCalled?: string;
}

export interface Call {
  id: string;
  contactId: string;
  contactName: string;
  contactPhone: string;
  startTime: string;
  endTime?: string;
  duration?: number; // em segundos
  status: 'completed' | 'missed' | 'busy' | 'no-answer' | 'in-progress';
  notes?: string;
  outcome?: 'success' | 'callback' | 'not-interested' | 'wrong-number';
  recordingUrl?: string;
}

export interface Campaign {
  id: string;
  name: string;
  description?: string;
  contactIds: string[];
  status: 'active' | 'paused' | 'completed';
  createdAt: string;
  completedCalls: number;
  totalCalls: number;
}

export interface DialerCredentials {
  provider: 'twilio' | '3cx' | 'asterisk' | 'custom';
  accountSid?: string;
  authToken?: string;
  phoneNumber?: string;
  apiUrl?: string;
  username?: string;
  password?: string;
  extension?: string;
}

export interface DialerStats {
  totalCalls: number;
  completedCalls: number;
  missedCalls: number;
  averageDuration: number;
  totalContacts: number;
  activeCampaigns: number;
}
