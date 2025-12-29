import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
  date,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - Required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - Required for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// High scores table with daily submission tracking
export const highScores = pgTable("high_scores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  finalChipStack: integer("final_chip_stack").notNull(),
  handsPlayed: integer("hands_played").notNull(),
  maxWagerPower: integer("max_wager_power").notNull(),
  submissionDate: date("submission_date").notNull(), // Date when score was submitted (CST)
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
});

// Legacy game scores table (for backward compatibility if needed)
export const gameScores = pgTable("game_scores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playerName: text("player_name").notNull(),
  finalChipStack: integer("final_chip_stack").notNull(),
  handsPlayed: integer("hands_played").notNull(),
  maxWagerPower: integer("max_wager_power").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

// Card and Hand schemas for type safety
export const cardSchema = z.object({
  suit: z.enum(["hearts", "diamonds", "clubs", "spades"]),
  rank: z.enum(["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"]),
  value: z.number().min(1).max(11),
  hidden: z.boolean().optional().default(false),
});

export const handSchema = z.object({
  cards: z.array(cardSchema),
  value: z.number(),
  isSoft: z.boolean(),
  isBlackjack: z.boolean(),
  isBusted: z.boolean(),
});

export const gameStateSchema = z.object({
  handsPlayed: z.number().min(0),
  chipStack: z.number().min(0),
  currentBet: z.number().min(0),
  wagerPower: z.number().min(1),
  gamePhase: z.enum(["betting", "dealing", "playing", "dealer", "ended"]),
  dealerHand: handSchema,
  playerHands: z.array(handSchema),
  activeHandIndex: z.number().min(0),
  message: z.string(),
});

// Zod schemas for validation
export const upsertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

export const insertHighScoreSchema = createInsertSchema(highScores).omit({
  id: true,
  submittedAt: true,
});

export const insertGameScoreSchema = createInsertSchema(gameScores).pick({
  playerName: true,
  finalChipStack: true,
  handsPlayed: true,
  maxWagerPower: true,
});

// Type exports
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type HighScore = typeof highScores.$inferSelect;
export type InsertHighScore = z.infer<typeof insertHighScoreSchema>;
export type GameScore = typeof gameScores.$inferSelect;
export type InsertGameScore = z.infer<typeof insertGameScoreSchema>;
export type Card = z.infer<typeof cardSchema>;
export type Hand = z.infer<typeof handSchema>;
export type GameState = z.infer<typeof gameStateSchema>;
