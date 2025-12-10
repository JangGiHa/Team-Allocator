import { Settings, Team, Participant } from './types';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const Api = {
  saveSettings: async (settings: Settings): Promise<void> => {
    const response = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (!response.ok) throw new Error('Failed to save settings');
  },

  getSettings: async (): Promise<Settings | null> => {
    const response = await fetch('/api/settings');
    if (!response.ok) throw new Error('Failed to get settings');
    return response.json();
  },

  addParticipant: async (data: { type: 'Solo' | 'Couple', gender?: 'Male' | 'Female', names?: string[] }): Promise<{ count: number, nextId: number }> => {
    const response = await fetch('/api/participant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to add participant');
    return response.json();
  },

  getParticipants: async (): Promise<Participant[]> => {
    const response = await fetch('/api/participants');
    if (!response.ok) throw new Error('Failed to get participants');
    return response.json();
  },

  rollback: async (): Promise<number> => {
    const response = await fetch('/api/rollback', { method: 'POST' });
    if (!response.ok) throw new Error('Failed to rollback');
    const data = await response.json();
    return data.count;
  },

  generateTeams: async (): Promise<Team[]> => {
    const response = await fetch('/api/generate-teams');
    if (!response.ok) throw new Error('Failed to generate teams');
    return response.json();
  },
};
