import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Map, Users, Heart, AlertTriangle, Globe } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Shield className="h-8 w-8 text-primary" />
              <h1 className="text-xl font-bold text-neutral-700">DisasterWatch India</h1>
            </div>
            <Button onClick={() => window.location.href = '/api/login'}>
              Sign In
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-neutral-800 mb-6">
            Real-time Disaster
            <span className="text-primary block">Intelligence Platform</span>
          </h1>
          <p className="text-xl text-neutral-600 mb-8 max-w-2xl mx-auto">
            Connecting NGOs, donors, and communities to provide rapid disaster response 
            across India. Monitor events, coordinate relief efforts, and save lives together.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              onClick={() => window.location.href = '/api/login'}
              className="bg-primary hover:bg-blue-700"
            >
              Get Started
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={() => window.location.href = '/api/login'}
            >
              View Dashboard
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-primary mb-2">24/7</div>
              <div className="text-neutral-600">Real-time Monitoring</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-secondary mb-2">150+</div>
              <div className="text-neutral-600">Verified NGOs</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-accent mb-2">1000+</div>
              <div className="text-neutral-600">Lives Impacted</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-warning mb-2">28</div>
              <div className="text-neutral-600">States Covered</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-neutral-800 mb-4">
              Comprehensive Disaster Response
            </h2>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
              Our platform integrates multiple data sources and stakeholders to provide 
              the most effective disaster response coordination in India.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <Map className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Interactive Mapping</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-neutral-600">
                  Real-time disaster event visualization with severity levels, 
                  affected areas, and response coordination on an interactive map.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <Users className="h-12 w-12 text-secondary mb-4" />
                <CardTitle>NGO Coordination</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-neutral-600">
                  Enable NGOs to create campaigns, request resources, manage volunteers, 
                  and coordinate relief efforts efficiently.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <Heart className="h-12 w-12 text-accent mb-4" />
                <CardTitle>Donation Portal</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-neutral-600">
                  Simple platform for donors to contribute money, items, or volunteer 
                  time to specific disaster relief campaigns.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <AlertTriangle className="h-12 w-12 text-warning mb-4" />
                <CardTitle>Early Warning System</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-neutral-600">
                  AI-powered event classification and severity estimation with 
                  multi-channel notifications for critical situations.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <Globe className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Multi-source Data</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-neutral-600">
                  Integration with weather APIs, news sources, social media, 
                  and crowdsourced reports for comprehensive coverage.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <Shield className="h-12 w-12 text-secondary mb-4" />
                <CardTitle>Verified Information</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-neutral-600">
                  Rigorous verification process for events and NGOs to ensure 
                  reliable information and trustworthy relief efforts.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Join the Disaster Response Network
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Whether you're an NGO, donor, volunteer, or concerned citizen, 
            help us build a more resilient India.
          </p>
          <Button 
            size="lg" 
            variant="secondary"
            onClick={() => window.location.href = '/api/login'}
            className="bg-white text-primary hover:bg-neutral-100"
          >
            Start Making a Difference
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Shield className="h-6 w-6" />
                <span className="font-semibold">DisasterWatch India</span>
              </div>
              <p className="text-neutral-400">
                Real-time disaster intelligence and coordination platform for India.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Platform</h3>
              <ul className="space-y-2 text-neutral-400">
                <li>Dashboard</li>
                <li>NGO Portal</li>
                <li>Donor Portal</li>
                <li>Reports</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-neutral-400">
                <li>Help Center</li>
                <li>Documentation</li>
                <li>API Access</li>
                <li>Contact Us</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Connect</h3>
              <ul className="space-y-2 text-neutral-400">
                <li>Twitter</li>
                <li>LinkedIn</li>
                <li>GitHub</li>
                <li>Newsletter</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-neutral-700 mt-8 pt-8 text-center text-neutral-400">
            <p>&copy; 2024 DisasterWatch India. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
