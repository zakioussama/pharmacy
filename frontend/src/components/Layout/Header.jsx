import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useQuery } from '@tanstack/react-query';
import { notificationAPI } from '@/services/api';
import { formatDistanceToNow } from 'date-fns';

const Header = () => {
  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationAPI.getAll(),
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['notifications-unread'],
    queryFn: () => notificationAPI.getUnreadCount(),
    refetchInterval: 30000,
  });

  const unreadNotifications = notifications.filter(n => !n.read);

  const handleMarkAsRead = async (id) => {
    await notificationAPI.markAsRead(id);
    // Query will refetch automatically
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'inventory_request':
        return '📦';
      case 'low_stock':
        return '⚠️';
      case 'ticket_assignment':
        return '🎫';
      default:
        return '🔔';
    }
  };

  const getNotificationLabel = (type) => {
    switch (type) {
      case 'inventory_request':
        return 'Inventory Request';
      case 'low_stock':
        return 'Low Stock Warning';
      case 'ticket_assignment':
        return 'Ticket Assignment';
      default:
        return 'Notification';
    }
  };

  return (
    <header className="h-16 border-b border-border bg-background flex items-center justify-between px-6">
      <div className="flex-1">
        {/* Optional: Breadcrumbs or page title can go here */}
      </div>

      <div className="flex items-center gap-4">
        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <div className="p-2 border-b">
              <h3 className="font-semibold">Notifications</h3>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  No notifications
                </div>
              ) : (
                notifications.map((notification) => (
                  <DropdownMenuItem
                    key={notification.id}
                    className={`flex flex-col items-start p-3 cursor-pointer ${
                      !notification.read ? 'bg-accent' : ''
                    }`}
                    onClick={() => !notification.read && handleMarkAsRead(notification.id)}
                  >
                    <div className="flex items-center gap-2 w-full">
                      <span className="text-lg">{getNotificationIcon(notification.type)}</span>
                      <div className="flex-1">
                        <div className="font-medium text-sm">
                          {getNotificationLabel(notification.type)}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {notification.message}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                        </div>
                      </div>
                    </div>
                  </DropdownMenuItem>
                ))
              )}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default Header;

