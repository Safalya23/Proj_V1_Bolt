import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Users, ExternalLink, AlertTriangle, TrendingUp } from "lucide-react";

interface EventDetailsModalProps {
  event: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function EventDetailsModal({ event, isOpen, onClose }: EventDetailsModalProps) {
  if (!event) return null;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-critical text-white';
      case 'high': return 'bg-accent text-white';
      case 'medium': return 'bg-warning text-white';
      case 'low': return 'bg-success text-white';
      default: return 'bg-neutral-500 text-white';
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2 text-xl">
            <span className="text-2xl">{getEventTypeIcon(event.eventType)}</span>
            <span>{event.title}</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Key Information */}
          <div className="flex flex-wrap gap-2">
            <Badge className={getSeverityColor(event.severity)}>
              {event.severity.toUpperCase()} SEVERITY
            </Badge>
            <Badge variant="outline" className="capitalize">
              {event.eventType}
            </Badge>
            <Badge variant="outline">
              {event.status.toUpperCase()}
            </Badge>
            {event.verificationStatus === 'verified' && (
              <Badge className="bg-green-100 text-green-800">
                VERIFIED
              </Badge>
            )}
          </div>

          {/* Description */}
          <div>
            <h3 className="font-semibold text-lg mb-2">Description</h3>
            <p className="text-neutral-700 leading-relaxed">
              {event.description || `${event.eventType} event reported in ${event.location}. Monitoring situation for updates.`}
            </p>
          </div>

          {/* Location & Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">Location</h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-neutral-500" />
                  <span className="text-sm">{event.location}</span>
                </div>
                {event.state && (
                  <div className="text-sm text-neutral-600">
                    State: {event.state}
                    {event.district && `, District: ${event.district}`}
                  </div>
                )}
                <div className="text-xs text-neutral-500">
                  Coordinates: {parseFloat(event.latitude).toFixed(4)}, {parseFloat(event.longitude).toFixed(4)}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">Timeline</h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-neutral-500" />
                  <div className="text-sm">
                    <div>Reported: {formatDate(event.createdAt)}</div>
                    {event.updatedAt !== event.createdAt && (
                      <div className="text-neutral-600">Updated: {formatDate(event.updatedAt)}</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Impact & Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(event.affectedCount || event.magnitude) && (
              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Impact</h3>
                <div className="space-y-2">
                  {event.affectedCount && (
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4 text-neutral-500" />
                      <span className="text-sm">~{event.affectedCount.toLocaleString()} people affected</span>
                    </div>
                  )}
                  {event.magnitude && (
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="h-4 w-4 text-neutral-500" />
                      <span className="text-sm">Magnitude: {event.magnitude}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">Source</h3>
              <div className="space-y-2">
                <div className="text-sm">
                  <div className="font-medium capitalize">{event.source.replace('_', ' ')}</div>
                  {event.sourceUrl && (
                    <Button 
                      variant="link" 
                      className="p-0 h-auto text-primary text-xs"
                      onClick={() => window.open(event.sourceUrl, '_blank')}
                    >
                      View Source <ExternalLink className="h-3 w-3 ml-1" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Metadata */}
          {event.metadata && Object.keys(event.metadata).length > 0 && (
            <div>
              <h3 className="font-semibold text-lg mb-2">Additional Information</h3>
              <div className="bg-neutral-50 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  {Object.entries(event.metadata).map(([key, value]: [string, any]) => (
                    <div key={key} className="flex justify-between">
                      <span className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>
                      <span className="text-neutral-600">
                        {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Severity Warning */}
          {(event.severity === 'critical' || event.severity === 'high') && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-red-800">Safety Advisory</h4>
                  <p className="text-red-700 text-sm mt-1">
                    This is a {event.severity} severity event. Please follow local emergency guidelines 
                    and evacuation orders if issued. Stay informed through official channels.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            {event.sourceUrl && (
              <Button 
                onClick={() => window.open(event.sourceUrl, '_blank')}
                className="bg-primary hover:bg-blue-700"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                View Source
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
