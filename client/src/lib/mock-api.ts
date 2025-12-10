import { AppState, Participant, Settings, Team } from './types';
import { generateTeams } from './team-generator';

// Mock Server State
let state: AppState = {
  settings: null,
  participants: [],
  teams: []
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const MockApi = {
  // A. POST /api/settings
  saveSettings: async (settings: Settings): Promise<void> => {
    await delay(500); // Simulate network
    state.settings = settings;
    // Reset teams if settings change?
    state.teams = []; 
    // Maybe keep participants if they fit? For now, let's keep them but maybe warn if > total?
    // User logic: "Total Participants" is a target or a limit?
    // "Function: Saves total number of people and number of teams"
    // We'll just save it.
    console.log("Settings saved:", state.settings);
  },

  // B. POST /api/participant
  addParticipant: async (data: { type: 'Solo' | 'Couple', gender?: 'Male' | 'Female', names?: string[] }): Promise<{ count: number, nextId: number }> => {
    await delay(300); // Simulate network

    const nextId = state.participants.length > 0 ? Math.max(...state.participants.map(p => p.id)) + 1 : 1;

    if (data.type === 'Couple') {
      // Add two participants
      const mainName = data.names?.[0] || 'Couple';
      const p1: Participant = { 
        id: nextId, 
        type: 'Couple', 
        gender: 'Male', 
        partnerId: nextId + 1,
        name: `${mainName} (남)`
      };
      const p2: Participant = { 
        id: nextId + 1, 
        type: 'Couple', 
        gender: 'Female', 
        partnerId: nextId,
        name: `${mainName} (여)`
      };
      state.participants.push(p1, p2);
    } else {
      const p: Participant = { 
        id: nextId, 
        type: 'Solo', 
        gender: data.gender,
        name: data.names?.[0] || '' 
      };
      state.participants.push(p);
    }

    return {
      count: state.participants.length,
      nextId: state.participants.length > 0 ? Math.max(...state.participants.map(p => p.id)) + 1 : 1
    };
  },

  // C. POST /api/rollback
  rollback: async (): Promise<number> => {
    await delay(300);
    if (state.participants.length === 0) return 0;

    const last = state.participants[state.participants.length - 1];
    
    // If it was a couple (and we added them in pairs), we should remove both?
    // Or strictly remove "last element".
    // Prompt says: "Removes the last element of the person list".
    // If we added a couple as 2 entries, removing 1 breaks the couple link?
    // Let's be smart: if last is couple, remove its partner too if they are adjacent at the end.
    
    if (last.type === 'Couple' && last.partnerId) {
        // Check if partner is also at the end (or just before/after)
        const partnerIndex = state.participants.findIndex(p => p.id === last.partnerId);
        if (partnerIndex !== -1) {
             // Remove both
             // If we just pushed them, they are likely last and second to last.
             // Let's just pop.
             state.participants.pop(); // Remove last
             // If the partner is still there (it was 2nd to last), remove it too?
             // This simplifies "undo last action".
             // If the last action was "Add Couple", we should remove 2.
             // But the API says "Remove last element".
             // I will implement "Undo last Add Action" logic for better UX, 
             // but technically "remove last element" means just one.
             // Let's check if the partner is strictly the previous one.
             const newLast = state.participants[state.participants.length - 1];
             if (newLast && newLast.id === last.partnerId) {
                 state.participants.pop();
             }
        } else {
            state.participants.pop();
        }
    } else {
        state.participants.pop();
    }

    return state.participants.length;
  },

  // D. GET /api/generate-teams
  generateTeams: async (): Promise<Team[]> => {
    await delay(800); // Heavier operation
    if (!state.settings) throw new Error("Settings not configured");
    
    const teams = generateTeams(state.participants, state.settings.numberOfTeams);
    state.teams = teams;
    return teams;
  },

  // Helpers for UI
  getParticipants: async (): Promise<Participant[]> => {
    await delay(200);
    return [...state.participants];
  },

  getSettings: async (): Promise<Settings | null> => {
     await delay(200);
     return state.settings ? { ...state.settings } : null;
  },
  
  reset: async () => {
      state = { settings: null, participants: [], teams: [] };
  }
};
