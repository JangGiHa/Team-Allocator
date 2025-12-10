import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { settingsSchema, addParticipantSchema } from "@shared/schema";
import { generateTeams } from "./team-generator";
import { z } from "zod";

// Simple session management using a cookie
function getSessionId(req: any): string {
  if (!req.headers.cookie) {
    return 'default-session';
  }
  const match = req.headers.cookie.match(/sessionId=([^;]+)/);
  return match ? match[1] : 'default-session';
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // A. POST /api/settings
  app.post('/api/settings', async (req, res) => {
    try {
      const sessionId = getSessionId(req);
      const settings = settingsSchema.parse(req.body);
      await storage.saveSettings(sessionId, settings);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: 'Failed to save settings' });
      }
    }
  });

  // GET /api/settings
  app.get('/api/settings', async (req, res) => {
    try {
      const sessionId = getSessionId(req);
      const session = await storage.getSession(sessionId);
      res.json(session.settings);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get settings' });
    }
  });

  // B. POST /api/participant
  app.post('/api/participant', async (req, res) => {
    try {
      const sessionId = getSessionId(req);
      const data = addParticipantSchema.parse(req.body);
      const result = await storage.addParticipant(sessionId, data);
      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: 'Failed to add participant' });
      }
    }
  });

  // GET /api/participants
  app.get('/api/participants', async (req, res) => {
    try {
      const sessionId = getSessionId(req);
      const participants = await storage.getParticipants(sessionId);
      res.json(participants);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get participants' });
    }
  });

  // C. POST /api/rollback
  app.post('/api/rollback', async (req, res) => {
    try {
      const sessionId = getSessionId(req);
      const count = await storage.rollbackParticipant(sessionId);
      res.json({ count });
    } catch (error) {
      res.status(500).json({ error: 'Failed to rollback' });
    }
  });

  // D. GET /api/generate-teams
  app.get('/api/generate-teams', async (req, res) => {
    try {
      const sessionId = getSessionId(req);
      const session = await storage.getSession(sessionId);
      
      if (!session.settings) {
        return res.status(400).json({ error: 'Settings not configured' });
      }

      const teams = generateTeams(session.participants, session.settings.numberOfTeams);
      await storage.saveTeams(sessionId, teams);
      res.json(teams);
    } catch (error) {
      res.status(500).json({ error: 'Failed to generate teams' });
    }
  });

  return httpServer;
}
