import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, AlertTriangle, Info, CheckCircle } from "lucide-react";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'event_alert' | 'campaign_update' | 'system';
}

interface NotificationToastProps {
  notification: Notification | null;
  onClose: () => void;
}

export default function NotificationToast({ notification, onClose }: NotificationToastProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (notification) {
      setIsVisible(true);
      // Auto-hide after 5 seconds
      const timer = setTimeout(() => {
        handleClose();
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => {
      onClose();
    }, 300); // Wait for animation to complete
  };

  const getIcon = () => {
    switch (notification?.type) {
      case 'event_alert':
        return <AlertTriangle className="h-5 w-5 text-primary" />;
      case 'campaign_update':
        return <CheckCircle className="h-5 w-5 text-secondary" />;
      default:
        return <Info className="h-5 w-5 text-primary" />;
    }
  };

  if (!notification) return null;

  return (
    <div 
      className={`fixed top-20 right-4 z-50 transition-transform duration-300 ${
        isVisible ? 'translate-x-0' : 'translate-x-full'
      }`}
      style={{ width: '350px' }}
    >
      <Card className="shadow-lg border-l-4 border-l-primary">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            {getIcon()}
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-neutral-700 text-sm">
                {notification.title}
              </h4>
              <p className="text-sm text-neutral-600 mt-1 leading-relaxed">
                {notification.message}
              </p>
              <p className="text-xs text-neutral-500 mt-2">Just now</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="h-6 w-6 p-0 text-neutral-400 hover:text-neutral-600"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
