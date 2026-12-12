import { integer, primaryKey, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const reviews = sqliteTable("reviews", {
  userId: text("user_id").notNull(),
  targetId: text("target_id").notNull(),
  verdict: text("verdict").notNull(),
  evidence: text("evidence").notNull(),
  eventDay: text("event_day"),
  createdAt: integer("created_at").notNull(),
}, table => [primaryKey({ columns: [table.userId, table.targetId] })]);

export const gaiaClaims = sqliteTable("gaia_claims", {
  id: text("id").primaryKey(),
  dataset: text("dataset").notNull(),
  source: text("source").notNull(),
  period: real("period").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const savedClaims = sqliteTable("gaia_saved_claims", {
  userId: text("user_id").notNull(),
  claimId: text("claim_id").notNull().references(() => gaiaClaims.id),
}, table => [primaryKey({columns:[table.userId,table.claimId]})]);

export const surveyReviews = sqliteTable("survey_reviews", {
  dataset: text("dataset").notNull(),
  pass: integer("pass").notNull(),
  keyHash: text("key_hash").notNull().unique(),
  id: text("id").notNull().unique(),
  expires: integer("expires").notNull(),
  finding: text("finding"),
  result: text("result"),
  submitted: integer("submitted"),
  followup: integer("followup", {mode:"boolean"}).notNull().default(false),
}, table => [primaryKey({columns:[table.dataset, table.pass]})]);

// Each successful reservation has its own immutable record. The queue slot
// above can change hands after expiry without erasing the previous checkout.
export const surveyCheckouts = sqliteTable("survey_checkouts", {
  id: text("id").primaryKey(),
  keyHash: text("key_hash").notNull().unique(),
  dataset: text("dataset").notNull(),
  pass: integer("pass").notNull(),
  purpose: text("purpose", {enum:["first", "repeat", "followup"]}).notNull(),
  started: integer("started").notNull(),
  expires: integer("expires").notNull(),
  search: text("search").notNull(),
  method: text("method").notNull(),
  verifier: text("verifier").notNull(),
  earlySha256: text("early_sha256").notNull(),
  seriesSha256: text("series_sha256").notNull(),
});
