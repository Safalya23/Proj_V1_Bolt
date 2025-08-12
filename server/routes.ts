import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertEventSchema, insertNgoSchema, insertCampaignSchema, insertPledgeSchema, insertReportSchema } from "@shared/schema";
import { z } from "zod";
import { WeatherService } from "./services/weatherService";
import { EventProcessor } from "./services/eventProcessor";
import { NotificationService } from "./services/notificationService";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Initialize services
  const weatherService = new WeatherService();
  const eventProcessor = new EventProcessor(storage);
  const notificationService = new NotificationService(storage);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Event routes
  app.get('/api/events', async (req, res) => {
    try {
      const { eventType, severity, dateRange, limit } = req.query;
      
      const severityArray = severity ? 
        (Array.isArray(severity) ? severity : [severity]) as string[] : 
        undefined;

      const events = await storage.getEvents({
        eventType: eventType as string,
        severity: severityArray,
        dateRange: dateRange as string,
        limit: limit ? parseInt(limit as string) : undefined,
      });
      
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.get('/api/events/:id', async (req, res) => {
    try {
      const event = await storage.getEventById(req.params.id);
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      console.error("Error fetching event:", error);
      res.status(500).json({ message: "Failed to fetch event" });
    }
  });

  app.post('/api/events', isAuthenticated, async (req, res) => {
    try {
      const eventData = insertEventSchema.parse(req.body);
      const event = await storage.createEvent(eventData);
      
      // Process event for notifications
      await eventProcessor.processNewEvent(event);
      
      res.status(201).json(event);
    } catch (error) {
      console.error("Error creating event:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid event data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create event" });
    }
  });

  // NGO routes
  app.get('/api/ngos', async (req, res) => {
    try {
      const ngos = await storage.getNgos();
      res.json(ngos);
    } catch (error) {
      console.error("Error fetching NGOs:", error);
      res.status(500).json({ message: "Failed to fetch NGOs" });
    }
  });

  app.get('/api/ngos/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const ngo = await storage.getNgoByUserId(userId);
      res.json(ngo);
    } catch (error) {
      console.error("Error fetching NGO profile:", error);
      res.status(500).json({ message: "Failed to fetch NGO profile" });
    }
  });

  app.post('/api/ngos', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const ngoData = insertNgoSchema.parse({ ...req.body, userId });
      
      // Check if user already has an NGO
      const existingNgo = await storage.getNgoByUserId(userId);
      if (existingNgo) {
        return res.status(400).json({ message: "User already has an NGO registered" });
      }
      
      const ngo = await storage.createNgo(ngoData);
      res.status(201).json(ngo);
    } catch (error) {
      console.error("Error creating NGO:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid NGO data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create NGO" });
    }
  });

  // Campaign routes
  app.get('/api/campaigns', async (req, res) => {
    try {
      const { ngoId, status, limit } = req.query;
      const campaigns = await storage.getCampaigns({
        ngoId: ngoId as string,
        status: status as string,
        limit: limit ? parseInt(limit as string) : undefined,
      });
      res.json(campaigns);
    } catch (error) {
      console.error("Error fetching campaigns:", error);
      res.status(500).json({ message: "Failed to fetch campaigns" });
    }
  });

  app.get('/api/campaigns/:id', async (req, res) => {
    try {
      const campaign = await storage.getCampaignById(req.params.id);
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }
      res.json(campaign);
    } catch (error) {
      console.error("Error fetching campaign:", error);
      res.status(500).json({ message: "Failed to fetch campaign" });
    }
  });

  app.post('/api/campaigns', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get user's NGO
      const ngo = await storage.getNgoByUserId(userId);
      if (!ngo) {
        return res.status(403).json({ message: "User must be associated with an NGO to create campaigns" });
      }
      
      if (ngo.verificationStatus !== 'verified') {
        return res.status(403).json({ message: "NGO must be verified to create campaigns" });
      }
      
      const campaignData = insertCampaignSchema.parse({ ...req.body, ngoId: ngo.id });
      const campaign = await storage.createCampaign(campaignData);
      
      res.status(201).json(campaign);
    } catch (error) {
      console.error("Error creating campaign:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid campaign data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create campaign" });
    }
  });

  // Pledge routes
  app.get('/api/pledges', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { campaignId, status } = req.query;
      
      const pledges = await storage.getPledges({
        campaignId: campaignId as string,
        userId,
        status: status as string,
      });
      
      res.json(pledges);
    } catch (error) {
      console.error("Error fetching pledges:", error);
      res.status(500).json({ message: "Failed to fetch pledges" });
    }
  });

  app.post('/api/pledges', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const pledgeData = insertPledgeSchema.parse({ ...req.body, userId });
      
      // Verify campaign exists
      const campaign = await storage.getCampaignById(pledgeData.campaignId);
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }
      
      if (campaign.status !== 'active') {
        return res.status(400).json({ message: "Cannot pledge to inactive campaign" });
      }
      
      const pledge = await storage.createPledge(pledgeData);
      
      // Send notification to NGO
      const ngo = await storage.getNgoById(campaign.ngoId);
      if (ngo) {
        await notificationService.sendPledgeNotification(pledge, campaign, ngo);
      }
      
      res.status(201).json(pledge);
    } catch (error) {
      console.error("Error creating pledge:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid pledge data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create pledge" });
    }
  });

  // Report routes
  app.get('/api/reports', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { verificationStatus } = req.query;
      
      const reports = await storage.getReports({
        verificationStatus: verificationStatus as string,
        userId,
      });
      
      res.json(reports);
    } catch (error) {
      console.error("Error fetching reports:", error);
      res.status(500).json({ message: "Failed to fetch reports" });
    }
  });

  app.post('/api/reports', async (req, res) => {
    try {
      const reportData = insertReportSchema.parse(req.body);
      const report = await storage.createReport(reportData);
      
      // Process report for potential event creation
      await eventProcessor.processNewReport(report);
      
      res.status(201).json(report);
    } catch (error) {
      console.error("Error creating report:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid report data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create report" });
    }
  });

  // Notification routes
  app.get('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const notifications = await storage.getNotifications(userId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.patch('/api/notifications/:id/read', isAuthenticated, async (req, res) => {
    try {
      await storage.markNotificationAsRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  // Statistics routes
  app.get('/api/stats', async (req, res) => {
    try {
      const stats = await storage.getEventStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  // Weather data ingestion endpoint
  app.post('/api/ingest/weather', async (req, res) => {
    try {
      await weatherService.ingestWeatherData();
      res.json({ success: true, message: "Weather data ingestion completed" });
    } catch (error) {
      console.error("Error ingesting weather data:", error);
      res.status(500).json({ message: "Failed to ingest weather data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
