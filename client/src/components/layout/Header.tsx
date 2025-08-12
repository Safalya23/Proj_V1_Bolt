import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Shield, Bell, Menu } from "lucide-react";
import { useState } from "react";

export default function Header() {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { data: notifications } = useQuery({
    queryKey: ["/api/notifications"],
    enabled: isAuthenticated,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const unreadCount = notifications?.filter((n: any) => !n.isRead).length || 0;

  const navigation = [
    { name: "Dashboard", path: "/", active: location === "/" },
    { name: "NGO Portal", path: "/ngo-portal", active: location === "/ngo-portal" },
    { name: "Support", path: "/donor-portal", active: location === "/donor-portal" },
  ];

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'U';
  };

  return (
    <header className="bg-white shadow-lg border-b border-neutral-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center space-x-4">
            <Link href="/">
              <div className="flex items-center space-x-2 cursor-pointer">
                <Shield className="h-8 w-8 text-primary" />
                <h1 className="text-xl font-bold text-neutral-700">DisasterWatch India</h1>
              </div>
            </Link>
          </div>

          {/* Navigation - Desktop */}
          {isAuthenticated && (
            <nav className="hidden md:flex space-x-8">
              {navigation.map((item) => (
                <Link key={item.name} href={item.path}>
                  <span
                    className={`${
                      item.active
                        ? "text-primary border-b-2 border-primary"
                        : "text-neutral-500 hover:text-primary"
                    } transition-colors font-medium pb-1 cursor-pointer`}
                  >
                    {item.name}
                  </span>
                </Link>
              ))}
            </nav>
          )}

          {/* Right Side */}
          <div className="flex items-center space-x-4">
            {isAuthenticated && (
              <>
                {/* Language Selector */}
                <Select defaultValue="en">
                  <SelectTrigger className="w-20 h-8 text-sm border-neutral-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="hi">हिंदी</SelectItem>
                  </SelectContent>
                </Select>

                {/* Notifications */}
                <div className="relative">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="relative p-2 text-neutral-500 hover:text-primary hover:bg-blue-50"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <Badge
                        variant="destructive"
                        className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                      >
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </Badge>
                    )}
                  </Button>
                </div>

                {/* User Profile */}
                <div className="flex items-center space-x-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.profileImageUrl} alt="Profile" />
                    <AvatarFallback className="bg-primary text-white text-sm">
                      {getInitials(user?.firstName, user?.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden sm:block">
                    <p className="text-sm font-medium text-neutral-700">
                      {user?.firstName && user?.lastName 
                        ? `${user.firstName} ${user.lastName}`
                        : user?.email?.split('@')[0] || 'User'
                      }
                    </p>
                    <p className="text-xs text-neutral-500">
                      {user?.userType === 'ngo' ? 'NGO Partner' : 'Supporter'}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.location.href = '/api/logout'}
                    className="text-xs text-neutral-500 hover:text-neutral-700"
                  >
                    Logout
                  </Button>
                </div>
              </>
            )}

            {!isAuthenticated && (
              <Button 
                onClick={() => window.location.href = '/api/login'}
                className="bg-primary hover:bg-blue-700"
              >
                Sign In
              </Button>
            )}

            {/* Mobile menu button */}
            {isAuthenticated && (
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <Menu className="h-5 w-5" />
              </Button>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        {isAuthenticated && mobileMenuOpen && (
          <div className="md:hidden border-t border-neutral-200 py-4">
            <nav className="space-y-2">
              {navigation.map((item) => (
                <Link key={item.name} href={item.path}>
                  <a
                    className={`block px-3 py-2 rounded-md ${
                      item.active
                        ? "text-primary bg-blue-50"
                        : "text-neutral-600 hover:text-primary hover:bg-neutral-50"
                    } transition-colors font-medium`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.name}
                  </a>
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
