import { sql } from "drizzle-orm";
import { relations } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for express-session
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table with password authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  passwordHash: varchar("password_hash"),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Auth schemas for validation
export const registerSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
});

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Scripts table
export const scripts = pgTable("scripts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  genre: varchar("genre", { length: 100 }).notNull(),
  logline: text("logline").notNull(),
  filePath: text("file_path").notNull(),
  status: varchar("status", { length: 50 }).notNull().default("pending_review"),
  totalKudosReceived: integer("total_kudos_received").notNull().default(0),
  readCount: integer("read_count").notNull().default(0),
  isSeed: integer("is_seed").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const scriptsRelations = relations(scripts, ({ one, many }) => ({
  user: one(users, {
    fields: [scripts.userId],
    references: [users.id],
  }),
  reviews: many(reviews),
}));

export const insertScriptSchema = createInsertSchema(scripts).omit({
  id: true,
  status: true,
  totalKudosReceived: true,
  createdAt: true,
});

export type InsertScript = z.infer<typeof insertScriptSchema>;
export type Script = typeof scripts.$inferSelect;

// Reviews table
export const reviews = pgTable("reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reviewerId: varchar("reviewer_id").notNull().references(() => users.id),
  scriptId: varchar("script_id").notNull().references(() => scripts.id),
  kudosGiven: integer("kudos_given").notNull(),
  reviewText: text("review_text"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const reviewsRelations = relations(reviews, ({ one }) => ({
  reviewer: one(users, {
    fields: [reviews.reviewerId],
    references: [users.id],
  }),
  script: one(scripts, {
    fields: [reviews.scriptId],
    references: [scripts.id],
  }),
}));

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;

// User stats table
export const userStats = pgTable("user_stats", {
  userId: varchar("user_id").primaryKey().references(() => users.id),
  kudosToDistribute: integer("kudos_to_distribute").notNull().default(0),
  reviewsCompleted: integer("reviews_completed").notNull().default(0),
  scriptsUploaded: integer("scripts_uploaded").notNull().default(0),
  totalKudosReceived: integer("total_kudos_received").notNull().default(0),
  kudosCashedOut: integer("kudos_cashed_out").notNull().default(0),
  purchasedKudos: integer("purchased_kudos").notNull().default(0),
  spentKudos: integer("spent_kudos").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const userStatsRelations = relations(userStats, ({ one }) => ({
  user: one(users, {
    fields: [userStats.userId],
    references: [users.id],
  }),
}));

export type UserStats = typeof userStats.$inferSelect;
export type InsertUserStats = typeof userStats.$inferInsert;

// Payout requests table
export const payoutRequests = pgTable("payout_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  kudosAmount: integer("kudos_amount").notNull(),
  dollarAmount: integer("dollar_amount").notNull(),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  stripePayoutId: varchar("stripe_payout_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  processedAt: timestamp("processed_at"),
});

export const payoutRequestsRelations = relations(payoutRequests, ({ one }) => ({
  user: one(users, {
    fields: [payoutRequests.userId],
    references: [users.id],
  }),
}));

export const insertPayoutRequestSchema = createInsertSchema(payoutRequests).omit({
  id: true,
  status: true,
  stripePayoutId: true,
  createdAt: true,
  processedAt: true,
});

export type InsertPayoutRequest = z.infer<typeof insertPayoutRequestSchema>;
export type PayoutRequest = typeof payoutRequests.$inferSelect;

// Upload payments table - tracks $100 payments for screenplay uploads
export const uploadPayments = pgTable("upload_payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  stripeSessionId: varchar("stripe_session_id").unique(),
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  amount: integer("amount").notNull().default(10000), // $100 in cents
  status: varchar("status", { length: 50 }).notNull().default("pending"), // pending, completed, failed
  used: integer("used").notNull().default(0), // 0 = unused, 1 = used for upload
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const uploadPaymentsRelations = relations(uploadPayments, ({ one }) => ({
  user: one(users, {
    fields: [uploadPayments.userId],
    references: [users.id],
  }),
}));

export type UploadPayment = typeof uploadPayments.$inferSelect;
export type InsertUploadPayment = typeof uploadPayments.$inferInsert;

// Kudos purchases table - tracks Stripe purchases for kudos
export const kudosPurchases = pgTable("kudos_purchases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  stripeSessionId: varchar("stripe_session_id").unique(),
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  kudosAmount: integer("kudos_amount").notNull(),
  dollarAmount: integer("dollar_amount").notNull(), // in cents
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const kudosPurchasesRelations = relations(kudosPurchases, ({ one }) => ({
  user: one(users, {
    fields: [kudosPurchases.userId],
    references: [users.id],
  }),
}));

export type KudosPurchase = typeof kudosPurchases.$inferSelect;
export type InsertKudosPurchase = typeof kudosPurchases.$inferInsert;

// Script access table - tracks paid access to scripts
export const scriptAccess = pgTable("script_access", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  scriptId: varchar("script_id").notNull().references(() => scripts.id),
  kudosPaid: integer("kudos_paid").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const scriptAccessRelations = relations(scriptAccess, ({ one }) => ({
  user: one(users, {
    fields: [scriptAccess.userId],
    references: [users.id],
  }),
  script: one(scripts, {
    fields: [scriptAccess.scriptId],
    references: [scripts.id],
  }),
}));

export type ScriptAccess = typeof scriptAccess.$inferSelect;
export type InsertScriptAccess = typeof scriptAccess.$inferInsert;
