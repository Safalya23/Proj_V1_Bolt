import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, MapPin, Clock, Users, Eye } from "lucide-react";
import EventDetailsModal from "@/components/modals/EventDetailsModal";

interface EventsPanelProps {
  events: any[];
  onRefresh: () => void;
}

export default function EventsPanel({ events, onRefresh }: EventsPanelProps) {
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-critical';
      case 'high': return 'bg-accent';
      case 'medium': return 'bg-warning';
      case 'low': return 'bg-success';
      default: return 'bg-neutral-500';
    }
  };

  const getEventTypeIcon = (eventType: string) => {
    switch (eventType) {
      case 'flood': return '🌊';
      case 'earthquake': return '🌍';
      case 'fire': return '🔥';
      case 'cyclone': return '🌀';
      case 'landslide': return '⛰️';
      case 'storm': return '⛈️';
      case 'drought': return '🌵';
      default: return '⚠️';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const eventDate = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - eventDate.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  const handleEventClick = (event: any) => {
    setSelectedEvent(event);
    setIsModalOpen(true);
  };

  return (
    <>
      <div className="w-full lg:w-96 bg-white border-l border-neutral-200 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-neutral-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-neutral-700">Recent Events</h2>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={onRefresh}
              className="text-primary hover:text-blue-700 hover:bg-blue-50"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-sm text-neutral-500 mt-1">
            Last updated: <span>{new Date().toLocaleTimeString()}</span>
          </p>
        </div>

        {/* Events List */}
        <div className="flex-1 overflow-y-auto">
          {events.length ? (
            events.map((event) => (
              <div 
                key={event.id} 
                className="p-4 border-b border-neutral-100 hover:bg-neutral-50 cursor-pointer transition-colors"
                onClick={() => handleEventClick(event)}
              >
                <div className="flex items-start space-x-3">
                  <div className={`w-3 h-3 rounded-full mt-1 flex-shrink-0 ${getSeverityColor(event.severity)}`}></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-sm text-neutral-700 truncate flex items-center space-x-1">
                        <span className="text-base">{getEventTypeIcon(event.eventType)}</span>
                        <span>{event.title}</span>
                      </h3>
                      <span className="text-xs text-neutral-500 ml-2 flex-shrink-0">
                        <Clock className="h-3 w-3 inline mr-1" />
                        {formatTimeAgo(event.createdAt)}
                      </span>
                    </div>
                    
                    <p className="text-sm text-neutral-600 mb-2 line-clamp-2">
                      {event.description || `${event.eventType} event reported in ${event.location}`}
                    </p>
                    
                    <div className="flex items-center flex-wrap gap-2">
                      <Badge 
                        className={`${getSeverityColor(event.severity)} text-white text-xs`}
                      >
                        {event.eventType}
                      </Badge>
                      
                      <div className="flex items-center text-xs text-neutral-500">
                        <MapPin className="h-3 w-3 mr-1" />
                        <span className="truncate">{event.location}</span>
                      </div>
                      
                      {event.affectedCount && (
                        <div className="flex items-center text-xs text-neutral-500">
                          <Users className="h-3 w-3 mr-1" />
                          <span>~{event.affectedCount.toLocaleString()} affected</span>
                        </div>
                      )}
                      
                      {event.magnitude && (
                        <Badge variant="outline" className="text-xs">
                          M{event.magnitude}
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-neutral-400">
                        Source: {event.source.replace('_', ' ')}
                      </span>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="h-6 px-2 text-xs text-primary hover:bg-blue-50"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEventClick(event);
                        }}
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-neutral-500">
              <div className="text-4xl mb-3">📍</div>
              <p className="text-sm font-medium">No events found</p>
              <p className="text-xs text-center px-4">
                Try adjusting your filters or check back later for new disaster events.
              </p>
            </div>
          )}
        </div>

        {/* Footer Stats */}
        {events.length > 0 && (
          <div className="p-4 border-t border-neutral-200 bg-neutral-50">
            <div className="text-xs text-neutral-600">
              Showing {events.length} events from the last 7 days
            </div>
            <div className="flex justify-between mt-2 text-xs">
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-critical rounded-full"></div>
                  <span>{events.filter(e => e.severity === 'critical').length}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-accent rounded-full"></div>
                  <span>{events.filter(e => e.severity === 'high').length}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-warning rounded-full"></div>
                  <span>{events.filter(e => e.severity === 'medium').length}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-success rounded-full"></div>
                  <span>{events.filter(e => e.severity === 'low').length}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Event Details Modal */}
      <EventDetailsModal
        event={selectedEvent}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
