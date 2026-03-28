import { pgTable, text, uuid, numeric, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";

export const merchants = pgTable("merchants", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name"),
  walletAddress: text("wallet_address").unique().notNull(),
  apiKey: text("api_key").unique().notNull(),
  webhookUrl: text("webhook_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const paymentSessions = pgTable("payment_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  merchantId: uuid("merchant_id").references(() => merchants.id),
  amount: numeric("amount").notNull(),
  token: text("token").notNull(),
  label: text("label"),
  status: text("status").default("pending"),
  txHash: text("tx_hash"),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  authId: text("auth_id").unique().notNull(),
  merchantId: uuid("merchant_id").references(() => merchants.id),
  payerAddress: text("payer_address"),
  label: text("label"),
  amountPerPeriod: numeric("amount_per_period").notNull(),
  intervalSeconds: integer("interval_seconds").notNull(),
  maxTotal: numeric("max_total").notNull(),
  totalPaid: numeric("total_paid").default("0"),
  nextDue: timestamp("next_due"),
  tokenAddress: text("token_address").notNull(),
  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  subscriptionId: uuid("subscription_id").references(() => subscriptions.id),
  sessionId: uuid("session_id").references(() => paymentSessions.id),
  txHash: text("tx_hash"),
  amount: numeric("amount").notNull(),
  executedAt: timestamp("executed_at").defaultNow(),
  status: text("status").default("confirmed"),
});

export const webhookLogs = pgTable("webhook_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  merchantId: uuid("merchant_id").references(() => merchants.id),
  eventType: text("event_type").notNull(),
  payload: jsonb("payload").notNull(),
  delivered: boolean("delivered").default(false),
  attempts: integer("attempts").default(0),
  lastAttempt: timestamp("last_attempt"),
  createdAt: timestamp("created_at").defaultNow(),
});
