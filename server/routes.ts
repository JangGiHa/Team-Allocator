import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { settingsSchema, addParticipantSchema } from "@shared/schema";
import { z } from "zod";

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

  app.get('/api/settings', async (req, res) => {
    try {
      const sessionId = getSessionId(req);
      const session = await storage.getSession(sessionId);
      res.json(session.settings);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get settings' });
    }
  });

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

  app.get('/api/participants', async (req, res) => {
    try {
      const sessionId = getSessionId(req);
      const participants = await storage.getParticipants(sessionId);
      res.json(participants);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get participants' });
    }
  });

  app.post('/api/rollback', async (req, res) => {
    try {
      const sessionId = getSessionId(req);
      const count = await storage.rollbackParticipant(sessionId);
      res.json({ count });
    } catch (error) {
      res.status(500).json({ error: 'Failed to rollback' });
    }
  });

  app.get('/api/teams', async (req, res) => {
    try {
      const sessionId = getSessionId(req);
      const teams = await storage.getTeamsByColor(sessionId);
      res.json(teams);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get teams' });
    }
  });

  return httpServer;
}
