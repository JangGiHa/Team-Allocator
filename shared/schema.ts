import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Type definitions for the team builder
export type Gender = 'Male' | 'Female';
export type ParticipantType = 'Solo' | 'Couple';

export interface Participant {
  id: number;
  type: ParticipantType;
  gender?: Gender;
  partnerId?: number;
  name?: string;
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

export interface SessionState {
  settings: Settings | null;
  participants: Participant[];
  teams: Team[];
}

// Zod schemas for validation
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
