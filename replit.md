# Disaster Intelligence & NGO Coordination Platform

## Overview

A comprehensive disaster intelligence and NGO coordination platform designed for India that aggregates real-time disaster events, facilitates NGO campaign management, and enables community-driven disaster response. The platform provides an interactive map interface for visualizing disaster events, tools for NGOs to manage relief campaigns, and portals for donors and volunteers to contribute resources. Built with a modern full-stack architecture using React, Express, PostgreSQL, and real-time data processing capabilities.

## Recent Changes (January 2025)

### January 12, 2025
- **Fixed Critical UI Errors**: Resolved SelectItem component error by removing empty string values in favor of "all" option
- **Database Query Fixes**: Fixed severity filtering using proper `inArray` function instead of SQL ANY operator
- **Navigation Improvements**: Fixed nested anchor tag warnings in header navigation by using span elements
- **Sample Data Population**: Added 5 realistic disaster events across Indian states for testing and demonstration
- **Map Component Enhancement**: Added loading states and visual debugging to the interactive map component
- **Full Application Functionality**: Platform now fully operational with working authentication, event filtering, and real-time data display

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and maintainable code
- **UI Components**: Shadcn/UI component library built on Radix UI primitives for accessible, consistent interface components
- **Styling**: Tailwind CSS for utility-first styling with custom design tokens for disaster severity levels and brand colors
- **State Management**: TanStack React Query for server state management and caching, with built-in retry and background refetch capabilities
- **Routing**: Wouter for lightweight client-side routing
- **Maps**: Leaflet integration for interactive disaster event visualization with custom markers and clustering
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Language**: TypeScript for type safety across the entire stack
- **Authentication**: Replit-based OAuth integration with session management using PostgreSQL-backed session store
- **API Design**: RESTful endpoints with structured error handling and request logging middleware
- **Services Layer**: Modular service architecture for weather data ingestion, event processing, and notifications
- **Real-time Processing**: Event-driven architecture for processing disaster events and triggering notifications

### Database Design
- **Primary Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Design**: Comprehensive relational schema supporting users, events, NGOs, campaigns, pledges, reports, and notifications
- **Data Retention**: Rolling 7-day window for active disaster events with archival strategy for historical data
- **Indexing**: Strategic indexes on frequently queried fields like event location, severity, and timestamps
- **Session Storage**: PostgreSQL-based session management for authentication state

### Data Processing Pipeline
- **Weather Service**: OpenWeatherMap API integration for meteorological data ingestion across major Indian cities
- **Event Processor**: Automated classification and enhancement of disaster events with severity estimation
- **Notification Service**: Multi-channel notification system supporting email, SMS, and push notifications
- **Data Validation**: Zod schemas for runtime type validation and API request/response validation

### Security & Authentication
- **Authentication**: OAuth flow with Replit identity provider
- **Session Management**: Secure HTTP-only cookies with PostgreSQL session storage
- **Authorization**: Role-based access control with user types (user, NGO, admin)
- **Data Protection**: Environment-based configuration for sensitive credentials
- **CORS**: Configured cross-origin resource sharing for frontend-backend communication

## External Dependencies

### Core Technologies
- **Database**: PostgreSQL via Neon serverless with connection pooling
- **ORM**: Drizzle with TypeScript integration for type-safe database operations
- **Authentication**: Replit OAuth service with OpenID Connect integration

### Third-Party APIs
- **Weather Data**: OpenWeatherMap API for meteorological disaster monitoring
- **Maps**: OpenStreetMap tiles via Leaflet for disaster event visualization
- **Potential Integrations**: IMD (India Meteorological Department), NDMA (National Disaster Management Authority), ReliefWeb API for disaster data aggregation

### Infrastructure Services
- **Session Storage**: connect-pg-simple for PostgreSQL-backed Express sessions
- **Development Tools**: Vite with Replit-specific plugins for development environment integration
- **Styling**: Tailwind CSS with PostCSS for production optimization

### Notification Channels
- **Push Notifications**: Framework prepared for Firebase integration
- **SMS/WhatsApp**: Architecture supports Twilio integration for multi-channel alerts
- **Email**: SMTP service integration planned for campaign updates and alerts

### Data Sources (Planned)
- **Government APIs**: Integration points for IMD weather alerts and NDMA disaster bulletins
- **Crowdsourced Reports**: User-generated disaster reports with moderation workflow
- **Web Scraping**: Scrapy/Selenium framework for news and social media disaster monitoring