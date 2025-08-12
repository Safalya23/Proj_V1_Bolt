import { IStorage } from "../storage";
import { Event, Report, InsertEvent } from "@shared/schema";
import { NotificationService } from "./notificationService";

export class EventProcessor {
  private notificationService: NotificationService;

  constructor(private storage: IStorage) {
    this.notificationService = new NotificationService(storage);
  }

  async processNewEvent(event: Event): Promise<void> {
    try {
      // Classify and enhance event data
      const enhancedEvent = await this.classifyEvent(event);
      
      // Update event with enhanced data if needed
      if (enhancedEvent.severity !== event.severity || enhancedEvent.description !== event.description) {
        await this.storage.updateEvent(event.id, {
          severity: enhancedEvent.severity,
          description: enhancedEvent.description,
          metadata: enhancedEvent.metadata
        });
      }

      // Send notifications for critical and high severity events
      if (event.severity === 'critical' || event.severity === 'high') {
        await this.notificationService.sendEventAlert(event);
      }

      // Log processing
      console.log(`Processed event: ${event.title} (${event.severity})`);
      
    } catch (error) {
      console.error("Error processing event:", error);
    }
  }

  async processNewReport(report: Report): Promise<void> {
    try {
      // Auto-verify reports with sufficient detail and create events
      const shouldCreateEvent = await this.shouldCreateEventFromReport(report);
      
      if (shouldCreateEvent) {
        const eventData: InsertEvent = {
          title: report.title,
          description: report.description,
          eventType: report.eventType,
          severity: report.severity,
          latitude: report.latitude,
          longitude: report.longitude,
          location: report.location,
          source: "user_report",
          sourceUrl: `/reports/${report.id}`,
          imageUrl: report.imageUrl,
          metadata: {
            reportId: report.id,
            reporterContact: report.contactInfo
          }
        };

        const event = await this.storage.createEvent(eventData);
        
        // Update report with processed event ID
        await this.storage.updateReport(report.id, {
          processedEventId: event.id,
          verificationStatus: "verified"
        });

        // Process the created event
        await this.processNewEvent(event);
      }

      console.log(`Processed report: ${report.title}`);
      
    } catch (error) {
      console.error("Error processing report:", error);
    }
  }

  private async classifyEvent(event: Event): Promise<Event> {
    // Simple rule-based classification
    let enhancedSeverity = event.severity;
    let enhancedDescription = event.description || "";
    let enhancedMetadata = event.metadata || {};

    // Enhance severity based on keywords and conditions
    const description = (event.description || "").toLowerCase();
    const title = event.title.toLowerCase();
    
    // Critical severity indicators
    const criticalKeywords = [
      "emergency", "disaster", "catastrophic", "severe damage", 
      "casualties", "evacuation", "life threatening", "major destruction"
    ];
    
    // High severity indicators
    const highKeywords = [
      "urgent", "dangerous", "significant", "widespread", "major",
      "alert", "warning", "damage", "affected areas"
    ];

    if (criticalKeywords.some(keyword => description.includes(keyword) || title.includes(keyword))) {
      enhancedSeverity = "critical";
    } else if (highKeywords.some(keyword => description.includes(keyword) || title.includes(keyword))) {
      if (enhancedSeverity === "low" || enhancedSeverity === "medium") {
        enhancedSeverity = "high";
      }
    }

    // Enhance description with AI-like summarization (rule-based for now)
    if (event.eventType === "flood" && !description.includes("water levels")) {
      enhancedDescription += " Monitor water levels and avoid low-lying areas.";
    } else if (event.eventType === "earthquake" && event.magnitude) {
      const mag = parseFloat(event.magnitude);
      if (mag > 6.0) {
        enhancedDescription += " Strong earthquake - expect aftershocks and structural damage.";
        enhancedSeverity = "critical";
      } else if (mag > 4.0) {
        enhancedDescription += " Moderate earthquake - monitor for aftershocks.";
      }
    } else if (event.eventType === "fire") {
      enhancedDescription += " Avoid affected areas and follow evacuation orders if issued.";
    }

    // Add forecasting information
    enhancedMetadata = {
      ...enhancedMetadata,
      classificationTimestamp: new Date().toISOString(),
      originalSeverity: event.severity,
      enhancedBy: "rule_based_classifier"
    };

    return {
      ...event,
      severity: enhancedSeverity,
      description: enhancedDescription,
      metadata: enhancedMetadata
    };
  }

  private async shouldCreateEventFromReport(report: Report): boolean {
    // Check if report has sufficient detail
    const hasGoodDescription = report.description.length > 50;
    const hasLocation = report.location && report.location.length > 10;
    const hasCoordinates = report.latitude && report.longitude;
    
    // Check for duplicate events in the same area (within 5km) in last 24 hours
    const recentEvents = await this.storage.getEvents({
      dateRange: "24h",
      limit: 100
    });

    const nearbyEvent = recentEvents.find(event => {
      if (event.eventType !== report.eventType) return false;
      
      const distance = this.calculateDistance(
        parseFloat(event.latitude),
        parseFloat(event.longitude),
        parseFloat(report.latitude),
        parseFloat(report.longitude)
      );
      
      return distance < 5; // 5km radius
    });

    // Auto-verify if it has good details and no nearby duplicate
    return hasGoodDescription && hasLocation && hasCoordinates && !nearbyEvent;
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }
}
