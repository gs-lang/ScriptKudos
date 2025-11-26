import {
  users,
  scripts,
  reviews,
  userStats,
  payoutRequests,
  uploadPayments,
  kudosPurchases,
  scriptAccess,
  type User,
  type UpsertUser,
  type Script,
  type InsertScript,
  type Review,
  type InsertReview,
  type UserStats,
  type InsertUserStats,
  type PayoutRequest,
  type InsertPayoutRequest,
  type UploadPayment,
  type InsertUploadPayment,
  type KudosPurchase,
  type InsertKudosPurchase,
  type ScriptAccess,
  type InsertScriptAccess,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, sql, and, notInArray } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: Omit<UpsertUser, 'id'>): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Script operations
  createScript(script: InsertScript): Promise<Script>;
  getScript(id: string): Promise<Script | undefined>;
  getScriptWithUser(id: string): Promise<(Script & { user: User }) | undefined>;
  getScriptsByUser(userId: string): Promise<Script[]>;
  getActiveScripts(genre?: string, sortBy?: string, search?: string): Promise<(Script & { user: User })[]>;
  updateScriptStatus(id: string, status: string): Promise<void>;
  updateScriptKudos(id: string, kudos: number): Promise<void>;
  getNextScriptForReview(userId: string, skipIds?: string[]): Promise<(Script & { user: User }) | undefined>;
  incrementScriptReadCount(scriptId: string): Promise<void>;
  createSeedScript(script: InsertScript & { isSeed: number }): Promise<Script>;

  // Review operations
  createReview(review: InsertReview): Promise<Review>;
  getReviewsByReviewer(reviewerId: string): Promise<Review[]>;
  getReviewsByReviewerWithScripts(reviewerId: string): Promise<(Review & { script: Script })[]>;
  getReviewCount(reviewerId: string): Promise<number>;
  hasUserReviewedScript(userId: string, scriptId: string): Promise<boolean>;

  // User stats operations
  getUserStats(userId: string): Promise<UserStats | undefined>;
  createUserStats(stats: InsertUserStats): Promise<UserStats>;
  updateUserStats(userId: string, updates: Partial<UserStats>): Promise<void>;
  incrementUserStatsField(userId: string, field: keyof UserStats, amount: number): Promise<void>;

  // Upload payment operations
  createUploadPayment(payment: InsertUploadPayment): Promise<UploadPayment>;
  getUploadPaymentBySessionId(sessionId: string): Promise<UploadPayment | undefined>;
  getUnusedUploadPayment(userId: string): Promise<UploadPayment | undefined>;
  markUploadPaymentComplete(sessionId: string, paymentIntentId: string): Promise<void>;
  markUploadPaymentUsed(paymentId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: Omit<UpsertUser, 'id'>): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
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

  async getActiveScripts(genre?: string, sortBy: string = "kudos", search?: string): Promise<(Script & { user: User })[]> {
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

    let result = await query;
    
    if (search && search.trim()) {
      const searchLower = search.toLowerCase().trim();
      result = result.filter((r) => {
        const titleMatch = r.scripts.title.toLowerCase().includes(searchLower);
        const genreMatch = r.scripts.genre.toLowerCase().includes(searchLower);
        const loglineMatch = r.scripts.logline?.toLowerCase().includes(searchLower);
        const firstNameMatch = r.users?.firstName?.toLowerCase().includes(searchLower);
        const lastNameMatch = r.users?.lastName?.toLowerCase().includes(searchLower);
        const emailMatch = r.users?.email?.toLowerCase().includes(searchLower);
        return titleMatch || genreMatch || loglineMatch || firstNameMatch || lastNameMatch || emailMatch;
      });
    }
    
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

  async getNextScriptForReview(userId: string, skipIds: string[] = []): Promise<(Script & { user: User }) | undefined> {
    const reviewedScripts = await db
      .select({ scriptId: reviews.scriptId })
      .from(reviews)
      .where(eq(reviews.reviewerId, userId));
    
    const reviewedIds = reviewedScripts.map(r => r.scriptId);
    const excludeIds = [...reviewedIds, ...skipIds];
    
    const conditions = [
      eq(scripts.status, "active"),
      sql`${scripts.userId} != ${userId}`
    ];
    
    if (excludeIds.length > 0) {
      conditions.push(notInArray(scripts.id, excludeIds));
    }
    
    const result = await db
      .select()
      .from(scripts)
      .leftJoin(users, eq(scripts.userId, users.id))
      .where(and(...conditions))
      .orderBy(asc(scripts.readCount), sql`RANDOM()`)
      .limit(1);
    
    if (result.length === 0 || result[0].users === null) return undefined;
    
    return {
      ...result[0].scripts,
      user: result[0].users!,
    };
  }

  async incrementScriptReadCount(scriptId: string): Promise<void> {
    await db
      .update(scripts)
      .set({
        readCount: sql`${scripts.readCount} + 1`,
      })
      .where(eq(scripts.id, scriptId));
  }

  async createSeedScript(scriptData: InsertScript & { isSeed: number }): Promise<Script> {
    const [script] = await db.insert(scripts).values({
      ...scriptData,
      status: "active",
    }).returning();
    return script;
  }

  // Review operations
  async createReview(reviewData: InsertReview): Promise<Review> {
    const [review] = await db.insert(reviews).values(reviewData).returning();
    return review;
  }

  async getReviewsByReviewer(reviewerId: string): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.reviewerId, reviewerId));
  }

  async getReviewsByReviewerWithScripts(reviewerId: string): Promise<(Review & { script: Script })[]> {
    const result = await db
      .select()
      .from(reviews)
      .leftJoin(scripts, eq(reviews.scriptId, scripts.id))
      .where(eq(reviews.reviewerId, reviewerId))
      .orderBy(desc(reviews.createdAt));
    
    return result
      .filter((r) => r.scripts !== null)
      .map((r) => ({
        ...r.reviews,
        script: r.scripts!,
      }));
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

  async getReviewsForScript(scriptId: string): Promise<(Review & { reviewer: User })[]> {
    const result = await db
      .select()
      .from(reviews)
      .leftJoin(users, eq(reviews.reviewerId, users.id))
      .where(eq(reviews.scriptId, scriptId))
      .orderBy(desc(reviews.createdAt));
    
    return result
      .filter((r) => r.users !== null)
      .map((r) => ({
        ...r.reviews,
        reviewer: r.users!,
      }));
  }

  async getTrendingScripts(limit: number = 10): Promise<(Script & { user: User })[]> {
    const result = await db
      .select()
      .from(scripts)
      .leftJoin(users, eq(scripts.userId, users.id))
      .where(eq(scripts.status, "active"))
      .orderBy(desc(scripts.totalKudosReceived))
      .limit(limit);
    
    return result
      .filter((r) => r.users !== null)
      .map((r) => ({
        ...r.scripts,
        user: r.users!,
      }));
  }

  async getTopWriters(limit: number = 10): Promise<(UserStats & { user: User })[]> {
    const result = await db
      .select()
      .from(userStats)
      .leftJoin(users, eq(userStats.userId, users.id))
      .orderBy(desc(userStats.totalKudosReceived))
      .limit(limit);
    
    return result
      .filter((r) => r.users !== null && r.user_stats.totalKudosReceived > 0)
      .map((r) => ({
        ...r.user_stats,
        user: r.users!,
      }));
  }

  // User stats operations
  async getUserStats(userId: string): Promise<UserStats | undefined> {
    const [stats] = await db.select().from(userStats).where(eq(userStats.userId, userId));
    return stats;
  }

  async createUserStats(statsData: InsertUserStats): Promise<UserStats> {
    const result = await db
      .insert(userStats)
      .values(statsData)
      .onConflictDoNothing({ target: userStats.userId })
      .returning();
    if (result.length > 0) {
      return result[0];
    }
    const [existingStats] = await db.select().from(userStats).where(eq(userStats.userId, statsData.userId));
    return existingStats;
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

  // Payout operations
  async createPayoutRequest(request: InsertPayoutRequest): Promise<PayoutRequest> {
    const [payout] = await db.insert(payoutRequests).values(request).returning();
    return payout;
  }

  async getPayoutRequestsByUser(userId: string): Promise<PayoutRequest[]> {
    return await db
      .select()
      .from(payoutRequests)
      .where(eq(payoutRequests.userId, userId))
      .orderBy(desc(payoutRequests.createdAt));
  }

  async updatePayoutRequest(id: string, updates: Partial<PayoutRequest>): Promise<void> {
    await db.update(payoutRequests).set(updates).where(eq(payoutRequests.id, id));
  }

  async getAvailableKudosBalance(userId: string): Promise<number> {
    const stats = await this.getUserStats(userId);
    if (!stats) return 0;
    return stats.totalKudosReceived - stats.kudosCashedOut;
  }

  async processCashoutTransaction(userId: string, kudosAmount: number): Promise<{ success: boolean; payout?: PayoutRequest; error?: string }> {
    return await db.transaction(async (tx) => {
      const [stats] = await tx
        .select()
        .from(userStats)
        .where(eq(userStats.userId, userId))
        .for("update");

      if (!stats) {
        return { success: false, error: "User stats not found" };
      }

      const availableBalance = stats.totalKudosReceived - stats.kudosCashedOut;
      if (kudosAmount > availableBalance) {
        return { success: false, error: "Insufficient kudos balance" };
      }

      const [payout] = await tx
        .insert(payoutRequests)
        .values({
          userId,
          kudosAmount,
          dollarAmount: kudosAmount,
        })
        .returning();

      await tx
        .update(userStats)
        .set({
          kudosCashedOut: sql`${userStats.kudosCashedOut} + ${kudosAmount}`,
          updatedAt: new Date(),
        })
        .where(eq(userStats.userId, userId));

      return { success: true, payout };
    });
  }

  // Upload payment operations
  async createUploadPayment(paymentData: InsertUploadPayment): Promise<UploadPayment> {
    const [payment] = await db.insert(uploadPayments).values(paymentData).returning();
    return payment;
  }

  async getUploadPaymentBySessionId(sessionId: string): Promise<UploadPayment | undefined> {
    const [payment] = await db
      .select()
      .from(uploadPayments)
      .where(eq(uploadPayments.stripeSessionId, sessionId));
    return payment;
  }

  async getUnusedUploadPayment(userId: string): Promise<UploadPayment | undefined> {
    const [payment] = await db
      .select()
      .from(uploadPayments)
      .where(and(
        eq(uploadPayments.userId, userId),
        eq(uploadPayments.status, "completed"),
        eq(uploadPayments.used, 0)
      ))
      .orderBy(asc(uploadPayments.createdAt));
    return payment;
  }

  async markUploadPaymentComplete(sessionId: string, paymentIntentId: string): Promise<void> {
    await db
      .update(uploadPayments)
      .set({
        status: "completed",
        stripePaymentIntentId: paymentIntentId,
        completedAt: new Date(),
      })
      .where(eq(uploadPayments.stripeSessionId, sessionId));
  }

  async markUploadPaymentUsed(paymentId: string): Promise<void> {
    await db
      .update(uploadPayments)
      .set({ used: 1 })
      .where(eq(uploadPayments.id, paymentId));
  }

  async createScriptWithPayment(
    scriptData: InsertScript, 
    paymentId: string
  ): Promise<{ success: boolean; script?: Script; error?: string }> {
    return await db.transaction(async (tx) => {
      // Lock and verify the payment is still unused
      const [payment] = await tx
        .select()
        .from(uploadPayments)
        .where(and(
          eq(uploadPayments.id, paymentId),
          eq(uploadPayments.status, "completed"),
          eq(uploadPayments.used, 0)
        ))
        .for("update");

      if (!payment) {
        return { success: false, error: "Valid payment not found or already used" };
      }

      // Create the script
      const [script] = await tx.insert(scripts).values(scriptData).returning();

      // Mark payment as used
      await tx
        .update(uploadPayments)
        .set({ used: 1 })
        .where(eq(uploadPayments.id, paymentId));

      // Update user stats
      const [existingStats] = await tx
        .select()
        .from(userStats)
        .where(eq(userStats.userId, scriptData.userId));

      if (!existingStats) {
        await tx.insert(userStats).values({
          userId: scriptData.userId,
          kudosToDistribute: 50,
          reviewsCompleted: 0,
          scriptsUploaded: 1,
          totalKudosReceived: 0,
        });
      } else {
        await tx
          .update(userStats)
          .set({
            kudosToDistribute: sql`${userStats.kudosToDistribute} + 50`,
            scriptsUploaded: sql`${userStats.scriptsUploaded} + 1`,
            updatedAt: new Date(),
          })
          .where(eq(userStats.userId, scriptData.userId));
      }

      return { success: true, script };
    });
  }

  // Kudos purchase operations
  async createKudosPurchase(purchaseData: InsertKudosPurchase): Promise<KudosPurchase> {
    const [purchase] = await db.insert(kudosPurchases).values(purchaseData).returning();
    return purchase;
  }

  async getKudosPurchaseBySessionId(sessionId: string): Promise<KudosPurchase | undefined> {
    const [purchase] = await db
      .select()
      .from(kudosPurchases)
      .where(eq(kudosPurchases.stripeSessionId, sessionId));
    return purchase;
  }

  async completeKudosPurchase(sessionId: string, paymentIntentId: string, userId: string, kudosAmount: number): Promise<{ success: boolean; error?: string }> {
    return await db.transaction(async (tx) => {
      // Update the purchase record
      const [purchase] = await tx
        .select()
        .from(kudosPurchases)
        .where(and(
          eq(kudosPurchases.stripeSessionId, sessionId),
          eq(kudosPurchases.status, "pending")
        ))
        .for("update");

      if (!purchase) {
        return { success: false, error: "Purchase not found or already completed" };
      }

      if (purchase.userId !== userId) {
        return { success: false, error: "Purchase does not belong to this user" };
      }

      await tx
        .update(kudosPurchases)
        .set({
          status: "completed",
          stripePaymentIntentId: paymentIntentId,
          completedAt: new Date(),
        })
        .where(eq(kudosPurchases.stripeSessionId, sessionId));

      // Update user stats with purchased kudos
      const [existingStats] = await tx
        .select()
        .from(userStats)
        .where(eq(userStats.userId, userId));

      if (!existingStats) {
        await tx.insert(userStats).values({
          userId,
          kudosToDistribute: 0,
          reviewsCompleted: 0,
          scriptsUploaded: 0,
          totalKudosReceived: 0,
          purchasedKudos: kudosAmount,
          spentKudos: 0,
        });
      } else {
        await tx
          .update(userStats)
          .set({
            purchasedKudos: sql`${userStats.purchasedKudos} + ${kudosAmount}`,
            updatedAt: new Date(),
          })
          .where(eq(userStats.userId, userId));
      }

      return { success: true };
    });
  }

  // Script access operations
  async hasScriptAccess(userId: string, scriptId: string): Promise<boolean> {
    const [access] = await db
      .select()
      .from(scriptAccess)
      .where(and(
        eq(scriptAccess.userId, userId),
        eq(scriptAccess.scriptId, scriptId)
      ));
    return !!access;
  }

  async getScriptAccessPrice(scriptId: string): Promise<number> {
    // Get review count and total kudos for the script
    const [script] = await db
      .select()
      .from(scripts)
      .where(eq(scripts.id, scriptId));

    if (!script) return 5; // Default minimum price

    const reviewCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(reviews)
      .where(eq(reviews.scriptId, scriptId));

    const count = Number(reviewCount[0]?.count) || 0;
    
    if (count === 0) {
      return 5; // Minimum price for scripts with no reviews
    }

    const averageKudos = script.totalKudosReceived / count;
    const accessPrice = Math.ceil(averageKudos * 0.5); // 50% of average

    return Math.max(5, accessPrice); // Minimum of 5 kudos
  }

  async purchaseScriptAccess(userId: string, scriptId: string, kudosToPay: number): Promise<{ success: boolean; error?: string }> {
    return await db.transaction(async (tx) => {
      // Lock user stats
      const [stats] = await tx
        .select()
        .from(userStats)
        .where(eq(userStats.userId, userId))
        .for("update");

      if (!stats) {
        return { success: false, error: "User stats not found" };
      }

      // Calculate available purchased kudos
      const availablePurchasedKudos = stats.purchasedKudos - stats.spentKudos;
      if (kudosToPay > availablePurchasedKudos) {
        return { success: false, error: "Insufficient kudos balance" };
      }

      // Check if user already has access
      const [existingAccess] = await tx
        .select()
        .from(scriptAccess)
        .where(and(
          eq(scriptAccess.userId, userId),
          eq(scriptAccess.scriptId, scriptId)
        ));

      if (existingAccess) {
        return { success: false, error: "Already have access to this script" };
      }

      // Get script to credit the owner
      const [script] = await tx
        .select()
        .from(scripts)
        .where(eq(scripts.id, scriptId));

      if (!script) {
        return { success: false, error: "Script not found" };
      }

      // Create access record
      await tx.insert(scriptAccess).values({
        userId,
        scriptId,
        kudosPaid: kudosToPay,
      });

      // Deduct kudos from purchaser
      await tx
        .update(userStats)
        .set({
          spentKudos: sql`${userStats.spentKudos} + ${kudosToPay}`,
          updatedAt: new Date(),
        })
        .where(eq(userStats.userId, userId));

      // Credit script owner
      await tx
        .update(userStats)
        .set({
          totalKudosReceived: sql`${userStats.totalKudosReceived} + ${kudosToPay}`,
          updatedAt: new Date(),
        })
        .where(eq(userStats.userId, script.userId));

      // Update script total kudos
      await tx
        .update(scripts)
        .set({
          totalKudosReceived: sql`${scripts.totalKudosReceived} + ${kudosToPay}`,
        })
        .where(eq(scripts.id, scriptId));

      return { success: true };
    });
  }

  async tipScript(userId: string, scriptId: string, kudosAmount: number): Promise<{ success: boolean; error?: string }> {
    return await db.transaction(async (tx) => {
      // Lock user stats
      const [stats] = await tx
        .select()
        .from(userStats)
        .where(eq(userStats.userId, userId))
        .for("update");

      if (!stats) {
        return { success: false, error: "User stats not found" };
      }

      // Calculate available purchased kudos
      const availablePurchasedKudos = stats.purchasedKudos - stats.spentKudos;
      if (kudosAmount > availablePurchasedKudos) {
        return { success: false, error: "Insufficient kudos balance" };
      }

      // Verify user has access to the script (either purchased or reviewed)
      const [access] = await tx
        .select()
        .from(scriptAccess)
        .where(and(
          eq(scriptAccess.userId, userId),
          eq(scriptAccess.scriptId, scriptId)
        ));

      const [review] = await tx
        .select()
        .from(reviews)
        .where(and(
          eq(reviews.reviewerId, userId),
          eq(reviews.scriptId, scriptId)
        ));

      if (!access && !review) {
        return { success: false, error: "Must have access to script before tipping" };
      }

      // Get script to credit the owner
      const [script] = await tx
        .select()
        .from(scripts)
        .where(eq(scripts.id, scriptId));

      if (!script) {
        return { success: false, error: "Script not found" };
      }

      // Deduct kudos from tipper
      await tx
        .update(userStats)
        .set({
          spentKudos: sql`${userStats.spentKudos} + ${kudosAmount}`,
          updatedAt: new Date(),
        })
        .where(eq(userStats.userId, userId));

      // Credit script owner
      await tx
        .update(userStats)
        .set({
          totalKudosReceived: sql`${userStats.totalKudosReceived} + ${kudosAmount}`,
          updatedAt: new Date(),
        })
        .where(eq(userStats.userId, script.userId));

      // Update script total kudos
      await tx
        .update(scripts)
        .set({
          totalKudosReceived: sql`${scripts.totalKudosReceived} + ${kudosAmount}`,
        })
        .where(eq(scripts.id, scriptId));

      return { success: true };
    });
  }

  async getAvailablePurchasedKudos(userId: string): Promise<number> {
    const stats = await this.getUserStats(userId);
    if (!stats) return 0;
    return stats.purchasedKudos - stats.spentKudos;
  }
}

export const storage = new DatabaseStorage();
