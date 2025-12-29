import {
  type User,
  type UpsertUser,
  type HighScore,
  type InsertHighScore,
} from "@shared/schema";
import { randomUUID } from "crypto";

// Interface for storage operations - including Replit Auth requirements
export interface IStorage {
  // User operations - Required for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  // High score operations
  submitHighScore(highScore: InsertHighScore): Promise<HighScore>;
  getUserHighScoreForDate(userId: string, submissionDate: string): Promise<HighScore | undefined>;
  getTopHighScores(limit?: number): Promise<HighScore[]>;
  getTodaysTopHighScoresWithUsers?(limit?: number): Promise<Array<HighScore & { user: User }>>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private highScores: Map<string, HighScore>;

  constructor() {
    this.users = new Map();
    this.highScores = new Map();
  }

  // User operations - Required for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(userData.id!);
    const now = new Date();
    
    const user: User = {
      id: userData.id!,
      email: userData.email ?? null,
      firstName: userData.firstName ?? null,
      lastName: userData.lastName ?? null,
      profileImageUrl: userData.profileImageUrl ?? null,
      createdAt: existingUser?.createdAt || now,
      updatedAt: now,
    };
    
    this.users.set(user.id, user);
    return user;
  }

  // High score operations
  async submitHighScore(highScore: InsertHighScore): Promise<HighScore> {
    const id = randomUUID();
    const score: HighScore = {
      ...highScore,
      id,
      submittedAt: new Date(),
    };
    this.highScores.set(id, score);
    return score;
  }

  async getUserHighScoreForDate(userId: string, submissionDate: string): Promise<HighScore | undefined> {
    return Array.from(this.highScores.values()).find(
      (score) => score.userId === userId && score.submissionDate === submissionDate
    );
  }

  async getTopHighScores(limit: number = 10): Promise<HighScore[]> {
    return Array.from(this.highScores.values())
      .sort((a, b) => b.finalChipStack - a.finalChipStack)
      .slice(0, limit);
  }
}

import { DatabaseStorage } from "./dbStorage";

// Use database storage for persistence instead of memory storage
export const storage = new DatabaseStorage();
