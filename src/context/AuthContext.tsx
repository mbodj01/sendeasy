
import { unsubscribePush } from '@/lib/pwa';
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { authService } from '@/api/authService';
import { notificationService } from '@/api/notificationService';
import { User, Notification as AppNotification } from '@/types';
import { toast } from '@/hooks/use-toast';

interface LocalNotification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  date: Date;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: Omit<User, 'id'> & { password: string }) => Promise<void>;
  logout: () => Promise<void>;
  notifications: LocalNotification[];
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  // Change à chaque nouvelle notification : les pages s'en servent pour se rafraîchir
  latestNotificationId: string | undefined;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Utilisateur enregistré, seulement s'il a aussi un token
const readStoredUser = (): User | null => {
  try {
    const stored = localStorage.getItem('user');
    return stored && localStorage.getItem('token') ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(readStoredUser);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState<LocalNotification[]>([]);
  
  // Notifications déjà vues, pour n'afficher un message que pour les nouvelles
  const knownIds = useRef<Set<string> | null>(null);

  // Vérifie les nouvelles notifications toutes les 15 secondes et au retour sur l'application
  useEffect(() => {
    knownIds.current = null;
    if (!user) return;

    const refresh = () => {
      if (!document.hidden) loadUserNotifications(user.id);
    };
    loadUserNotifications(user.id);
    const timer = window.setInterval(refresh, 15000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [user]);

  const loadUserNotifications = async (userId: string) => {
    try {
      const apiNotifs = await notificationService.getUserNotifications(userId);
      
      const convertedNotifs: LocalNotification[] = apiNotifs.map(n => ({
        id: n.id,
        title: n.title || 'Notification',
        message: n.message,
        read: n.read || false,
        date: new Date(n.createdAt)
      }));
      
      // Réponse arrivée après une déconnexion : on l'ignore
      if (readStoredUser()?.id !== userId) return;

      const known = knownIds.current;
      if (known) {
        const fresh = convertedNotifs.filter(n => !n.read && !known.has(n.id));
        if (fresh.length > 0) {
          toast({ title: fresh[0].title, description: fresh[0].message });
        }
      }
      knownIds.current = new Set(convertedNotifs.map(n => n.id));
      setNotifications(convertedNotifs);
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  const openSession = async (email: string, password: string) => {
    const response = await authService.login({ email, password });
    if (!response.token || !response.user) {
      throw new Error('Réponse de connexion invalide');
    }
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    setUser(response.user);
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      await openSession(email, password);
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: Omit<User, 'id'> & { password: string }) => {
    setLoading(true);
    try {
      await authService.register({ ...userData, role: userData.role as 'EXPEDITEUR' | 'GP', phone: userData.phone || '' });
      // L'inscription ne renvoie pas de token : on se connecte juste après
      await openSession(userData.email, userData.password);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    // Avant d'effacer le jeton, dont l'appel a besoin
    await Promise.race([unsubscribePush(), new Promise(resolve => setTimeout(resolve, 2000))])
      .catch(error => console.error('Push:', error));
    setUser(null);
    setNotifications([]);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const markNotificationAsRead = async (id: string) => {
    try {
      if (user) {
        await notificationService.markNotificationAsRead(id);
        await loadUserNotifications(user.id);
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllNotificationsAsRead = async () => {
    if (!user) return;
    try {
      await Promise.all(
        notifications.filter(n => !n.read).map(n => notificationService.markNotificationAsRead(n.id))
      );
      await loadUserNotifications(user.id);
    } catch (error) {
      console.error('Error marking notifications as read:', error);
    }
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        loading, 
        login, 
        register, 
        logout, 
        notifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        latestNotificationId: notifications[0]?.id
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
