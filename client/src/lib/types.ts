export type Gender = 'Male' | 'Female';
export type ParticipantType = 'Solo' | 'Couple';

export interface Participant {
  id: number;
  type: ParticipantType;
  gender?: Gender; // For Solo
  partnerId?: number; // For Couple linking
  name?: string; // Optional name for display
}

export interface Settings {
  totalParticipants: number;
  numberOfTeams: number;
}

export interface Team {
  id: number;
  members: Participant[];
  stats: {
    male: number;
    female: number;
    total: number;
  };
}

export interface AppState {
  settings: Settings | null;
  participants: Participant[];
  teams: Team[];
}
