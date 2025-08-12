import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Plus, Megaphone } from "lucide-react";

interface SidebarProps {
  stats?: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    activeNgos: number;
    totalCampaigns: number;
  };
  filters: {
    eventType: string;
    severity: string[];
    dateRange: string;
  };
  onFiltersChange: (filters: any) => void;
}

export default function Sidebar({ stats, filters, onFiltersChange }: SidebarProps) {
  const updateFilter = (key: string, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const toggleSeverity = (severity: string) => {
    const newSeverity = filters.severity.includes(severity)
      ? filters.severity.filter(s => s !== severity)
      : [...filters.severity, severity];
    updateFilter('severity', newSeverity);
  };

  const eventTypes = [
    { value: "all", label: "All Types" },
    { value: "flood", label: "Flood" },
    { value: "earthquake", label: "Earthquake" },
    { value: "cyclone", label: "Cyclone" },
    { value: "fire", label: "Fire" },
    { value: "landslide", label: "Landslide" },
    { value: "storm", label: "Storm" },
    { value: "drought", label: "Drought" },
  ];

  return (
    <aside className="w-64 bg-white shadow-lg border-r border-neutral-200 hidden lg:block">
      <div className="p-6">
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wide">
              Live Statistics
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-critical rounded-full"></div>
                  <span className="text-sm font-medium">Critical Events</span>
                </div>
                <span className="text-lg font-bold text-critical">
                  {stats?.critical || 0}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-accent rounded-full"></div>
                  <span className="text-sm font-medium">High Priority</span>
                </div>
                <span className="text-lg font-bold text-accent">
                  {stats?.high || 0}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-secondary rounded-full"></div>
                  <span className="text-sm font-medium">Active NGOs</span>
                </div>
                <span className="text-lg font-bold text-secondary">
                  {stats?.activeNgos || 0}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-primary rounded-full"></div>
                  <span className="text-sm font-medium">Campaigns</span>
                </div>
                <span className="text-lg font-bold text-primary">
                  {stats?.totalCampaigns || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wide">
              Filters
            </h3>
            
            {/* Event Type Filter */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-neutral-700">Event Type</Label>
              <Select 
                value={filters.eventType} 
                onValueChange={(value) => updateFilter('eventType', value)}
              >
                <SelectTrigger className="w-full text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {eventTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* Severity Filter */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-neutral-700">Severity</Label>
              <div className="space-y-2">
                {[
                  { id: "critical", label: "Critical", color: "text-critical" },
                  { id: "high", label: "High", color: "text-accent" },
                  { id: "medium", label: "Medium", color: "text-warning" },
                  { id: "low", label: "Low", color: "text-success" },
                ].map((severity) => (
                  <div key={severity.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={severity.id}
                      checked={filters.severity.includes(severity.id)}
                      onCheckedChange={() => toggleSeverity(severity.id)}
                    />
                    <Label 
                      htmlFor={severity.id} 
                      className={`text-sm cursor-pointer ${severity.color}`}
                    >
                      {severity.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Date Range */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-neutral-700">Date Range</Label>
              <Select 
                value={filters.dateRange} 
                onValueChange={(value) => updateFilter('dateRange', value)}
              >
                <SelectTrigger className="w-full text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="24h">Last 24 Hours</SelectItem>
                  <SelectItem value="3d">Last 3 Days</SelectItem>
                  <SelectItem value="7d">Last 7 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wide">
              Quick Actions
            </h3>
            <div className="space-y-2">
              <Button 
                className="w-full bg-primary text-white hover:bg-blue-700 text-sm"
                onClick={() => {
                  // This would open a report incident modal
                  console.log('Report incident');
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Report Incident
              </Button>
              <Button 
                className="w-full bg-secondary text-white hover:bg-green-700 text-sm"
                onClick={() => window.location.href = '/ngo-portal'}
              >
                <Megaphone className="h-4 w-4 mr-2" />
                Create Campaign
              </Button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
