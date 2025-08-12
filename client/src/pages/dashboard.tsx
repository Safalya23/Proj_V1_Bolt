import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import DisasterMap from "@/components/map/DisasterMap";
import EventsPanel from "@/components/events/EventsPanel";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, X } from "lucide-react";

export default function Dashboard() {
  console.log("Dashboard component rendering");
  
  const [alertVisible, setAlertVisible] = useState(true);
  const [mapFilters, setMapFilters] = useState({
    eventType: "all",
    severity: ["critical", "high"],
    dateRange: "7d"
  });

  const { data: stats, error: statsError } = useQuery({
    queryKey: ["/api/stats"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: events, error: eventsError, refetch: refetchEvents } = useQuery({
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

  console.log("Dashboard data:", { events: events?.length, stats, eventsError, statsError });

  // Auto-refresh events every minute
  useEffect(() => {
    const interval = setInterval(() => {
      refetchEvents();
    }, 60000);
    return () => clearInterval(interval);
  }, [refetchEvents]);

  if (eventsError || statsError) {
    console.error("Dashboard errors:", { eventsError, statsError });
    return (
      <div className="min-h-screen bg-red-100 p-8">
        <h1 className="text-2xl font-bold text-red-800">Dashboard Error</h1>
        <p className="text-red-600">Events Error: {eventsError?.message}</p>
        <p className="text-red-600">Stats Error: {statsError?.message}</p>
      </div>
    );
  }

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
            <div className="flex-1 relative bg-yellow-200 border-4 border-yellow-600">
              <div className="absolute top-0 left-0 bg-purple-500 text-white p-2 z-50">
                DASHBOARD MAIN AREA - Events loaded: {events ? events.length : 'null'}
              </div>
              
              {/* Temporarily replacing the problematic components */}
              <div className="h-full w-full bg-green-200 p-4">
                <h2 className="text-xl font-bold mb-4">DISASTER MAP PLACEHOLDER</h2>
                <p>Events: {events ? events.length : 0}</p>
                <p>Map filters: {JSON.stringify(mapFilters)}</p>
                <div className="mt-4 space-y-2">
                  {events?.slice(0, 3).map((event: any, i: number) => (
                    <div key={i} className="p-2 bg-white rounded">
                      {event.eventType} in {event.location} - {event.severity}
                    </div>
                  ))}
                </div>
              </div>
              
            </div>
            
            <div className="w-80 bg-gray-100 p-4">
              <h3 className="font-bold">EVENTS PANEL PLACEHOLDER</h3>
              <p>Total events: {events ? events.length : 0}</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
