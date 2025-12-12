import { z } from "zod";

export type Gender = 'Male' | 'Female';
export type ParticipantType = 'Solo' | 'Couple';

export const TEAM_COLORS = [
  { id: 'red', name: '빨강팀', color: '#EF4444', bgClass: 'bg-red-500', textClass: 'text-red-500', bgLightClass: 'bg-red-100' },
  { id: 'orange', name: '주황팀', color: '#F97316', bgClass: 'bg-orange-500', textClass: 'text-orange-500', bgLightClass: 'bg-orange-100' },
  { id: 'yellow', name: '노랑팀', color: '#EAB308', bgClass: 'bg-yellow-500', textClass: 'text-yellow-500', bgLightClass: 'bg-yellow-100' },
  { id: 'green', name: '초록팀', color: '#22C55E', bgClass: 'bg-green-500', textClass: 'text-green-500', bgLightClass: 'bg-green-100' },
  { id: 'blue', name: '파랑팀', color: '#3B82F6', bgClass: 'bg-blue-500', textClass: 'text-blue-500', bgLightClass: 'bg-blue-100' },
  { id: 'purple', name: '보라팀', color: '#A855F7', bgClass: 'bg-purple-500', textClass: 'text-purple-500', bgLightClass: 'bg-purple-100' },
] as const;

export type TeamColorId = typeof TEAM_COLORS[number]['id'];

export interface Participant {
  id: number;
  type: ParticipantType;
  gender?: Gender;
  partnerId?: number;
  name?: string;
  teamColor?: TeamColorId;
}

export interface Settings {
  totalParticipants: number;
  numberOfTeams: number;
}

export interface Team {
  id: string;
  name: string;
  color: string;
  bgClass: string;
  textClass: string;
  bgLightClass: string;
  members: Participant[];
  stats: {
    male: number;
    female: number;
    total: number;
  };
}

export interface SessionState {
  settings: Settings | null;
  participants: Participant[];
  teams: Team[];
}

export const settingsSchema = z.object({
  totalParticipants: z.number().min(2),
  numberOfTeams: z.number().min(2),
});

export const addParticipantSchema = z.object({
  type: z.enum(['Solo', 'Couple']),
  gender: z.enum(['Male', 'Female']).optional(),
  names: z.array(z.string()).optional(),
});

export type SettingsInput = z.infer<typeof settingsSchema>;
export type AddParticipantInput = z.infer<typeof addParticipantSchema>;
