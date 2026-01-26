import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";

import { users } from "./models/auth";

export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  displayName: varchar("display_name").notNull(),
  avatarId: varchar("avatar_id").notNull().default("astronaut-1"),
  grade: integer("grade").notNull().default(1),
  level: integer("level").notNull().default(1),
  totalXp: integer("total_xp").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const userProfilesRelations = relations(userProfiles, ({ one }) => ({
  user: one(users, {
    fields: [userProfiles.userId],
    references: [users.id],
  }),
}));

export const questions = pgTable("questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  grade: integer("grade").notNull(),
  topic: varchar("topic").notNull(),
  questionText: text("question_text").notNull(),
  questionType: varchar("question_type").notNull(),
  correctAnswer: varchar("correct_answer").notNull(),
  options: jsonb("options"),
  difficulty: integer("difficulty").notNull().default(1),
  xpReward: integer("xp_reward").notNull().default(10),
});

export const gameProgress = pgTable("game_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  gameId: varchar("game_id").notNull(),
  grade: integer("grade").notNull(),
  score: integer("score").notNull().default(0),
  questionsAnswered: integer("questions_answered").notNull().default(0),
  correctAnswers: integer("correct_answers").notNull().default(0),
  timeSpent: integer("time_spent").notNull().default(0),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const gameProgressRelations = relations(gameProgress, ({ one }) => ({
  user: one(users, {
    fields: [gameProgress.userId],
    references: [users.id],
  }),
}));

export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description").notNull(),
  iconId: varchar("icon_id").notNull(),
  xpReward: integer("xp_reward").notNull().default(50),
  requirement: jsonb("requirement").notNull(),
});

export const userAchievements = pgTable("user_achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  achievementId: varchar("achievement_id").notNull().references(() => achievements.id),
  earnedAt: timestamp("earned_at").defaultNow(),
});

export const userAchievementsRelations = relations(userAchievements, ({ one }) => ({
  user: one(users, {
    fields: [userAchievements.userId],
    references: [users.id],
  }),
  achievement: one(achievements, {
    fields: [userAchievements.achievementId],
    references: [achievements.id],
  }),
}));

export const checkpoints = pgTable("checkpoints", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  grade: integer("grade").notNull(),
  topic: varchar("topic").notNull(),
  score: integer("score").notNull(),
  passed: boolean("passed").notNull().default(false),
  completedAt: timestamp("completed_at").defaultNow(),
});

export const checkpointsRelations = relations(checkpoints, ({ one }) => ({
  user: one(users, {
    fields: [checkpoints.userId],
    references: [users.id],
  }),
}));

export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertQuestionSchema = createInsertSchema(questions).omit({
  id: true,
});

export const insertGameProgressSchema = createInsertSchema(gameProgress).omit({
  id: true,
  createdAt: true,
});

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
});

export const insertUserAchievementSchema = createInsertSchema(userAchievements).omit({
  id: true,
  earnedAt: true,
});

export const insertCheckpointSchema = createInsertSchema(checkpoints).omit({
  id: true,
  completedAt: true,
});

export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type GameProgress = typeof gameProgress.$inferSelect;
export type InsertGameProgress = z.infer<typeof insertGameProgressSchema>;
export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type UserAchievement = typeof userAchievements.$inferSelect;
export type InsertUserAchievement = z.infer<typeof insertUserAchievementSchema>;
export type Checkpoint = typeof checkpoints.$inferSelect;
export type InsertCheckpoint = z.infer<typeof insertCheckpointSchema>;

export const GRADES = [1, 2, 3, 4, 5, 6, 7] as const;
export type Grade = typeof GRADES[number];

export const TOPICS_BY_GRADE: Record<Grade, string[]> = {
  1: ["Counting", "Addition", "Subtraction", "Shapes"],
  2: ["Place Value", "Word Problems", "Time", "Money"],
  3: ["Multiplication", "Division", "Fractions"],
  4: ["Multi-digit Math", "Decimals", "Geometry"],
  5: ["Fractions & Decimals", "Volume", "Graphing"],
  6: ["Ratios", "Integers", "Algebra Basics"],
  7: ["Expressions", "Equations", "Probability"],
};

export const AVATARS = [
  { id: "astronaut-1", name: "Space Explorer", color: "#00D4AA" },
  { id: "astronaut-2", name: "Star Captain", color: "#00B4D8" },
  { id: "robot-1", name: "Robo Helper", color: "#7B68EE" },
  { id: "robot-2", name: "Circuit Bot", color: "#FF6B9D" },
  { id: "alien-1", name: "Galaxy Friend", color: "#4ECDC4" },
  { id: "alien-2", name: "Cosmic Buddy", color: "#45B7D1" },
] as const;

export const GAMES = [
  {
    id: "math-galaxy-quest",
    name: "Math Galaxy Quest",
    description: "Travel through space solving math problems to reach new planets!",
    icon: "rocket",
    demoAvailable: true,
  },
  {
    id: "robot-builder",
    name: "Robot Builder Math",
    description: "Build your own robot by solving equations and earning parts!",
    icon: "bot",
    demoAvailable: true,
  },
  {
    id: "time-warp",
    name: "Time Warp Challenge",
    description: "Race against time with speed-based math drills!",
    icon: "timer",
    demoAvailable: true,
  },
  {
    id: "fraction-lab",
    name: "Fraction Lab Simulator",
    description: "Conduct virtual experiments with fractions and decimals!",
    icon: "flask-conical",
    demoAvailable: true,
  },
  {
    id: "alien-market",
    name: "Alien Market Math",
    description: "Buy and sell items using math skills at the space market!",
    icon: "store",
    demoAvailable: false,
  },
  {
    id: "geometry-station",
    name: "Geometry Space Station",
    description: "Explore shapes and angles in a 3D space station!",
    icon: "shapes",
    demoAvailable: false,
  },
  {
    id: "math-battle",
    name: "Math Battle Arena",
    description: "Challenge the AI in exciting math competitions!",
    icon: "swords",
    demoAvailable: false,
  },
] as const;
