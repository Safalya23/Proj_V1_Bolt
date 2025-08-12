import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import DisasterMap from "@/components/map/DisasterMap";
import EventsPanel from "@/components/events/EventsPanel";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, X } from "lucide-react";

export default function Dashboard() {
  const [alertVisible, setAlertVisible] = useState(true);
  const [mapFilters, setMapFilters] = useState({
    eventType: "all",
    severity: ["critical", "high"],
    dateRange: "7d"
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: events, refetch: refetchEvents } = useQuery({
    queryKey: ["/api/events", mapFilters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (mapFilters.eventType && mapFilters.eventType !== "all") params.append("eventType", mapFilters.eventType);
      if (mapFilters.severity.length) {
        mapFilters.severity.forEach(s => params.append("severity", s));
      }
      if (mapFilters.dateRange) params.append("dateRange", mapFilters.dateRange);
      
      const response = await fetch(`/api/events?${params}`);
      if (!response.ok) throw new Error("Failed to fetch events");
      return response.json();
    },
    refetchInterval: 60000, // Refresh every minute
  });

  // Auto-refresh events every minute
  useEffect(() => {
    const interval = setInterval(() => {
      refetchEvents();
    }, 60000);
    return () => clearInterval(interval);
  }, [refetchEvents]);

  const criticalEvents = events?.filter((e: any) => e.severity === 'critical') || [];
  const currentAlert = criticalEvents[0];

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header />
      
      {/* Critical Alert Bar */}
      {alertVisible && currentAlert && (
        <Alert className="rounded-none border-0 bg-critical text-white">
          <AlertTriangle className="h-4 w-4 text-yellow-300" />
          <AlertDescription className="flex items-center justify-between w-full">
            <div className="flex items-center space-x-3">
              <span className="font-medium">CRITICAL ALERT:</span>
              <span>{currentAlert.title} - {currentAlert.location}</span>
            </div>
            <button 
              onClick={() => setAlertVisible(false)}
              className="text-white hover:text-yellow-300"
            >
              <X className="h-4 w-4" />
            </button>
          </AlertDescription>
        </Alert>
      )}

      <div className="flex h-screen">
        <Sidebar 
          stats={stats}
          filters={mapFilters}
          onFiltersChange={setMapFilters}
        />
        
        <main className="flex-1 overflow-hidden">
          <div className="h-full flex flex-col lg:flex-row">
            <div className="flex-1 relative">
              <DisasterMap 
                events={events || []}
                filters={mapFilters}
              />
            </div>
            
            <EventsPanel 
              events={events || []}
              onRefresh={refetchEvents}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
