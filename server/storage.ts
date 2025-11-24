import {
  users,
  scripts,
  reviews,
  userStats,
  type User,
  type UpsertUser,
  type Script,
  type InsertScript,
  type Review,
  type InsertReview,
  type UserStats,
  type InsertUserStats,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, sql, and } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Script operations
  createScript(script: InsertScript): Promise<Script>;
  getScript(id: string): Promise<Script | undefined>;
  getScriptWithUser(id: string): Promise<(Script & { user: User }) | undefined>;
  getScriptsByUser(userId: string): Promise<Script[]>;
  getActiveScripts(genre?: string, sortBy?: string): Promise<(Script & { user: User })[]>;
  updateScriptStatus(id: string, status: string): Promise<void>;
  updateScriptKudos(id: string, kudos: number): Promise<void>;

  // Review operations
  createReview(review: InsertReview): Promise<Review>;
  getReviewsByReviewer(reviewerId: string): Promise<Review[]>;
  getReviewCount(reviewerId: string): Promise<number>;
  hasUserReviewedScript(userId: string, scriptId: string): Promise<boolean>;

  // User stats operations
  getUserStats(userId: string): Promise<UserStats | undefined>;
  createUserStats(stats: InsertUserStats): Promise<UserStats>;
  updateUserStats(userId: string, updates: Partial<UserStats>): Promise<void>;
  incrementUserStatsField(userId: string, field: keyof UserStats, amount: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Script operations
  async createScript(scriptData: InsertScript): Promise<Script> {
    const [script] = await db.insert(scripts).values(scriptData).returning();
    return script;
  }

  async getScript(id: string): Promise<Script | undefined> {
    const [script] = await db.select().from(scripts).where(eq(scripts.id, id));
    return script;
  }

  async getScriptWithUser(id: string): Promise<(Script & { user: User }) | undefined> {
    const result = await db
      .select()
      .from(scripts)
      .leftJoin(users, eq(scripts.userId, users.id))
      .where(eq(scripts.id, id));
    
    if (!result[0] || !result[0].users) return undefined;
    
    return {
      ...result[0].scripts,
      user: result[0].users,
    };
  }

  async getScriptsByUser(userId: string): Promise<Script[]> {
    return await db.select().from(scripts).where(eq(scripts.userId, userId)).orderBy(asc(scripts.createdAt));
  }

  async getActiveScripts(genre?: string, sortBy: string = "kudos"): Promise<(Script & { user: User })[]> {
    let conditions = [eq(scripts.status, "active")];
    
    if (genre && genre !== "All") {
      conditions.push(eq(scripts.genre, genre));
    }

    let query = db
      .select()
      .from(scripts)
      .leftJoin(users, eq(scripts.userId, users.id))
      .where(and(...conditions));

    if (sortBy === "kudos") {
      query = query.orderBy(desc(scripts.totalKudosReceived)) as any;
    } else if (sortBy === "recent") {
      query = query.orderBy(desc(scripts.createdAt)) as any;
    } else if (sortBy === "random") {
      query = query.orderBy(sql`RANDOM()`) as any;
    }

    const result = await query;
    
    return result
      .filter((r) => r.users !== null)
      .map((r) => ({
        ...r.scripts,
        user: r.users!,
      }));
  }

  async updateScriptStatus(id: string, status: string): Promise<void> {
    await db.update(scripts).set({ status }).where(eq(scripts.id, id));
  }

  async updateScriptKudos(id: string, kudos: number): Promise<void> {
    await db
      .update(scripts)
      .set({
        totalKudosReceived: sql`${scripts.totalKudosReceived} + ${kudos}`,
      })
      .where(eq(scripts.id, id));
  }

  // Review operations
  async createReview(reviewData: InsertReview): Promise<Review> {
    const [review] = await db.insert(reviews).values(reviewData).returning();
    return review;
  }

  async getReviewsByReviewer(reviewerId: string): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.reviewerId, reviewerId));
  }

  async getReviewCount(reviewerId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(reviews)
      .where(eq(reviews.reviewerId, reviewerId));
    return Number(result[0].count);
  }

  async hasUserReviewedScript(userId: string, scriptId: string): Promise<boolean> {
    const result = await db
      .select()
      .from(reviews)
      .where(and(eq(reviews.reviewerId, userId), eq(reviews.scriptId, scriptId)));
    return result.length > 0;
  }

  // User stats operations
  async getUserStats(userId: string): Promise<UserStats | undefined> {
    const [stats] = await db.select().from(userStats).where(eq(userStats.userId, userId));
    return stats;
  }

  async createUserStats(statsData: InsertUserStats): Promise<UserStats> {
    const [stats] = await db.insert(userStats).values(statsData).returning();
    return stats;
  }

  async updateUserStats(userId: string, updates: Partial<UserStats>): Promise<void> {
    await db
      .update(userStats)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(userStats.userId, userId));
  }

  async incrementUserStatsField(userId: string, field: keyof UserStats, amount: number): Promise<void> {
    if (field === 'userId' || field === 'updatedAt') return;
    
    await db
      .update(userStats)
      .set({
        [field]: sql`${userStats[field]} + ${amount}`,
        updatedAt: new Date(),
      })
      .where(eq(userStats.userId, userId));
  }
}

export const storage = new DatabaseStorage();
