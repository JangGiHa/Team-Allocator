import { 
  type SessionState, 
  type Participant, 
  type Settings, 
  type Team,
  type AddParticipantInput 
} from "@shared/schema";

export interface IStorage {
  // Session management
  getSession(sessionId: string): Promise<SessionState>;
  
  // Settings
  saveSettings(sessionId: string, settings: Settings): Promise<void>;
  
  // Participants
  addParticipant(sessionId: string, data: AddParticipantInput): Promise<{ count: number, nextId: number }>;
  getParticipants(sessionId: string): Promise<Participant[]>;
  rollbackParticipant(sessionId: string): Promise<number>;
  
  // Teams
  saveTeams(sessionId: string, teams: Team[]): Promise<void>;
  getTeams(sessionId: string): Promise<Team[]>;
}

export class MemStorage implements IStorage {
  private sessions: Map<string, SessionState>;

  constructor() {
    this.sessions = new Map();
  }

  private initSession(sessionId: string): SessionState {
    if (!this.sessions.has(sessionId)) {
      this.sessions.set(sessionId, {
        settings: null,
        participants: [],
        teams: []
      });
    }
    return this.sessions.get(sessionId)!;
  }

  async getSession(sessionId: string): Promise<SessionState> {
    return this.initSession(sessionId);
  }

  async saveSettings(sessionId: string, settings: Settings): Promise<void> {
    const session = this.initSession(sessionId);
    session.settings = settings;
    session.teams = []; // Reset teams when settings change
  }

  async addParticipant(sessionId: string, data: AddParticipantInput): Promise<{ count: number, nextId: number }> {
    const session = this.initSession(sessionId);
    const nextId = session.participants.length > 0 
      ? Math.max(...session.participants.map(p => p.id)) + 1 
      : 1;

    if (data.type === 'Couple') {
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
      session.participants.push(p1, p2);
    } else {
      const p: Participant = { 
        id: nextId, 
        type: 'Solo', 
        gender: data.gender,
        name: data.names?.[0] || '' 
      };
      session.participants.push(p);
    }

    return {
      count: session.participants.length,
      nextId: session.participants.length > 0 
        ? Math.max(...session.participants.map(p => p.id)) + 1 
        : 1
    };
  }

  async getParticipants(sessionId: string): Promise<Participant[]> {
    const session = this.initSession(sessionId);
    return [...session.participants];
  }

  async rollbackParticipant(sessionId: string): Promise<number> {
    const session = this.initSession(sessionId);
    if (session.participants.length === 0) return 0;

    const last = session.participants[session.participants.length - 1];
    
    if (last.type === 'Couple' && last.partnerId) {
      session.participants.pop();
      const newLast = session.participants[session.participants.length - 1];
      if (newLast && newLast.id === last.partnerId) {
        session.participants.pop();
      }
    } else {
      session.participants.pop();
    }

    return session.participants.length;
  }

  async saveTeams(sessionId: string, teams: Team[]): Promise<void> {
    const session = this.initSession(sessionId);
    session.teams = teams;
  }

  async getTeams(sessionId: string): Promise<Team[]> {
    const session = this.initSession(sessionId);
    return [...session.teams];
  }
}

export const storage = new MemStorage();
