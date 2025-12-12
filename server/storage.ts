import { 
  type SessionState, 
  type Participant, 
  type Settings, 
  type Team,
  type AddParticipantInput,
  type TeamColorId,
  TEAM_COLORS
} from "@shared/schema";

export interface IStorage {
  getSession(sessionId: string): Promise<SessionState>;
  saveSettings(sessionId: string, settings: Settings): Promise<void>;
  addParticipant(sessionId: string, data: AddParticipantInput): Promise<{ count: number, nextId: number, participants: Participant[] }>;
  getParticipants(sessionId: string): Promise<Participant[]>;
  rollbackParticipant(sessionId: string): Promise<number>;
  getTeamsByColor(sessionId: string): Promise<Team[]>;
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

  private getRandomTeamColor(session: SessionState): TeamColorId {
    const teamCounts: Record<TeamColorId, number> = {
      red: 0, orange: 0, yellow: 0, green: 0, blue: 0, purple: 0
    };
    
    for (const p of session.participants) {
      if (p.teamColor) {
        teamCounts[p.teamColor]++;
      }
    }
    
    const minCount = Math.min(...Object.values(teamCounts));
    const teamsWithMinCount = (Object.keys(teamCounts) as TeamColorId[]).filter(
      color => teamCounts[color] === minCount
    );
    
    return teamsWithMinCount[Math.floor(Math.random() * teamsWithMinCount.length)];
  }

  async getSession(sessionId: string): Promise<SessionState> {
    return this.initSession(sessionId);
  }

  async saveSettings(sessionId: string, settings: Settings): Promise<void> {
    const session = this.initSession(sessionId);
    session.settings = settings;
    session.teams = [];
  }

  async addParticipant(sessionId: string, data: AddParticipantInput): Promise<{ count: number, nextId: number, participants: Participant[] }> {
    const session = this.initSession(sessionId);
    const nextId = session.participants.length > 0 
      ? Math.max(...session.participants.map(p => p.id)) + 1 
      : 1;

    const assignedColor = this.getRandomTeamColor(session);

    if (data.type === 'Couple') {
      const mainName = data.names?.[0] || 'Couple';
      const p1: Participant = { 
        id: nextId, 
        type: 'Couple', 
        gender: 'Male', 
        partnerId: nextId + 1,
        name: `${mainName} (남)`,
        teamColor: assignedColor
      };
      const p2: Participant = { 
        id: nextId + 1, 
        type: 'Couple', 
        gender: 'Female', 
        partnerId: nextId,
        name: `${mainName} (여)`,
        teamColor: assignedColor
      };
      session.participants.push(p1, p2);
    } else {
      const p: Participant = { 
        id: nextId, 
        type: 'Solo', 
        gender: data.gender,
        name: data.names?.[0] || '',
        teamColor: assignedColor
      };
      session.participants.push(p);
    }

    return {
      count: session.participants.length,
      nextId: session.participants.length > 0 
        ? Math.max(...session.participants.map(p => p.id)) + 1 
        : 1,
      participants: [...session.participants]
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

  async getTeamsByColor(sessionId: string): Promise<Team[]> {
    const session = this.initSession(sessionId);
    
    const teams: Team[] = TEAM_COLORS.map(tc => ({
      id: tc.id,
      name: tc.name,
      color: tc.color,
      bgClass: tc.bgClass,
      textClass: tc.textClass,
      bgLightClass: tc.bgLightClass,
      members: [],
      stats: { male: 0, female: 0, total: 0 }
    }));

    for (const p of session.participants) {
      if (p.teamColor) {
        const team = teams.find(t => t.id === p.teamColor);
        if (team) {
          team.members.push(p);
          team.stats.total++;
          if (p.gender === 'Male') team.stats.male++;
          else if (p.gender === 'Female') team.stats.female++;
        }
      }
    }

    return teams;
  }
}

export const storage = new MemStorage();
