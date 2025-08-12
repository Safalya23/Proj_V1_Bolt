import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  userType: varchar("user_type").notNull().default('user'), // 'user', 'ngo', 'admin'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Enums
export const eventTypeEnum = pgEnum("event_type", [
  "flood",
  "earthquake", 
  "cyclone",
  "fire",
  "landslide",
  "drought",
  "tsunami",
  "storm",
  "other"
]);

export const severityEnum = pgEnum("severity", [
  "low",
  "medium", 
  "high",
  "critical"
]);

export const eventStatusEnum = pgEnum("event_status", [
  "active",
  "resolved",
  "monitoring"
]);

export const campaignStatusEnum = pgEnum("campaign_status", [
  "active",
  "completed",
  "cancelled"
]);

export const pledgeStatusEnum = pgEnum("pledge_status", [
  "pending",
  "confirmed",
  "fulfilled",
  "cancelled"
]);

// Core tables
export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  eventType: eventTypeEnum("event_type").notNull(),
  severity: severityEnum("severity").notNull(),
  status: eventStatusEnum("status").notNull().default("active"),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  location: text("location").notNull(),
  state: varchar("state"),
  district: varchar("district"),
  affectedCount: integer("affected_count"),
  verificationStatus: varchar("verification_status").notNull().default("unverified"), // unverified, verified, false_alarm
  source: varchar("source").notNull(), // api, user_report, news, social_media
  sourceUrl: varchar("source_url"),
  imageUrl: varchar("image_url"),
  magnitude: decimal("magnitude", { precision: 3, scale: 1 }), // For earthquakes
  forecast: jsonb("forecast"), // Weather forecast data
  metadata: jsonb("metadata"), // Additional event-specific data
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const rawScrapes = pgTable("raw_scrapes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  source: varchar("source").notNull(),
  url: varchar("url"),
  rawData: jsonb("raw_data").notNull(),
  processedEventId: varchar("processed_event_id"),
  processed: boolean("processed").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const ngos = pgTable("ngos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  registrationNumber: varchar("registration_number"),
  contactEmail: varchar("contact_email").notNull(),
  contactPhone: varchar("contact_phone"),
  address: text("address"),
  website: varchar("website"),
  focusAreas: jsonb("focus_areas"), // Array of disaster types they specialize in
  verificationStatus: varchar("verification_status").notNull().default("pending"), // pending, verified, rejected
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const campaigns = pgTable("campaigns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ngoId: varchar("ngo_id").notNull(),
  eventId: varchar("event_id"),
  title: text("title").notNull(),
  description: text("description").notNull(),
  goalAmount: decimal("goal_amount", { precision: 12, scale: 2 }),
  raisedAmount: decimal("raised_amount", { precision: 12, scale: 2 }).notNull().default("0"),
  status: campaignStatusEnum("status").notNull().default("active"),
  resourcesNeeded: jsonb("resources_needed"), // Array of resource types
  targetLocation: text("target_location"),
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date"),
  imageUrl: varchar("image_url"),
  urgencyLevel: severityEnum("urgency_level").notNull().default("medium"),
  volunteersNeeded: integer("volunteers_needed"),
  volunteersRegistered: integer("volunteers_registered").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const pledges = pgTable("pledges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  campaignId: varchar("campaign_id").notNull(),
  userId: varchar("user_id").notNull(),
  pledgeType: varchar("pledge_type").notNull(), // money, items, volunteer_time
  amount: decimal("amount", { precision: 12, scale: 2 }), // For money pledges
  itemDescription: text("item_description"), // For item pledges
  volunteerHours: integer("volunteer_hours"), // For volunteer pledges
  status: pledgeStatusEnum("status").notNull().default("pending"),
  message: text("message"),
  isAnonymous: boolean("is_anonymous").notNull().default(false),
  scheduledPickupDate: timestamp("scheduled_pickup_date"),
  contactInfo: jsonb("contact_info"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const reports = pgTable("reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  title: text("title").notNull(),
  description: text("description").notNull(),
  eventType: eventTypeEnum("event_type").notNull(),
  severity: severityEnum("severity").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  location: text("location").notNull(),
  imageUrl: varchar("image_url"),
  contactInfo: jsonb("contact_info"),
  verificationStatus: varchar("verification_status").notNull().default("pending"), // pending, verified, rejected
  processedEventId: varchar("processed_event_id"), // Links to events table if verified
  createdAt: timestamp("created_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: varchar("type").notNull(), // event_alert, campaign_update, system
  relatedId: varchar("related_id"), // ID of related event/campaign
  channels: jsonb("channels"), // Array of notification channels: push, email, sms
  isRead: boolean("is_read").notNull().default(false),
  sentAt: timestamp("sent_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  ngos: many(ngos),
  pledges: many(pledges),
  reports: many(reports),
  notifications: many(notifications),
}));

export const eventsRelations = relations(events, ({ many }) => ({
  campaigns: many(campaigns),
}));

export const ngosRelations = relations(ngos, ({ one, many }) => ({
  user: one(users, {
    fields: [ngos.userId],
    references: [users.id],
  }),
  campaigns: many(campaigns),
}));

export const campaignsRelations = relations(campaigns, ({ one, many }) => ({
  ngo: one(ngos, {
    fields: [campaigns.ngoId],
    references: [ngos.id],
  }),
  event: one(events, {
    fields: [campaigns.eventId],
    references: [events.id],
  }),
  pledges: many(pledges),
}));

export const pledgesRelations = relations(pledges, ({ one }) => ({
  campaign: one(campaigns, {
    fields: [pledges.campaignId],
    references: [campaigns.id],
  }),
  user: one(users, {
    fields: [pledges.userId],
    references: [users.id],
  }),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  user: one(users, {
    fields: [reports.userId],
    references: [users.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNgoSchema = createInsertSchema(ngos).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCampaignSchema = createInsertSchema(campaigns).omit({
  id: true,
  raisedAmount: true,
  volunteersRegistered: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPledgeSchema = createInsertSchema(pledges).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  createdAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Ngo = typeof ngos.$inferSelect;
export type InsertNgo = z.infer<typeof insertNgoSchema>;
export type Campaign = typeof campaigns.$inferSelect;
export type InsertCampaign = z.infer<typeof insertCampaignSchema>;
export type Pledge = typeof pledges.$inferSelect;
export type InsertPledge = z.infer<typeof insertPledgeSchema>;
export type Report = typeof reports.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
