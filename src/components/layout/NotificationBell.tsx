import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

const NotificationBell = () => {
  const { user, notifications, markNotificationAsRead, markAllNotificationsAsRead } = useAuth();
  const navigate = useNavigate();
  const unread = notifications.filter(n => !n.read).length;

  const open = (id: string, title: string, read: boolean) => {
    if (!read) markNotificationAsRead(id);
    // Une nouvelle demande se traite depuis le tableau de bord du GP
    navigate(user?.role === 'GP' && title.startsWith('Nouvelle') ? '/dashboard' : '/reservations');
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications (${unread} non lues)`}>
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute top-0 right-0 min-w-[1.1rem] h-[1.1rem] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        collisionPadding={8}
        className="w-[calc(100vw-1rem)] sm:w-80 max-h-[70vh] overflow-y-auto"
      >
        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
        {unread > 0 && (
          <DropdownMenuItem className="text-primary cursor-pointer" onClick={markAllNotificationsAsRead}>
            Tout marquer comme lu
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        {notifications.length === 0 ? (
          <DropdownMenuItem disabled>Aucune notification</DropdownMenuItem>
        ) : (
          notifications.map(n => (
            <DropdownMenuItem
              key={n.id}
              className={cn('py-3 px-3 cursor-pointer items-start', !n.read && 'bg-secondary')}
              onClick={() => open(n.id, n.title, n.read)}
            >
              <div className="min-w-0">
                <p className={cn('text-sm', !n.read && 'font-semibold')}>{n.title}</p>
                <p className="text-sm text-muted-foreground break-words">{n.message}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatDistanceToNow(n.date, { addSuffix: true, locale: fr })}
                </p>
              </div>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NotificationBell;
