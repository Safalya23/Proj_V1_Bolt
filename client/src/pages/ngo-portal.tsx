import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Header from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Megaphone, Package, Users, TrendingUp, Plus, Calendar, MapPin, Target } from "lucide-react";

const ngoRegistrationSchema = z.object({
  name: z.string().min(2, "NGO name must be at least 2 characters"),
  description: z.string().min(50, "Description must be at least 50 characters"),
  registrationNumber: z.string().optional(),
  contactEmail: z.string().email("Invalid email address"),
  contactPhone: z.string().min(10, "Phone number must be at least 10 digits"),
  address: z.string().min(10, "Address must be at least 10 characters"),
  website: z.string().url().optional().or(z.literal("")),
  focusAreas: z.array(z.string()).min(1, "Select at least one focus area"),
});

const campaignSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(100, "Description must be at least 100 characters"),
  eventId: z.string().optional(),
  goalAmount: z.string().transform(val => val ? parseFloat(val) : undefined),
  targetLocation: z.string().min(5, "Target location is required"),
  urgencyLevel: z.enum(["low", "medium", "high", "critical"]),
  resourcesNeeded: z.array(z.string()).min(1, "Select at least one resource type"),
  volunteersNeeded: z.string().transform(val => val ? parseInt(val) : undefined),
  endDate: z.string().optional(),
});

type NgoRegistrationForm = z.infer<typeof ngoRegistrationSchema>;
type CampaignForm = z.infer<typeof campaignSchema>;

export default function NgoPortal() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: ngoProfile } = useQuery({
    queryKey: ["/api/ngos/profile"],
    retry: false,
  });

  const { data: campaigns } = useQuery({
    queryKey: ["/api/campaigns", ngoProfile?.id],
    queryFn: async () => {
      if (!ngoProfile?.id) return [];
      const response = await fetch(`/api/campaigns?ngoId=${ngoProfile.id}`);
      if (!response.ok) throw new Error("Failed to fetch campaigns");
      return response.json();
    },
    enabled: !!ngoProfile?.id,
  });

  const { data: events } = useQuery({
    queryKey: ["/api/events"],
    queryFn: async () => {
      const response = await fetch("/api/events?severity=critical&severity=high&limit=20");
      if (!response.ok) throw new Error("Failed to fetch events");
      return response.json();
    },
  });

  const { data: recentPledges } = useQuery({
    queryKey: ["/api/pledges/recent", ngoProfile?.id],
    queryFn: async () => {
      if (!campaigns?.length) return [];
      // Get pledges for all campaigns
      const allPledges = await Promise.all(
        campaigns.map(async (campaign: any) => {
          const response = await fetch(`/api/pledges?campaignId=${campaign.id}`);
          if (!response.ok) return [];
          return response.json();
        })
      );
      return allPledges.flat().slice(0, 10);
    },
    enabled: !!campaigns?.length,
  });

  const ngoRegistrationForm = useForm<NgoRegistrationForm>({
    resolver: zodResolver(ngoRegistrationSchema),
    defaultValues: {
      focusAreas: [],
    },
  });

  const campaignForm = useForm<CampaignForm>({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      urgencyLevel: "medium",
      resourcesNeeded: [],
    },
  });

  const registerNgoMutation = useMutation({
    mutationFn: async (data: NgoRegistrationForm) => {
      await apiRequest("POST", "/api/ngos", data);
    },
    onSuccess: () => {
      toast({
        title: "NGO Registered",
        description: "Your NGO has been registered successfully. Verification is pending.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/ngos/profile"] });
      ngoRegistrationForm.reset();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Registration Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const createCampaignMutation = useMutation({
    mutationFn: async (data: CampaignForm) => {
      await apiRequest("POST", "/api/campaigns", data);
    },
    onSuccess: () => {
      toast({
        title: "Campaign Created",
        description: "Your campaign has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/campaigns"] });
      campaignForm.reset();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Campaign Creation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-neutral-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading...</p>
        </div>
      </div>
    );
  }

  const focusAreaOptions = [
    "flood", "earthquake", "cyclone", "fire", "landslide", "drought", "tsunami", "storm"
  ];

  const resourceOptions = [
    "Food & Water", "Medical Supplies", "Volunteers", "Transportation", 
    "Shelter Materials", "Clothing", "Emergency Equipment", "Financial Aid"
  ];

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-800">NGO Portal</h1>
          <p className="text-neutral-600 mt-2">Coordinate disaster response and manage relief campaigns</p>
        </div>

        {!ngoProfile ? (
          // NGO Registration Form
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>Register Your NGO</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...ngoRegistrationForm}>
                <form onSubmit={ngoRegistrationForm.handleSubmit((data) => registerNgoMutation.mutate(data))} className="space-y-6">
                  <FormField
                    control={ngoRegistrationForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>NGO Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Relief India Foundation" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={ngoRegistrationForm.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe your NGO's mission and disaster response activities..."
                            className="min-h-[100px]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={ngoRegistrationForm.control}
                      name="contactEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact Email</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="contact@reliefindia.org" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={ngoRegistrationForm.control}
                      name="contactPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact Phone</FormLabel>
                          <FormControl>
                            <Input placeholder="+91 9876543210" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={ngoRegistrationForm.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Complete address with city and state..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={ngoRegistrationForm.control}
                      name="registrationNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Registration Number (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="NGO registration number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={ngoRegistrationForm.control}
                      name="website"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Website (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="https://www.reliefindia.org" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={ngoRegistrationForm.control}
                    name="focusAreas"
                    render={() => (
                      <FormItem>
                        <FormLabel>Focus Areas</FormLabel>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {focusAreaOptions.map((area) => (
                            <FormField
                              key={area}
                              control={ngoRegistrationForm.control}
                              name="focusAreas"
                              render={({ field }) => (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes(area)}
                                      onCheckedChange={(checked) => {
                                        return checked
                                          ? field.onChange([...field.value, area])
                                          : field.onChange(field.value?.filter((value) => value !== area))
                                      }}
                                    />
                                  </FormControl>
                                  <FormLabel className="text-sm font-normal capitalize">
                                    {area}
                                  </FormLabel>
                                </FormItem>
                              )}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={registerNgoMutation.isPending}
                  >
                    {registerNgoMutation.isPending ? "Registering..." : "Register NGO"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        ) : (
          // NGO Dashboard
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3">
                    <div className="bg-primary bg-opacity-10 p-3 rounded-lg">
                      <Megaphone className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-neutral-600">Active Campaigns</p>
                      <p className="text-2xl font-bold text-primary">
                        {campaigns?.filter((c: any) => c.status === 'active').length || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3">
                    <div className="bg-warning bg-opacity-10 p-3 rounded-lg">
                      <Package className="h-6 w-6 text-warning" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-neutral-600">Total Raised</p>
                      <p className="text-2xl font-bold text-warning">
                        ₹{campaigns?.reduce((sum: number, c: any) => sum + parseFloat(c.raisedAmount || 0), 0).toLocaleString() || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3">
                    <div className="bg-secondary bg-opacity-10 p-3 rounded-lg">
                      <Users className="h-6 w-6 text-secondary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-neutral-600">Volunteers</p>
                      <p className="text-2xl font-bold text-secondary">
                        {campaigns?.reduce((sum: number, c: any) => sum + (c.volunteersRegistered || 0), 0) || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3">
                    <div className="bg-accent bg-opacity-10 p-3 rounded-lg">
                      <TrendingUp className="h-6 w-6 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-neutral-600">Pledges</p>
                      <p className="text-2xl font-bold text-accent">
                        {recentPledges?.length || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Create Campaign */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Plus className="h-5 w-5" />
                    <span>Create New Campaign</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Form {...campaignForm}>
                    <form onSubmit={campaignForm.handleSubmit((data) => createCampaignMutation.mutate(data))} className="space-y-4">
                      <FormField
                        control={campaignForm.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Campaign Title</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Kerala Flood Relief 2024" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={campaignForm.control}
                        name="eventId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Related Disaster Event (Optional)</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select related event" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {events?.map((event: any) => (
                                  <SelectItem key={event.id} value={event.id}>
                                    {event.title} - {event.location}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={campaignForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Describe the relief efforts, target beneficiaries, and how donations will be used..."
                                className="min-h-[80px]"
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={campaignForm.control}
                          name="goalAmount"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Goal Amount (₹)</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="500000" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={campaignForm.control}
                          name="volunteersNeeded"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Volunteers Needed</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="50" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={campaignForm.control}
                          name="targetLocation"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Target Location</FormLabel>
                              <FormControl>
                                <Input placeholder="Kochi, Kerala" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={campaignForm.control}
                          name="urgencyLevel"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Urgency Level</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="low">Low</SelectItem>
                                  <SelectItem value="medium">Medium</SelectItem>
                                  <SelectItem value="high">High</SelectItem>
                                  <SelectItem value="critical">Critical</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={campaignForm.control}
                        name="resourcesNeeded"
                        render={() => (
                          <FormItem>
                            <FormLabel>Resources Needed</FormLabel>
                            <div className="grid grid-cols-2 gap-3">
                              {resourceOptions.map((resource) => (
                                <FormField
                                  key={resource}
                                  control={campaignForm.control}
                                  name="resourcesNeeded"
                                  render={({ field }) => (
                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                      <FormControl>
                                        <Checkbox
                                          checked={field.value?.includes(resource)}
                                          onCheckedChange={(checked) => {
                                            return checked
                                              ? field.onChange([...field.value, resource])
                                              : field.onChange(field.value?.filter((value) => value !== resource))
                                          }}
                                        />
                                      </FormControl>
                                      <FormLabel className="text-sm font-normal">
                                        {resource}
                                      </FormLabel>
                                    </FormItem>
                                  )}
                                />
                              ))}
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button 
                        type="submit" 
                        className="w-full" 
                        disabled={createCampaignMutation.isPending}
                      >
                        {createCampaignMutation.isPending ? "Creating..." : "Create Campaign"}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>

              {/* Recent Pledges */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Pledges</CardTitle>
                </CardHeader>
                <CardContent>
                  {recentPledges?.length ? (
                    <div className="space-y-4">
                      {recentPledges.slice(0, 5).map((pledge: any) => (
                        <div key={pledge.id} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                              <Users className="h-5 w-5 text-white" />
                            </div>
                            <div>
                              <p className="font-medium text-sm">
                                {pledge.pledgeType === 'money' ? 'Donation' : 
                                 pledge.pledgeType === 'volunteer_time' ? 'Volunteer' : 'Items'}
                              </p>
                              <p className="text-xs text-neutral-500">
                                {new Date(pledge.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            {pledge.pledgeType === 'money' && (
                              <span className="text-sm font-semibold text-secondary">₹{pledge.amount}</span>
                            )}
                            {pledge.pledgeType === 'volunteer_time' && (
                              <span className="text-sm font-semibold text-secondary">{pledge.volunteerHours}h</span>
                            )}
                            {pledge.pledgeType === 'items' && (
                              <span className="text-sm font-semibold text-secondary">Items</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-neutral-500">
                      <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No pledges received yet</p>
                      <p className="text-sm">Create campaigns to start receiving support</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Active Campaigns */}
            {campaigns?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Your Campaigns</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {campaigns.map((campaign: any) => (
                      <div key={campaign.id} className="border border-neutral-200 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <h3 className="font-semibold">{campaign.title}</h3>
                              <Badge variant={campaign.status === 'active' ? 'default' : 'secondary'}>
                                {campaign.status}
                              </Badge>
                              <Badge variant={campaign.urgencyLevel === 'critical' ? 'destructive' : 'outline'}>
                                {campaign.urgencyLevel}
                              </Badge>
                            </div>
                            <p className="text-sm text-neutral-600 mb-3">{campaign.description}</p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                              <div className="flex items-center space-x-2">
                                <Target className="h-4 w-4 text-neutral-500" />
                                <span>Goal: ₹{campaign.goalAmount?.toLocaleString()}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <TrendingUp className="h-4 w-4 text-secondary" />
                                <span>Raised: ₹{parseFloat(campaign.raisedAmount || 0).toLocaleString()}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <MapPin className="h-4 w-4 text-neutral-500" />
                                <span>{campaign.targetLocation}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Users className="h-4 w-4 text-neutral-500" />
                                <span>{campaign.volunteersRegistered} volunteers</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Calendar className="h-4 w-4 text-neutral-500" />
                                <span>Created {new Date(campaign.createdAt).toLocaleDateString()}</span>
                              </div>
                            </div>

                            {campaign.goalAmount && (
                              <div className="mt-3">
                                <div className="flex justify-between text-sm mb-1">
                                  <span>Progress</span>
                                  <span>{Math.round((parseFloat(campaign.raisedAmount || 0) / campaign.goalAmount) * 100)}%</span>
                                </div>
                                <div className="w-full bg-neutral-200 rounded-full h-2">
                                  <div 
                                    className="bg-secondary h-2 rounded-full transition-all duration-300" 
                                    style={{ 
                                      width: `${Math.min((parseFloat(campaign.raisedAmount || 0) / campaign.goalAmount) * 100, 100)}%` 
                                    }}
                                  ></div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
