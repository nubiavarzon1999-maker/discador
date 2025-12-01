// Sistema de armazenamento local para o discador
import { Contact, Call, Campaign, DialerCredentials, DialerStats } from './types';

const STORAGE_KEYS = {
  CONTACTS: 'dialer_contacts',
  CALLS: 'dialer_calls',
  CAMPAIGNS: 'dialer_campaigns',
  CREDENTIALS: 'dialer_credentials',
  CURRENT_CALL: 'dialer_current_call',
};

// Contacts
export const getContacts = (): Contact[] => {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.CONTACTS);
  return data ? JSON.parse(data) : [];
};

export const saveContact = (contact: Contact): void => {
  const contacts = getContacts();
  const index = contacts.findIndex(c => c.id === contact.id);
  if (index >= 0) {
    contacts[index] = contact;
  } else {
    contacts.push(contact);
  }
  localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
};

export const deleteContact = (id: string): void => {
  const contacts = getContacts().filter(c => c.id !== id);
  localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
};

export const importContacts = (contacts: Contact[]): void => {
  const existing = getContacts();
  const merged = [...existing, ...contacts];
  localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(merged));
};

// Calls
export const getCalls = (): Call[] => {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.CALLS);
  return data ? JSON.parse(data) : [];
};

export const saveCall = (call: Call): void => {
  const calls = getCalls();
  const index = calls.findIndex(c => c.id === call.id);
  if (index >= 0) {
    calls[index] = call;
  } else {
    calls.unshift(call); // Adiciona no início
  }
  localStorage.setItem(STORAGE_KEYS.CALLS, JSON.stringify(calls));
};

export const getCurrentCall = (): Call | null => {
  if (typeof window === 'undefined') return null;
  const data = localStorage.getItem(STORAGE_KEYS.CURRENT_CALL);
  return data ? JSON.parse(data) : null;
};

export const setCurrentCall = (call: Call | null): void => {
  if (call) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_CALL, JSON.stringify(call));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_CALL);
  }
};

// Campaigns
export const getCampaigns = (): Campaign[] => {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.CAMPAIGNS);
  return data ? JSON.parse(data) : [];
};

export const saveCampaign = (campaign: Campaign): void => {
  const campaigns = getCampaigns();
  const index = campaigns.findIndex(c => c.id === campaign.id);
  if (index >= 0) {
    campaigns[index] = campaign;
  } else {
    campaigns.push(campaign);
  }
  localStorage.setItem(STORAGE_KEYS.CAMPAIGNS, JSON.stringify(campaigns));
};

export const deleteCampaign = (id: string): void => {
  const campaigns = getCampaigns().filter(c => c.id !== id);
  localStorage.setItem(STORAGE_KEYS.CAMPAIGNS, JSON.stringify(campaigns));
};

// Credentials
export const getCredentials = (): DialerCredentials | null => {
  if (typeof window === 'undefined') return null;
  const data = localStorage.getItem(STORAGE_KEYS.CREDENTIALS);
  return data ? JSON.parse(data) : null;
};

export const saveCredentials = (credentials: DialerCredentials): void => {
  localStorage.setItem(STORAGE_KEYS.CREDENTIALS, JSON.stringify(credentials));
};

export const clearCredentials = (): void => {
  localStorage.removeItem(STORAGE_KEYS.CREDENTIALS);
};

// Stats
export const getStats = (): DialerStats => {
  const contacts = getContacts();
  const calls = getCalls();
  const campaigns = getCampaigns();

  const completedCalls = calls.filter(c => c.status === 'completed').length;
  const missedCalls = calls.filter(c => c.status === 'missed' || c.status === 'no-answer').length;
  
  const totalDuration = calls
    .filter(c => c.duration)
    .reduce((sum, c) => sum + (c.duration || 0), 0);
  
  const averageDuration = completedCalls > 0 ? totalDuration / completedCalls : 0;

  return {
    totalCalls: calls.length,
    completedCalls,
    missedCalls,
    averageDuration,
    totalContacts: contacts.length,
    activeCampaigns: campaigns.filter(c => c.status === 'active').length,
  };
};

// Utility: Generate ID
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};
