import { 
  userProfiles, 
  gameProgress, 
  checkpoints,
  achievements,
  userAchievements,
  type UserProfile,
  type InsertUserProfile,
  type GameProgress,
  type InsertGameProgress,
  type Checkpoint,
  type InsertCheckpoint,
  type Achievement,
  type InsertAchievement,
  type UserAchievement,
  type InsertUserAchievement,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserProfile(userId: string, updates: Partial<InsertUserProfile>): Promise<UserProfile | undefined>;
  
  getGameProgress(userId: string, gameId?: string): Promise<GameProgress[]>;
  saveGameProgress(progress: InsertGameProgress): Promise<GameProgress>;
  
  getCheckpoints(userId: string, grade?: number): Promise<Checkpoint[]>;
  saveCheckpoint(checkpoint: InsertCheckpoint): Promise<Checkpoint>;
  
  getUserStats(userId: string): Promise<{
    totalXp: number;
    gamesPlayed: number;
    accuracy: number;
    totalTime: number;
  }>;
  
  getAllAchievements(): Promise<Achievement[]>;
  getUserAchievements(userId: string): Promise<(UserAchievement & { achievement: Achievement })[]>;
  awardAchievement(userId: string, achievementId: string): Promise<UserAchievement | null>;
  checkAndAwardAchievements(userId: string): Promise<Achievement[]>;
}

const DEFAULT_ACHIEVEMENTS: InsertAchievement[] = [
  { name: "First Steps", description: "Complete your first game", iconId: "star", xpReward: 50, requirement: { type: "games_played", count: 1 } },
  { name: "Math Explorer", description: "Play 5 different games", iconId: "trophy", xpReward: 100, requirement: { type: "games_played", count: 5 } },
  { name: "Speed Demon", description: "Answer 10 questions in under 2 minutes", iconId: "zap", xpReward: 75, requirement: { type: "speed", questions: 10, seconds: 120 } },
  { name: "Perfect Score", description: "Get 100% accuracy in any game", iconId: "target", xpReward: 150, requirement: { type: "accuracy", percent: 100 } },
  { name: "Rising Star", description: "Reach Level 5", iconId: "star", xpReward: 100, requirement: { type: "level", level: 5 } },
  { name: "Math Champion", description: "Earn 500 XP", iconId: "crown", xpReward: 75, requirement: { type: "xp", amount: 500 } },
];

export class DatabaseStorage implements IStorage {
  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId));
    return profile;
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const [newProfile] = await db.insert(userProfiles).values(profile).returning();
    return newProfile;
  }

  async updateUserProfile(userId: string, updates: Partial<InsertUserProfile>): Promise<UserProfile | undefined> {
    const [updated] = await db
      .update(userProfiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(userProfiles.userId, userId))
      .returning();
    return updated;
  }

  async getGameProgress(userId: string, gameId?: string): Promise<GameProgress[]> {
    if (gameId) {
      return await db
        .select()
        .from(gameProgress)
        .where(and(eq(gameProgress.userId, userId), eq(gameProgress.gameId, gameId)))
        .orderBy(desc(gameProgress.createdAt));
    }
    return await db
      .select()
      .from(gameProgress)
      .where(eq(gameProgress.userId, userId))
      .orderBy(desc(gameProgress.createdAt));
  }

  async saveGameProgress(progress: InsertGameProgress): Promise<GameProgress> {
    const [saved] = await db.insert(gameProgress).values(progress).returning();
    
    const profile = await this.getUserProfile(progress.userId);
    if (profile) {
      const xpEarned = Math.round(progress.correctAnswers * 10 * (1 + progress.score / 1000));
      await this.updateUserProfile(progress.userId, {
        totalXp: profile.totalXp + xpEarned,
        level: Math.floor((profile.totalXp + xpEarned) / 100) + 1,
      });
    }
    
    return saved;
  }

  async getCheckpoints(userId: string, grade?: number): Promise<Checkpoint[]> {
    if (grade) {
      return await db
        .select()
        .from(checkpoints)
        .where(and(eq(checkpoints.userId, userId), eq(checkpoints.grade, grade)))
        .orderBy(desc(checkpoints.completedAt));
    }
    return await db
      .select()
      .from(checkpoints)
      .where(eq(checkpoints.userId, userId))
      .orderBy(desc(checkpoints.completedAt));
  }

  async saveCheckpoint(checkpoint: InsertCheckpoint): Promise<Checkpoint> {
    const [saved] = await db.insert(checkpoints).values(checkpoint).returning();
    return saved;
  }

  async getUserStats(userId: string): Promise<{
    totalXp: number;
    gamesPlayed: number;
    accuracy: number;
    totalTime: number;
  }> {
    const profile = await this.getUserProfile(userId);
    const progress = await this.getGameProgress(userId);
    
    const totalQuestions = progress.reduce((sum, p) => sum + p.questionsAnswered, 0);
    const totalCorrect = progress.reduce((sum, p) => sum + p.correctAnswers, 0);
    const totalTime = progress.reduce((sum, p) => sum + p.timeSpent, 0);
    
    return {
      totalXp: profile?.totalXp || 0,
      gamesPlayed: progress.length,
      accuracy: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
      totalTime,
    };
  }

  async getAllAchievements(): Promise<Achievement[]> {
    const existingAchievements = await db.select().from(achievements);
    
    if (existingAchievements.length === 0) {
      for (const achievement of DEFAULT_ACHIEVEMENTS) {
        await db.insert(achievements).values(achievement);
      }
      return await db.select().from(achievements);
    }
    
    return existingAchievements;
  }

  async getUserAchievements(userId: string): Promise<(UserAchievement & { achievement: Achievement })[]> {
    const userAchievementsList = await db
      .select()
      .from(userAchievements)
      .where(eq(userAchievements.userId, userId));
    
    const result: (UserAchievement & { achievement: Achievement })[] = [];
    
    for (const ua of userAchievementsList) {
      const [achievement] = await db
        .select()
        .from(achievements)
        .where(eq(achievements.id, ua.achievementId));
      
      if (achievement) {
        result.push({ ...ua, achievement });
      }
    }
    
    return result;
  }

  async awardAchievement(userId: string, achievementId: string): Promise<UserAchievement | null> {
    const existing = await db
      .select()
      .from(userAchievements)
      .where(and(
        eq(userAchievements.userId, userId),
        eq(userAchievements.achievementId, achievementId)
      ));
    
    if (existing.length > 0) {
      return null;
    }
    
    const [awarded] = await db
      .insert(userAchievements)
      .values({ userId, achievementId })
      .returning();
    
    const [achievement] = await db
      .select()
      .from(achievements)
      .where(eq(achievements.id, achievementId));
    
    if (achievement) {
      const profile = await this.getUserProfile(userId);
      if (profile) {
        await this.updateUserProfile(userId, {
          totalXp: profile.totalXp + achievement.xpReward,
        });
      }
    }
    
    return awarded;
  }

  async checkAndAwardAchievements(userId: string): Promise<Achievement[]> {
    const allAchievements = await this.getAllAchievements();
    const userAchievementsList = await this.getUserAchievements(userId);
    const earnedIds = new Set(userAchievementsList.map(ua => ua.achievementId));
    
    const stats = await this.getUserStats(userId);
    const profile = await this.getUserProfile(userId);
    const progress = await this.getGameProgress(userId);
    
    const newlyAwarded: Achievement[] = [];
    
    for (const achievement of allAchievements) {
      if (earnedIds.has(achievement.id)) continue;
      
      const req = achievement.requirement as any;
      let earned = false;
      
      switch (req.type) {
        case "games_played":
          earned = stats.gamesPlayed >= req.count;
          break;
        case "accuracy":
          earned = progress.some(p => 
            p.questionsAnswered > 0 && 
            Math.round((p.correctAnswers / p.questionsAnswered) * 100) >= req.percent
          );
          break;
        case "speed":
          earned = progress.some(p => 
            p.questionsAnswered >= req.questions && 
            p.timeSpent <= req.seconds
          );
          break;
        case "level":
          earned = (profile?.level || 0) >= req.level;
          break;
        case "xp":
          earned = stats.totalXp >= req.amount;
          break;
      }
      
      if (earned) {
        await this.awardAchievement(userId, achievement.id);
        newlyAwarded.push(achievement);
      }
    }
    
    return newlyAwarded;
  }
}

export const storage = new DatabaseStorage();
