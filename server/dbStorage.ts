import { drizzle } from "drizzle-orm/neon-http";
import { eq, desc, and } from "drizzle-orm";
import { neon } from "@neondatabase/serverless";
import {
  type User,
  type UpsertUser,
  type HighScore,
  type InsertHighScore,
  users,
  highScores
} from "@shared/schema";
import { type IStorage } from "./storage";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

export class DatabaseStorage implements IStorage {
  // User operations - Required for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    
    return result[0];
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = await this.getUser(userData.id!);
    
    if (existingUser) {
      // Update existing user
      const [updatedUser] = await db
        .update(users)
        .set({
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          updatedAt: new Date()
        })
        .where(eq(users.id, userData.id!))
        .returning();
      
      return updatedUser;
    } else {
      // Create new user
      const [newUser] = await db
        .insert(users)
        .values({
          id: userData.id!,
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl
        })
        .returning();
      
      return newUser;
    }
  }

  // High score operations
  async submitHighScore(highScore: InsertHighScore): Promise<HighScore> {
    const [newHighScore] = await db
      .insert(highScores)
      .values(highScore)
      .returning();
    
    return newHighScore;
  }

  async getUserHighScoreForDate(userId: string, submissionDate: string): Promise<HighScore | undefined> {
    const result = await db
      .select()
      .from(highScores)
      .where(and(
        eq(highScores.userId, userId),
        eq(highScores.submissionDate, submissionDate)
      ))
      .limit(1);
    
    return result[0];
  }

  async getTopHighScores(limit: number = 10): Promise<HighScore[]> {
    return await db
      .select()
      .from(highScores)
      .orderBy(desc(highScores.finalChipStack))
      .limit(limit);
  }

  // Get today's top high scores with user information joined
  async getTodaysTopHighScoresWithUsers(limit: number = 10): Promise<Array<HighScore & { user: User }>> {
    // Use the same CST date logic as the API routes for consistency
    const today = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Chicago',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());
    
    const results = await db
      .select()
      .from(highScores)
      .innerJoin(users, eq(highScores.userId, users.id))
      .where(eq(highScores.submissionDate, today))
      .orderBy(desc(highScores.finalChipStack))
      .limit(limit);

    return results.map(result => ({
      ...result.high_scores,
      user: result.users
    }));
  }
}