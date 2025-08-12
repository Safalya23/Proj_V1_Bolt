import { useEffect, useState } from "react";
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
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Heart, Target, MapPin, Calendar, Users, TrendingUp, Clock } from "lucide-react";

const pledgeSchema = z.object({
  campaignId: z.string().min(1, "Campaign selection is required"),
  pledgeType: z.enum(["money", "items", "volunteer_time"]),
  amount: z.string().optional(),
  itemDescription: z.string().optional(),
  volunteerHours: z.string().optional(),
  message: z.string().optional(),
  isAnonymous: z.boolean().default(false),
  contactInfo: z.object({
    phone: z.string().optional(),
    email: z.string().email().optional(),
    address: z.string().optional(),
  }).optional(),
});

type PledgeForm = z.infer<typeof pledgeSchema>;

export default function DonorPortal() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [selectedAmount, setSelectedAmount] = useState<string>("");
  const [pledgeType, setPledgeType] = useState<"money" | "items" | "volunteer_time">("money");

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

  const { data: campaigns, isLoading: campaignsLoading } = useQuery({
    queryKey: ["/api/campaigns"],
    queryFn: async () => {
      const response = await fetch("/api/campaigns?status=active&limit=50");
      if (!response.ok) throw new Error("Failed to fetch campaigns");
      return response.json();
    },
  });

  const { data: myPledges } = useQuery({
    queryKey: ["/api/pledges"],
    retry: false,
  });

  const pledgeForm = useForm<PledgeForm>({
    resolver: zodResolver(pledgeSchema),
    defaultValues: {
      pledgeType: "money",
      isAnonymous: false,
    },
  });

  const createPledgeMutation = useMutation({
    mutationFn: async (data: PledgeForm) => {
      // Transform the data based on pledge type
      const pledgeData = {
        campaignId: data.campaignId,
        pledgeType: data.pledgeType,
        message: data.message,
        isAnonymous: data.isAnonymous,
        contactInfo: data.contactInfo,
        ...(data.pledgeType === "money" && { amount: parseFloat(data.amount || "0") }),
        ...(data.pledgeType === "items" && { itemDescription: data.itemDescription }),
        ...(data.pledgeType === "volunteer_time" && { volunteerHours: parseInt(data.volunteerHours || "0") }),
      };

      await apiRequest("POST", "/api/pledges", pledgeData);
    },
    onSuccess: () => {
      toast({
        title: "Pledge Created",
        description: "Thank you for your support! Your pledge has been recorded.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/pledges"] });
      queryClient.invalidateQueries({ queryKey: ["/api/campaigns"] });
      pledgeForm.reset();
      setSelectedAmount("");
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
        title: "Pledge Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const quickDonate = (campaignId: string, amount: number) => {
    pledgeForm.setValue("campaignId", campaignId);
    pledgeForm.setValue("pledgeType", "money");
    pledgeForm.setValue("amount", amount.toString());
    setSelectedAmount(amount.toString());
    setPledgeType("money");
  };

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

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-critical text-white';
      case 'high': return 'bg-accent text-white';
      case 'medium': return 'bg-warning text-white';
      default: return 'bg-success text-white';
    }
  };

  const getProgressPercentage = (raised: number, goal: number) => {
    return Math.min((raised / goal) * 100, 100);
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-800">Support Portal</h1>
          <p className="text-neutral-600 mt-2">Help communities in need through donations and volunteer work</p>
        </div>

        {campaignsLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-3 text-neutral-600">Loading campaigns...</span>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Active Campaigns */}
            <div>
              <h2 className="text-2xl font-semibold text-neutral-800 mb-6">Active Relief Campaigns</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {campaigns?.length ? campaigns.map((campaign: any) => (
                  <Card key={campaign.id} className="border-0 shadow-lg overflow-hidden">
                    <div className="h-48 bg-gradient-to-br from-neutral-200 to-neutral-300 relative">
                      <div className="absolute inset-0 bg-black bg-opacity-20"></div>
                      <div className="absolute top-4 left-4 flex items-center space-x-2">
                        <Badge className={getSeverityColor(campaign.urgencyLevel)}>
                          {campaign.urgencyLevel.toUpperCase()}
                        </Badge>
                        {campaign.targetLocation && (
                          <Badge variant="outline" className="bg-white bg-opacity-90">
                            {campaign.targetLocation.split(',')[0]}
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <CardContent className="p-6">
                      <h3 className="font-bold text-lg text-neutral-700 mb-2">{campaign.title}</h3>
                      <p className="text-sm text-neutral-600 mb-4 line-clamp-3">{campaign.description}</p>
                      
                      {campaign.goalAmount && (
                        <div className="space-y-3">
                          <div className="flex justify-between text-sm">
                            <span className="text-neutral-500">Progress</span>
                            <span className="font-medium">
                              {Math.round(getProgressPercentage(parseFloat(campaign.raisedAmount || 0), campaign.goalAmount))}%
                            </span>
                          </div>
                          <Progress 
                            value={getProgressPercentage(parseFloat(campaign.raisedAmount || 0), campaign.goalAmount)} 
                            className="h-2"
                          />
                          <div className="flex justify-between">
                            <span className="text-sm text-neutral-500">
                              Raised: <span className="font-medium text-secondary">₹{parseFloat(campaign.raisedAmount || 0).toLocaleString()}</span>
                            </span>
                            <span className="text-sm text-neutral-500">
                              Goal: <span className="font-medium">₹{campaign.goalAmount.toLocaleString()}</span>
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs text-neutral-500 mt-4 mb-4">
                        <div className="flex items-center space-x-1">
                          <Users className="h-3 w-3" />
                          <span>{campaign.volunteersRegistered || 0} volunteers</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(campaign.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div className="flex space-x-2">
                        <Button 
                          className="flex-1 bg-primary hover:bg-blue-700 text-white"
                          onClick={() => quickDonate(campaign.id, 1000)}
                        >
                          Donate Money
                        </Button>
                        <Button 
                          variant="outline" 
                          className="flex-1 border-secondary text-secondary hover:bg-secondary hover:text-white"
                          onClick={() => {
                            pledgeForm.setValue("campaignId", campaign.id);
                            setPledgeType("volunteer_time");
                          }}
                        >
                          Volunteer
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )) : (
                  <div className="col-span-full text-center py-12">
                    <Heart className="h-16 w-16 mx-auto text-neutral-300 mb-4" />
                    <h3 className="text-lg font-semibold text-neutral-600 mb-2">No Active Campaigns</h3>
                    <p className="text-neutral-500">Check back later for new relief campaigns that need support.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Emergency Donation */}
            <Card className="bg-gradient-to-r from-primary to-blue-600 text-white">
              <CardContent className="p-8 text-center">
                <h3 className="text-2xl font-bold mb-4">Make an Emergency Donation</h3>
                <p className="text-blue-100 mb-6">Your immediate support can save lives during disaster situations</p>
                
                <div className="flex justify-center space-x-4 mb-6">
                  {[1000, 2500, 5000].map((amount) => (
                    <Button
                      key={amount}
                      variant="secondary"
                      className="bg-white text-primary hover:bg-blue-50"
                      onClick={() => setSelectedAmount(amount.toString())}
                    >
                      ₹{amount.toLocaleString()}
                    </Button>
                  ))}
                  <Button
                    variant="secondary"
                    className="bg-white text-primary hover:bg-blue-50"
                    onClick={() => setSelectedAmount("custom")}
                  >
                    Custom
                  </Button>
                </div>
                
                {campaigns?.length > 0 && (
                  <Button
                    variant="outline"
                    className="bg-secondary text-white border-secondary hover:bg-green-600"
                    onClick={() => quickDonate(campaigns[0].id, parseInt(selectedAmount) || 1000)}
                    disabled={!selectedAmount}
                  >
                    Donate Now
                  </Button>
                )}
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Pledge Form */}
              <Card>
                <CardHeader>
                  <CardTitle>Make a Pledge</CardTitle>
                </CardHeader>
                <CardContent>
                  <Form {...pledgeForm}>
                    <form onSubmit={pledgeForm.handleSubmit((data) => createPledgeMutation.mutate(data))} className="space-y-4">
                      <FormField
                        control={pledgeForm.control}
                        name="campaignId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Select Campaign</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Choose a campaign to support" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {campaigns?.map((campaign: any) => (
                                  <SelectItem key={campaign.id} value={campaign.id}>
                                    {campaign.title} - {campaign.targetLocation}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={pledgeForm.control}
                        name="pledgeType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Type of Support</FormLabel>
                            <Select onValueChange={(value) => { field.onChange(value); setPledgeType(value as any); }} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="money">Money Donation</SelectItem>
                                <SelectItem value="items">Item Donation</SelectItem>
                                <SelectItem value="volunteer_time">Volunteer Time</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {pledgeType === "money" && (
                        <FormField
                          control={pledgeForm.control}
                          name="amount"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Amount (₹)</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  placeholder="5000" 
                                  {...field}
                                  value={selectedAmount === "custom" ? field.value : selectedAmount || field.value}
                                  onChange={(e) => {
                                    field.onChange(e);
                                    setSelectedAmount(e.target.value);
                                  }}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}

                      {pledgeType === "items" && (
                        <FormField
                          control={pledgeForm.control}
                          name="itemDescription"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Item Description</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder="Describe the items you wish to donate (e.g., blankets, food packets, medical supplies)..."
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}

                      {pledgeType === "volunteer_time" && (
                        <FormField
                          control={pledgeForm.control}
                          name="volunteerHours"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Hours Available</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="20" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}

                      <FormField
                        control={pledgeForm.control}
                        name="message"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Message (Optional)</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Add a message of support..." {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={pledgeForm.control}
                        name="isAnonymous"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <FormLabel className="text-sm font-normal">
                              Make this pledge anonymous
                            </FormLabel>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button 
                        type="submit" 
                        className="w-full bg-secondary hover:bg-green-700"
                        disabled={createPledgeMutation.isPending}
                      >
                        {createPledgeMutation.isPending ? "Creating Pledge..." : "Submit Pledge"}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>

              {/* My Pledges */}
              <Card>
                <CardHeader>
                  <CardTitle>My Pledges</CardTitle>
                </CardHeader>
                <CardContent>
                  {myPledges?.length ? (
                    <div className="space-y-4">
                      {myPledges.slice(0, 5).map((pledge: any) => (
                        <div key={pledge.id} className="border border-neutral-200 rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <Badge variant={pledge.status === 'confirmed' ? 'default' : 'secondary'}>
                                  {pledge.status}
                                </Badge>
                                <Badge variant="outline">
                                  {pledge.pledgeType === 'money' ? 'Donation' : 
                                   pledge.pledgeType === 'volunteer_time' ? 'Volunteer' : 'Items'}
                                </Badge>
                              </div>
                              
                              <div className="text-sm space-y-1">
                                {pledge.amount && (
                                  <div className="flex items-center space-x-1">
                                    <Target className="h-3 w-3 text-secondary" />
                                    <span className="font-semibold text-secondary">₹{pledge.amount}</span>
                                  </div>
                                )}
                                {pledge.volunteerHours && (
                                  <div className="flex items-center space-x-1">
                                    <Clock className="h-3 w-3 text-secondary" />
                                    <span className="font-semibold text-secondary">{pledge.volunteerHours} hours</span>
                                  </div>
                                )}
                                {pledge.itemDescription && (
                                  <p className="text-neutral-600">{pledge.itemDescription}</p>
                                )}
                                <div className="flex items-center space-x-1 text-neutral-500">
                                  <Calendar className="h-3 w-3" />
                                  <span>{new Date(pledge.createdAt).toLocaleDateString()}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Heart className="h-12 w-12 mx-auto text-neutral-300 mb-3" />
                      <p className="text-neutral-500">No pledges made yet</p>
                      <p className="text-sm text-neutral-400">Start supporting campaigns to see your pledges here</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
