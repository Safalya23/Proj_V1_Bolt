import { storage } from "../storage";
import { InsertEvent } from "@shared/schema";

export class WeatherService {
  private apiKey: string;
  private baseUrl = "https://api.openweathermap.org/data/2.5";
  
  constructor() {
    this.apiKey = process.env.OPENWEATHER_API_KEY || process.env.WEATHER_API_KEY || "";
    if (!this.apiKey) {
      console.warn("OpenWeatherMap API key not found. Weather data ingestion will be disabled.");
    }
  }

  async ingestWeatherData(): Promise<void> {
    if (!this.apiKey) {
      throw new Error("OpenWeatherMap API key not configured");
    }

    try {
      // Major Indian cities coordinates for weather monitoring
      const majorCities = [
        { name: "Mumbai", lat: 19.0760, lon: 72.8777, state: "Maharashtra" },
        { name: "Delhi", lat: 28.7041, lon: 77.1025, state: "Delhi" },
        { name: "Bengaluru", lat: 12.9716, lon: 77.5946, state: "Karnataka" },
        { name: "Hyderabad", lat: 17.3850, lon: 78.4867, state: "Telangana" },
        { name: "Chennai", lat: 13.0827, lon: 80.2707, state: "Tamil Nadu" },
        { name: "Kolkata", lat: 22.5726, lon: 88.3639, state: "West Bengal" },
        { name: "Ahmedabad", lat: 23.0225, lon: 72.5714, state: "Gujarat" },
        { name: "Pune", lat: 18.5204, lon: 73.8567, state: "Maharashtra" },
        { name: "Kochi", lat: 9.9312, lon: 76.2673, state: "Kerala" },
        { name: "Jaipur", lat: 26.9124, lon: 75.7873, state: "Rajasthan" },
      ];

      for (const city of majorCities) {
        await this.checkCityWeather(city);
        // Add delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    } catch (error) {
      console.error("Error in weather data ingestion:", error);
      throw error;
    }
  }

  private async checkCityWeather(city: { name: string; lat: number; lon: number; state: string }): Promise<void> {
    try {
      // Get current weather
      const currentWeatherUrl = `${this.baseUrl}/weather?lat=${city.lat}&lon=${city.lon}&appid=${this.apiKey}&units=metric`;
      const currentResponse = await fetch(currentWeatherUrl);
      
      if (!currentResponse.ok) {
        console.error(`Weather API error for ${city.name}:`, currentResponse.statusText);
        return;
      }
      
      const currentData = await currentResponse.json();
      
      // Get weather alerts
      const alertsUrl = `${this.baseUrl}/onecall?lat=${city.lat}&lon=${city.lon}&appid=${this.apiKey}&exclude=minutely,hourly,daily`;
      const alertsResponse = await fetch(alertsUrl);
      
      let alertsData = null;
      if (alertsResponse.ok) {
        alertsData = await alertsResponse.json();
      }

      // Process weather data for potential disasters
      await this.processWeatherData(currentData, alertsData, city);
      
    } catch (error) {
      console.error(`Error checking weather for ${city.name}:`, error);
    }
  }

  private async processWeatherData(
    currentData: any, 
    alertsData: any, 
    city: { name: string; lat: number; lon: number; state: string }
  ): Promise<void> {
    const events: InsertEvent[] = [];

    // Check for severe weather conditions
    const weather = currentData.weather[0];
    const main = currentData.main;
    const wind = currentData.wind;

    // Heavy rain detection (> 50mm in 3 hours or specific weather codes)
    if (weather.id >= 500 && weather.id <= 531) { // Rain codes
      const rainIntensity = currentData.rain?.['3h'] || 0;
      
      if (rainIntensity > 50 || weather.id === 502 || weather.id === 503 || weather.id === 504) {
        events.push({
          title: `Heavy Rainfall Alert - ${city.name}`,
          description: `Heavy rainfall detected in ${city.name}, ${city.state}. Current conditions: ${weather.description}. Rainfall: ${rainIntensity}mm in last 3 hours.`,
          eventType: "flood",
          severity: rainIntensity > 100 ? "critical" : rainIntensity > 75 ? "high" : "medium",
          latitude: city.lat.toString(),
          longitude: city.lon.toString(),
          location: `${city.name}, ${city.state}`,
          state: city.state,
          source: "openweathermap",
          sourceUrl: `https://openweathermap.org/city/${currentData.id}`,
          metadata: {
            temperature: main.temp,
            humidity: main.humidity,
            pressure: main.pressure,
            windSpeed: wind?.speed,
            weatherCode: weather.id,
            rainfall: rainIntensity
          }
        });
      }
    }

    // Thunderstorm detection
    if (weather.id >= 200 && weather.id <= 232) {
      events.push({
        title: `Thunderstorm Alert - ${city.name}`,
        description: `Thunderstorm conditions detected in ${city.name}, ${city.state}. ${weather.description}`,
        eventType: "storm",
        severity: weather.id <= 212 ? "high" : "medium",
        latitude: city.lat.toString(),
        longitude: city.lon.toString(),
        location: `${city.name}, ${city.state}`,
        state: city.state,
        source: "openweathermap",
        sourceUrl: `https://openweathermap.org/city/${currentData.id}`,
        metadata: {
          temperature: main.temp,
          humidity: main.humidity,
          pressure: main.pressure,
          windSpeed: wind?.speed,
          weatherCode: weather.id
        }
      });
    }

    // High wind/cyclone conditions
    if (wind?.speed && wind.speed > 25) { // > 90 km/h
      events.push({
        title: `High Wind Alert - ${city.name}`,
        description: `High wind speeds detected in ${city.name}, ${city.state}. Wind speed: ${wind.speed} m/s (${(wind.speed * 3.6).toFixed(1)} km/h)`,
        eventType: wind.speed > 33 ? "cyclone" : "storm",
        severity: wind.speed > 40 ? "critical" : wind.speed > 33 ? "high" : "medium",
        latitude: city.lat.toString(),
        longitude: city.lon.toString(),
        location: `${city.name}, ${city.state}`,
        state: city.state,
        source: "openweathermap",
        sourceUrl: `https://openweathermap.org/city/${currentData.id}`,
        metadata: {
          temperature: main.temp,
          humidity: main.humidity,
          pressure: main.pressure,
          windSpeed: wind.speed,
          windDirection: wind.deg,
          weatherCode: weather.id
        }
      });
    }

    // Process official weather alerts if available
    if (alertsData?.alerts) {
      for (const alert of alertsData.alerts) {
        events.push({
          title: `Weather Alert - ${city.name}`,
          description: `${alert.event}: ${alert.description}`,
          eventType: this.mapAlertToEventType(alert.event),
          severity: this.mapAlertToSeverity(alert.event),
          latitude: city.lat.toString(),
          longitude: city.lon.toString(),
          location: `${city.name}, ${city.state}`,
          state: city.state,
          source: "openweathermap_alerts",
          sourceUrl: `https://openweathermap.org/city/${currentData.id}`,
          metadata: {
            alertEvent: alert.event,
            startTime: alert.start,
            endTime: alert.end,
            senderName: alert.sender_name
          }
        });
      }
    }

    // Save events to database
    for (const event of events) {
      try {
        // Check if similar event exists in last 6 hours to avoid duplicates
        const recentEvents = await storage.getEvents({
          dateRange: "24h",
          limit: 100
        });
        
        const similarEvent = recentEvents.find(existing => 
          existing.location === event.location &&
          existing.eventType === event.eventType &&
          existing.source === event.source &&
          (new Date().getTime() - new Date(existing.createdAt!).getTime()) < 6 * 60 * 60 * 1000
        );

        if (!similarEvent) {
          await storage.createEvent(event);
          console.log(`Created weather event: ${event.title}`);
        }
      } catch (error) {
        console.error("Error saving weather event:", error);
      }
    }
  }

  private mapAlertToEventType(alertEvent: string): any {
    const eventLower = alertEvent.toLowerCase();
    
    if (eventLower.includes("flood") || eventLower.includes("rain")) return "flood";
    if (eventLower.includes("storm") || eventLower.includes("thunder")) return "storm";
    if (eventLower.includes("cyclone") || eventLower.includes("hurricane")) return "cyclone";
    if (eventLower.includes("fire")) return "fire";
    if (eventLower.includes("earthquake")) return "earthquake";
    if (eventLower.includes("drought")) return "drought";
    
    return "other";
  }

  private mapAlertToSeverity(alertEvent: string): any {
    const eventLower = alertEvent.toLowerCase();
    
    if (eventLower.includes("extreme") || eventLower.includes("emergency")) return "critical";
    if (eventLower.includes("severe") || eventLower.includes("major")) return "high";
    if (eventLower.includes("moderate")) return "medium";
    
    return "low";
  }
}
