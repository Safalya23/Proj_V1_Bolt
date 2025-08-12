import { createContext, useContext } from 'react';

// Language context
export interface LanguageContextType {
  currentLanguage: string;
  setLanguage: (lang: string) => void;
  t: (key: string) => string;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
};

// Translation dictionaries
export const translations = {
  en: {
    // Header
    'header.dashboard': 'Dashboard',
    'header.ngoPortal': 'NGO Portal',
    'header.support': 'Support',
    'header.logout': 'Logout',
    
    // Dashboard
    'dashboard.title': 'DisasterWatch India',
    'dashboard.criticalAlert': 'CRITICAL ALERT:',
    'dashboard.liveStats': 'LIVE STATISTICS',
    'dashboard.criticalEvents': 'Critical Events',
    'dashboard.highPriority': 'High Priority',
    'dashboard.activeNgos': 'Active NGOs',
    'dashboard.campaigns': 'Campaigns',
    'dashboard.filters': 'FILTERS',
    'dashboard.eventType': 'Event Type',
    'dashboard.severity': 'Severity',
    'dashboard.dateRange': 'Date Range',
    'dashboard.all': 'All',
    'dashboard.critical': 'Critical',
    'dashboard.high': 'High',
    'dashboard.medium': 'Medium',
    'dashboard.low': 'Low',
    'dashboard.last7Days': 'Last 7 Days',
    'dashboard.last30Days': 'Last 30 Days',
    'dashboard.last90Days': 'Last 90 Days',
    
    // Events
    'events.recentEvents': 'Recent Events',
    'events.lastUpdated': 'Last updated:',
    'events.affected': 'affected',
    'events.source': 'Source:',
    
    // Event types
    'event.flood': 'Flood',
    'event.earthquake': 'Earthquake',
    'event.fire': 'Fire',
    'event.cyclone': 'Cyclone',
    'event.landslide': 'Landslide',
    'event.storm': 'Storm',
    'event.drought': 'Drought',
    
    // Map
    'map.severityLevels': 'Severity Levels',
    'map.loadingMap': 'Loading map...',
    
    // Common
    'common.loading': 'Loading...',
    'common.refresh': 'Refresh',
    'common.viewDetails': 'View Details',
  },
  hi: {
    // Header
    'header.dashboard': 'डैशबोर्ड',
    'header.ngoPortal': 'एनजीओ पोर्टल',
    'header.support': 'सहायता',
    'header.logout': 'लॉग आउट',
    
    // Dashboard
    'dashboard.title': 'डिज़ास्टरवॉच इंडिया',
    'dashboard.criticalAlert': 'गंभीर चेतावनी:',
    'dashboard.liveStats': 'लाइव आंकड़े',
    'dashboard.criticalEvents': 'गंभीर घटनाएं',
    'dashboard.highPriority': 'उच्च प्राथमिकता',
    'dashboard.activeNgos': 'सक्रिय एनजीओ',
    'dashboard.campaigns': 'अभियान',
    'dashboard.filters': 'फिल्टर',
    'dashboard.eventType': 'घटना का प्रकार',
    'dashboard.severity': 'गंभीरता',
    'dashboard.dateRange': 'दिनांक सीमा',
    'dashboard.all': 'सभी',
    'dashboard.critical': 'गंभीर',
    'dashboard.high': 'उच्च',
    'dashboard.medium': 'मध्यम',
    'dashboard.low': 'कम',
    'dashboard.last7Days': 'पिछले 7 दिन',
    'dashboard.last30Days': 'पिछले 30 दिन',
    'dashboard.last90Days': 'पिछले 90 दिन',
    
    // Events
    'events.recentEvents': 'हाल की घटनाएं',
    'events.lastUpdated': 'अंतिम बार अपडेट:',
    'events.affected': 'प्रभावित',
    'events.source': 'स्रोत:',
    
    // Event types
    'event.flood': 'बाढ़',
    'event.earthquake': 'भूकंप',
    'event.fire': 'आग',
    'event.cyclone': 'चक्रवात',
    'event.landslide': 'भूस्खलन',
    'event.storm': 'तूफान',
    'event.drought': 'सूखा',
    
    // Map
    'map.severityLevels': 'गंभीरता का स्तर',
    'map.loadingMap': 'मैप लोड हो रहा है...',
    
    // Common
    'common.loading': 'लोड हो रहा है...',
    'common.refresh': 'रीफ्रेश',
    'common.viewDetails': 'विवरण देखें',
  }
};