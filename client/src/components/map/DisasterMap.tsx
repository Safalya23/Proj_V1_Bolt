import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Flame, Eye, Crosshair, Layers } from "lucide-react";

interface DisasterMapProps {
  events: any[];
  filters: {
    eventType: string;
    severity: string[];
    dateRange: string;
  };
}

export default function DisasterMap({ events, filters }: DisasterMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  useEffect(() => {
    if (!mapRef.current) return;

    // Initialize map only once
    if (!mapInstanceRef.current) {
      // Load Leaflet dynamically
      const loadLeaflet = async () => {
        const L = await import('leaflet');
        
        // Fix Leaflet default icon paths
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
        });

        const map = L.map(mapRef.current!).setView([20.5937, 78.9629], 5); // Center on India
        
        // Add tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        mapInstanceRef.current = map;
        updateMarkers();
      };

      loadLeaflet();
    } else {
      updateMarkers();
    }
  }, [events, filters]);

  const updateMarkers = async () => {
    if (!mapInstanceRef.current) return;

    const L = await import('leaflet');

    // Clear existing markers
    markersRef.current.forEach(marker => {
      mapInstanceRef.current.removeLayer(marker);
    });
    markersRef.current = [];

    // Define severity colors
    const severityColors = {
      critical: '#F44336',
      high: '#FF5722',
      medium: '#FF9800',
      low: '#4CAF50'
    };

    // Add markers for events
    events.forEach(event => {
      if (!event.latitude || !event.longitude) return;

      const color = severityColors[event.severity as keyof typeof severityColors] || '#757575';
      
      const marker = L.circleMarker([parseFloat(event.latitude), parseFloat(event.longitude)], {
        radius: event.severity === 'critical' ? 15 : event.severity === 'high' ? 12 : 10,
        fillColor: color,
        color: '#fff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8
      }).addTo(mapInstanceRef.current);

      // Add popup
      const popupContent = `
        <div class="text-sm">
          <h3 class="font-semibold text-base mb-2">${event.title}</h3>
          <div class="space-y-1">
            <p><span class="font-medium">Type:</span> ${event.eventType}</p>
            <p><span class="font-medium">Severity:</span> <span class="capitalize">${event.severity}</span></p>
            <p><span class="font-medium">Location:</span> ${event.location}</p>
            ${event.affectedCount ? `<p><span class="font-medium">Affected:</span> ~${event.affectedCount.toLocaleString()}</p>` : ''}
            ${event.magnitude ? `<p><span class="font-medium">Magnitude:</span> ${event.magnitude}</p>` : ''}
            <p><span class="font-medium">Source:</span> ${event.source}</p>
            <p class="text-xs text-gray-500 mt-2">${new Date(event.createdAt).toLocaleString()}</p>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);
      markersRef.current.push(marker);
    });
  };

  const handleMapControl = async (action: string) => {
    if (!mapInstanceRef.current) return;

    const L = await import('leaflet');

    switch (action) {
      case 'center-map':
        mapInstanceRef.current.setView([20.5937, 78.9629], 5);
        break;
      case 'toggle-heatmap':
        // Heatmap functionality would be implemented here
        console.log('Toggle heatmap');
        break;
      case 'toggle-clusters':
        // Clustering functionality would be implemented here  
        console.log('Toggle clusters');
        break;
    }
  };

  return (
    <div className="relative h-full bg-green-100 border-4 border-green-500">
      <div className="absolute top-0 left-0 bg-red-500 text-white p-2 z-50">
        MAP COMPONENT RENDERED - Events: {events.length}
      </div>
      {/* Map Container */}
      <div 
        ref={mapRef}
        className="h-full w-full bg-blue-50 border border-blue-200 rounded-lg"
        style={{ minHeight: '500px' }}
      >
        {!mapInstanceRef.current && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-blue-600">Loading map... Events: {events.length}</p>
            </div>
          </div>
        )}
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 space-y-2 z-[1000]">
        <Button
          size="sm"
          variant="outline"
          className="bg-white shadow-lg hover:bg-neutral-50 p-2"
          onClick={() => handleMapControl('toggle-heatmap')}
        >
          <Flame className="h-4 w-4 text-accent" />
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="bg-white shadow-lg hover:bg-neutral-50 p-2"
          onClick={() => handleMapControl('toggle-clusters')}
        >
          <Layers className="h-4 w-4 text-primary" />
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="bg-white shadow-lg hover:bg-neutral-50 p-2"
          onClick={() => handleMapControl('center-map')}
        >
          <Crosshair className="h-4 w-4 text-neutral-600" />
        </Button>
      </div>

      {/* Legend */}
      <Card className="absolute bottom-4 left-4 shadow-lg z-[1000]">
        <CardContent className="p-4">
          <h4 className="font-semibold text-sm mb-2">Severity Levels</h4>
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-critical rounded-full"></div>
              <span className="text-sm">Critical</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-accent rounded-full"></div>
              <span className="text-sm">High</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-warning rounded-full"></div>
              <span className="text-sm">Medium</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-success rounded-full"></div>
              <span className="text-sm">Low</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading overlay */}
      {!events.length && (
        <div className="absolute inset-0 bg-neutral-100 bg-opacity-50 flex items-center justify-center z-[1000]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
            <p className="text-sm text-neutral-600">Loading map data...</p>
          </div>
        </div>
      )}

      {/* Load Leaflet CSS */}
      <link 
        rel="stylesheet" 
        href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
      />
    </div>
  );
}
