import {
  users,
  events,
  ngos,
  campaigns,
  pledges,
  reports,
  notifications,
  type User,
  type UpsertUser,
  type Event,
  type InsertEvent,
  type Ngo,
  type InsertNgo,
  type Campaign,
  type InsertCampaign,
  type Pledge,
  type InsertPledge,
  type Report,
  type InsertReport,
  type Notification,
  type InsertNotification,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, sql, count, sum, inArray } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Event operations
  getEvents(filters?: {
    eventType?: string;
    severity?: string[];
    dateRange?: string;
    limit?: number;
  }): Promise<Event[]>;
  getEventById(id: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: string, updates: Partial<InsertEvent>): Promise<Event>;
  
  // NGO operations
  getNgos(): Promise<Ngo[]>;
  getNgoById(id: string): Promise<Ngo | undefined>;
  getNgoByUserId(userId: string): Promise<Ngo | undefined>;
  createNgo(ngo: InsertNgo): Promise<Ngo>;
  updateNgo(id: string, updates: Partial<InsertNgo>): Promise<Ngo>;
  
  // Campaign operations
  getCampaigns(filters?: {
    ngoId?: string;
    status?: string;
    limit?: number;
  }): Promise<Campaign[]>;
  getCampaignById(id: string): Promise<Campaign | undefined>;
  createCampaign(campaign: InsertCampaign): Promise<Campaign>;
  updateCampaign(id: string, updates: Partial<InsertCampaign>): Promise<Campaign>;
  
  // Pledge operations
  getPledges(filters?: {
    campaignId?: string;
    userId?: string;
    status?: string;
  }): Promise<Pledge[]>;
  createPledge(pledge: InsertPledge): Promise<Pledge>;
  updatePledge(id: string, updates: Partial<InsertPledge>): Promise<Pledge>;
  
  // Report operations
  getReports(filters?: {
    verificationStatus?: string;
    userId?: string;
  }): Promise<Report[]>;
  createReport(report: InsertReport): Promise<Report>;
  updateReport(id: string, updates: Partial<InsertReport>): Promise<Report>;
  
  // Notification operations
  getNotifications(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<void>;
  
  // Statistics
  getEventStats(): Promise<{
    critical: number;
    high: number;
    medium: number;
    low: number;
    activeNgos: number;
    totalCampaigns: number;
  }>;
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

  // Event operations
  async getEvents(filters?: {
    eventType?: string;
    severity?: string[];
    dateRange?: string;
    limit?: number;
  }): Promise<Event[]> {
    let query = db.select().from(events);
    
    const conditions = [];
    
    if (filters?.eventType && filters.eventType !== "all") {
      conditions.push(eq(events.eventType, filters.eventType as any));
    }
    
    if (filters?.severity?.length) {
      conditions.push(inArray(events.severity, filters.severity));
    }
    
    if (filters?.dateRange) {
      const now = new Date();
      let startDate: Date;
      
      switch (filters.dateRange) {
        case '24h':
          startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          break;
        case '3d':
          startDate = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
          break;
        case '7d':
        default:
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
      }
      
      conditions.push(gte(events.createdAt, startDate));
    } else {
      // Default to last 7 days
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      conditions.push(gte(events.createdAt, sevenDaysAgo));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    const result = await query
      .orderBy(desc(events.createdAt))
      .limit(filters?.limit || 50);
    
    return result;
  }

  async getEventById(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
  }

  async updateEvent(id: string, updates: Partial<InsertEvent>): Promise<Event> {
    const [updatedEvent] = await db
      .update(events)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(events.id, id))
      .returning();
    return updatedEvent;
  }

  // NGO operations
  async getNgos(): Promise<Ngo[]> {
    return await db
      .select()
      .from(ngos)
      .where(eq(ngos.isActive, true))
      .orderBy(desc(ngos.createdAt));
  }

  async getNgoById(id: string): Promise<Ngo | undefined> {
    const [ngo] = await db.select().from(ngos).where(eq(ngos.id, id));
    return ngo;
  }

  async getNgoByUserId(userId: string): Promise<Ngo | undefined> {
    const [ngo] = await db.select().from(ngos).where(eq(ngos.userId, userId));
    return ngo;
  }

  async createNgo(ngo: InsertNgo): Promise<Ngo> {
    const [newNgo] = await db.insert(ngos).values(ngo).returning();
    return newNgo;
  }

  async updateNgo(id: string, updates: Partial<InsertNgo>): Promise<Ngo> {
    const [updatedNgo] = await db
      .update(ngos)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(ngos.id, id))
      .returning();
    return updatedNgo;
  }

  // Campaign operations
  async getCampaigns(filters?: {
    ngoId?: string;
    status?: string;
    limit?: number;
  }): Promise<Campaign[]> {
    let query = db.select().from(campaigns);
    
    const conditions = [];
    
    if (filters?.ngoId) {
      conditions.push(eq(campaigns.ngoId, filters.ngoId));
    }
    
    if (filters?.status) {
      conditions.push(eq(campaigns.status, filters.status as any));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query
      .orderBy(desc(campaigns.createdAt))
      .limit(filters?.limit || 20);
  }

  async getCampaignById(id: string): Promise<Campaign | undefined> {
    const [campaign] = await db.select().from(campaigns).where(eq(campaigns.id, id));
    return campaign;
  }

  async createCampaign(campaign: InsertCampaign): Promise<Campaign> {
    const [newCampaign] = await db.insert(campaigns).values(campaign).returning();
    return newCampaign;
  }

  async updateCampaign(id: string, updates: Partial<InsertCampaign>): Promise<Campaign> {
    const [updatedCampaign] = await db
      .update(campaigns)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(campaigns.id, id))
      .returning();
    return updatedCampaign;
  }

  // Pledge operations
  async getPledges(filters?: {
    campaignId?: string;
    userId?: string;
    status?: string;
  }): Promise<Pledge[]> {
    let query = db.select().from(pledges);
    
    const conditions = [];
    
    if (filters?.campaignId) {
      conditions.push(eq(pledges.campaignId, filters.campaignId));
    }
    
    if (filters?.userId) {
      conditions.push(eq(pledges.userId, filters.userId));
    }
    
    if (filters?.status) {
      conditions.push(eq(pledges.status, filters.status as any));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(pledges.createdAt));
  }

  async createPledge(pledge: InsertPledge): Promise<Pledge> {
    const [newPledge] = await db.insert(pledges).values(pledge).returning();
    
    // Update campaign raised amount if it's a money pledge
    if (pledge.amount && pledge.pledgeType === 'money') {
      await db
        .update(campaigns)
        .set({
          raisedAmount: sql`${campaigns.raisedAmount} + ${pledge.amount}`,
          updatedAt: new Date(),
        })
        .where(eq(campaigns.id, pledge.campaignId));
    }
    
    // Update volunteer count if it's a volunteer pledge
    if (pledge.pledgeType === 'volunteer_time') {
      await db
        .update(campaigns)
        .set({
          volunteersRegistered: sql`${campaigns.volunteersRegistered} + 1`,
          updatedAt: new Date(),
        })
        .where(eq(campaigns.id, pledge.campaignId));
    }
    
    return newPledge;
  }

  async updatePledge(id: string, updates: Partial<InsertPledge>): Promise<Pledge> {
    const [updatedPledge] = await db
      .update(pledges)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(pledges.id, id))
      .returning();
    return updatedPledge;
  }

  // Report operations
  async getReports(filters?: {
    verificationStatus?: string;
    userId?: string;
  }): Promise<Report[]> {
    let query = db.select().from(reports);
    
    const conditions = [];
    
    if (filters?.verificationStatus) {
      conditions.push(eq(reports.verificationStatus, filters.verificationStatus));
    }
    
    if (filters?.userId) {
      conditions.push(eq(reports.userId, filters.userId));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(reports.createdAt));
  }

  async createReport(report: InsertReport): Promise<Report> {
    const [newReport] = await db.insert(reports).values(report).returning();
    return newReport;
  }

  async updateReport(id: string, updates: Partial<InsertReport>): Promise<Report> {
    const [updatedReport] = await db
      .update(reports)
      .set(updates)
      .where(eq(reports.id, id))
      .returning();
    return updatedReport;
  }

  // Notification operations
  async getNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(50);
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
  }

  // Statistics
  async getEventStats(): Promise<{
    critical: number;
    high: number;
    medium: number;
    low: number;
    activeNgos: number;
    totalCampaigns: number;
  }> {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    
    const [eventStats] = await db
      .select({
        critical: count(sql`CASE WHEN ${events.severity} = 'critical' THEN 1 END`),
        high: count(sql`CASE WHEN ${events.severity} = 'high' THEN 1 END`),
        medium: count(sql`CASE WHEN ${events.severity} = 'medium' THEN 1 END`),
        low: count(sql`CASE WHEN ${events.severity} = 'low' THEN 1 END`),
      })
      .from(events)
      .where(and(
        gte(events.createdAt, sevenDaysAgo),
        eq(events.status, 'active')
      ));

    const [ngoCount] = await db
      .select({ count: count() })
      .from(ngos)
      .where(and(
        eq(ngos.isActive, true),
        eq(ngos.verificationStatus, 'verified')
      ));

    const [campaignCount] = await db
      .select({ count: count() })
      .from(campaigns)
      .where(eq(campaigns.status, 'active'));

    return {
      critical: Number(eventStats.critical),
      high: Number(eventStats.high),
      medium: Number(eventStats.medium),
      low: Number(eventStats.low),
      activeNgos: Number(ngoCount.count),
      totalCampaigns: Number(campaignCount.count),
    };
  }
}

export const storage = new DatabaseStorage();
