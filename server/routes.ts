import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { insertUserProfileSchema, insertGameProgressSchema, insertCheckpointSchema, GAMES, GRADES, TOPICS_BY_GRADE, AVATARS } from "@shared/schema";
import { z } from "zod";

const updateProfileSchema = z.object({
  displayName: z.string().min(1).max(50),
  avatarId: z.enum(AVATARS.map(a => a.id) as [string, ...string[]]),
  grade: z.number().int().min(1).max(7),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  app.get("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      let profile = await storage.getUserProfile(userId);
      
      if (!profile) {
        profile = await storage.createUserProfile({
          userId,
          displayName: req.user.claims.first_name || req.user.claims.email?.split("@")[0] || "Explorer",
          avatarId: "astronaut-1",
          grade: 1,
          level: 1,
          totalXp: 0,
        });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.put("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const updates = updateProfileSchema.parse(req.body);
      
      const profile = await storage.updateUserProfile(userId, {
        displayName: updates.displayName,
        avatarId: updates.avatarId,
        grade: updates.grade,
      });
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error updating profile:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  app.get("/api/progress", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const gameId = req.query.gameId as string | undefined;
      
      const progress = await storage.getGameProgress(userId, gameId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  app.post("/api/progress", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertGameProgressSchema.parse({
        ...req.body,
        userId,
      });
      
      const progress = await storage.saveGameProgress(data);
      res.json(progress);
    } catch (error) {
      console.error("Error saving progress:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to save progress" });
    }
  });

  app.get("/api/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getUserStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get("/api/checkpoints", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const grade = req.query.grade ? parseInt(req.query.grade as string) : undefined;
      
      const checkpointsData = await storage.getCheckpoints(userId, grade);
      res.json(checkpointsData);
    } catch (error) {
      console.error("Error fetching checkpoints:", error);
      res.status(500).json({ message: "Failed to fetch checkpoints" });
    }
  });

  app.post("/api/checkpoints", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertCheckpointSchema.parse({
        ...req.body,
        userId,
      });
      
      const checkpoint = await storage.saveCheckpoint(data);
      res.json(checkpoint);
    } catch (error) {
      console.error("Error saving checkpoint:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to save checkpoint" });
    }
  });

  app.get("/api/games", (req, res) => {
    res.json(GAMES);
  });

  app.get("/api/grades", (req, res) => {
    res.json({
      grades: GRADES,
      topics: TOPICS_BY_GRADE,
    });
  });

  app.get("/api/achievements", async (req, res) => {
    try {
      const allAchievements = await storage.getAllAchievements();
      res.json(allAchievements);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  app.get("/api/achievements/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userAchievementsList = await storage.getUserAchievements(userId);
      res.json(userAchievementsList);
    } catch (error) {
      console.error("Error fetching user achievements:", error);
      res.status(500).json({ message: "Failed to fetch user achievements" });
    }
  });

  app.post("/api/achievements/check", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const newAchievements = await storage.checkAndAwardAchievements(userId);
      res.json({ newAchievements });
    } catch (error) {
      console.error("Error checking achievements:", error);
      res.status(500).json({ message: "Failed to check achievements" });
    }
  });

  return httpServer;
}
