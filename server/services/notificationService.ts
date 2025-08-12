import { IStorage } from "../storage";
import { Event, Campaign, Pledge, Ngo, InsertNotification } from "@shared/schema";

export class NotificationService {
  constructor(private storage: IStorage) {}

  async sendEventAlert(event: Event): Promise<void> {
    try {
      // Create system-wide notification for critical events
      if (event.severity === 'critical') {
        const notification: InsertNotification = {
          title: "Critical Disaster Alert",
          message: `${event.title} - ${event.location}. ${event.description}`,
          type: "event_alert",
          relatedId: event.id,
          channels: ["push", "email"]
        };

        await this.storage.createNotification(notification);
      }

      // Notify relevant NGOs based on location and focus areas
      const ngos = await this.storage.getNgos();
      for (const ngo of ngos) {
        if (await this.shouldNotifyNgo(ngo, event)) {
          const notification: InsertNotification = {
            userId: ngo.userId,
            title: "New Disaster Event in Your Area",
            message: `${event.title} has been reported in ${event.location}. Consider creating a relief campaign.`,
            type: "event_alert",
            relatedId: event.id,
            channels: ["push", "email"]
          };

          await this.storage.createNotification(notification);
        }
      }

      console.log(`Sent notifications for event: ${event.title}`);
    } catch (error) {
      console.error("Error sending event alerts:", error);
    }
  }

  async sendPledgeNotification(pledge: Pledge, campaign: Campaign, ngo: Ngo): Promise<void> {
    try {
      let message = "";
      
      if (pledge.pledgeType === "money") {
        message = `New donation of ₹${pledge.amount} received for "${campaign.title}"`;
      } else if (pledge.pledgeType === "volunteer_time") {
        message = `New volunteer registered for "${campaign.title}" offering ${pledge.volunteerHours} hours`;
      } else if (pledge.pledgeType === "items") {
        message = `New item donation pledged for "${campaign.title}": ${pledge.itemDescription}`;
      }

      const notification: InsertNotification = {
        userId: ngo.userId,
        title: "New Pledge Received",
        message,
        type: "campaign_update",
        relatedId: campaign.id,
        channels: ["push", "email"]
      };

      await this.storage.createNotification(notification);
      
      console.log(`Sent pledge notification to NGO: ${ngo.name}`);
    } catch (error) {
      console.error("Error sending pledge notification:", error);
    }
  }

  async sendCampaignUpdate(campaign: Campaign, message: string): Promise<void> {
    try {
      // Get all pledgers for this campaign
      const pledges = await this.storage.getPledges({ campaignId: campaign.id });
      const uniqueUserIds = [...new Set(pledges.map(p => p.userId))];

      for (const userId of uniqueUserIds) {
        const notification: InsertNotification = {
          userId,
          title: `Update on "${campaign.title}"`,
          message,
          type: "campaign_update",
          relatedId: campaign.id,
          channels: ["push"]
        };

        await this.storage.createNotification(notification);
      }

      console.log(`Sent campaign update to ${uniqueUserIds.length} supporters`);
    } catch (error) {
      console.error("Error sending campaign update:", error);
    }
  }

  private async shouldNotifyNgo(ngo: Ngo, event: Event): boolean {
    // Only notify verified, active NGOs
    if (!ngo.isActive || ngo.verificationStatus !== 'verified') {
      return false;
    }

    // Check if NGO has focus areas that match the event type
    const focusAreas = ngo.focusAreas as string[] || [];
    if (focusAreas.length > 0 && !focusAreas.includes(event.eventType)) {
      return false;
    }

    // For now, notify all NGOs for critical events
    // In production, this could be enhanced with geographic proximity checks
    return event.severity === 'critical' || event.severity === 'high';
  }
}
