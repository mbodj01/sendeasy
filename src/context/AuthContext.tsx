
import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '@/api/authService';
import { notificationService } from '@/api/notificationService';
import { User, Notification as AppNotification } from '@/types';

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
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_USERS = [
  {
    id: '1',
    email: 'gp@example.com',
    password: 'password',
    name: 'Jean Dupont',
    phone: '0123456789',
    role: 'GP' as const
  },
  {
    id: '2',
    email: 'expediteur@example.com',
    password: 'password',
    name: 'Marie Martin', 
    phone: '0123456789',
    role: 'EXPEDITEUR' as const
  }
];

const MOCK_NOTIFICATIONS = [
  {
    id: '1',
    title: 'Réservation acceptée',
    message: 'Votre réservation pour Paris a été acceptée.',
    read: false,
    date: new Date()
  },
  {
    id: '2',
    title: 'Nouvelle demande',
    message: 'Vous avez reçu une nouvelle demande de réservation.',
    read: true,
    date: new Date(Date.now() - 86400000) // 1 day ago
  }
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<LocalNotification[]>([]);
  const [useApi, setUseApi] = useState(true); // Changed from false to true to use the real API

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser && storedUser !== "undefined") {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        
        if (useApi) {
          loadUserNotifications(parsedUser.id);
        } else {
          const storedNotifications = localStorage.getItem('notifications');
          if (storedNotifications && storedNotifications !== "undefined") {
            try {
              setNotifications(JSON.parse(storedNotifications));
            } catch (error) {
              console.error('Error parsing notifications from localStorage:', error);
              setNotifications(MOCK_NOTIFICATIONS);
              localStorage.setItem('notifications', JSON.stringify(MOCK_NOTIFICATIONS));
            }
          } else {
            setNotifications(MOCK_NOTIFICATIONS);
            localStorage.setItem('notifications', JSON.stringify(MOCK_NOTIFICATIONS));
          }
        }
      } catch (error) {
        console.error('Error parsing user from localStorage:', error);
        localStorage.removeItem('user'); // Remove invalid JSON
      }
    }
    setLoading(false);
  }, [useApi]);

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
      
      setNotifications(convertedNotifs);
    } catch (error) {
      console.error('Error loading notifications:', error);
      const storedNotifications = localStorage.getItem('notifications');
      if (storedNotifications && storedNotifications !== "undefined") {
        try {
          setNotifications(JSON.parse(storedNotifications));
        } catch (error) {
          console.error('Error parsing stored notifications:', error);
          setNotifications(MOCK_NOTIFICATIONS);
        }
      } else {
        setNotifications(MOCK_NOTIFICATIONS);
      }
    }
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    
    try {
      if (useApi) {
        console.log('Using real API for login');
        const response = await authService.login({ email, password });
        console.log('Login API response:', response);
        
        if (!response || !response.user) {
          throw new Error('Réponse de connexion invalide');
        }
        
        setUser(response.user);
        localStorage.setItem('user', JSON.stringify(response.user));
        
        await loadUserNotifications(response.user.id);
      } else {
        // Using mock data for testing
        const matchedUser = MOCK_USERS.find(
          u => u.email === email && u.password === password
        );
        
        if (!matchedUser) {
          throw new Error('Identifiants invalides');
        }
        
        const { password: _, ...userWithoutPassword } = matchedUser;
        
        setUser(userWithoutPassword);
        localStorage.setItem('user', JSON.stringify(userWithoutPassword));
        
        setNotifications(MOCK_NOTIFICATIONS);
        localStorage.setItem('notifications', JSON.stringify(MOCK_NOTIFICATIONS));
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: Omit<User, 'id'> & { password: string }) => {
    setLoading(true);
    
    try {
      if (useApi) {
        const response = await authService.register({
          email: userData.email,
          password: userData.password,
          name: userData.name,
          phone: userData.phone || '',
          role: userData.role
        });
        setUser(response.user);
        localStorage.setItem('user', JSON.stringify(response.user));
        
        setNotifications([]);
      } else {
        const newUser = {
          ...userData,
          id: Math.random().toString(36).substr(2, 9)
        };
        
        if (MOCK_USERS.some(u => u.email === userData.email)) {
          throw new Error('Cet email est déjà utilisé');
        }
        
        // Ensure phone is a string (required for mock users)
        const phoneValue = userData.phone || '';
        
        MOCK_USERS.push({...newUser, phone: phoneValue, password: userData.password});
        
        const { password: _, ...userWithoutPassword } = newUser;
        
        setUser(userWithoutPassword);
        localStorage.setItem('user', JSON.stringify(userWithoutPassword));
        
        setNotifications([]);
        localStorage.setItem('notifications', JSON.stringify([]));
      }
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setUser(null);
    setNotifications([]);
    localStorage.removeItem('user');
    localStorage.removeItem('notifications');
  };

  const markNotificationAsRead = async (id: string) => {
    try {
      if (useApi && user) {
        await notificationService.markNotificationAsRead(id);
        await loadUserNotifications(user.id);
      } else {
        const updatedNotifications = notifications.map(notification => 
          notification.id === id ? { ...notification, read: true } : notification
        );
        
        setNotifications(updatedNotifications);
        localStorage.setItem('notifications', JSON.stringify(updatedNotifications));
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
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
        markNotificationAsRead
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
