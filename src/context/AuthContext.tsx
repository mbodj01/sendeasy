
import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '@/api/authService';
import { notificationService } from '@/api/notificationService';

// Type definitions
export type UserType = 'GP' | 'Expéditeur';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  userType: UserType;
}

export interface Notification {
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
  notifications: Notification[];
  markNotificationAsRead: (id: string) => void;
}

// Create the context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock data for demonstration purposes - Nous conservons ceci pour le développement hors ligne
const MOCK_USERS = [
  {
    id: '1',
    email: 'gp@example.com',
    password: 'password',
    firstName: 'Jean',
    lastName: 'Dupont',
    phone: '0123456789',
    userType: 'GP' as UserType
  },
  {
    id: '2',
    email: 'expediteur@example.com',
    password: 'password',
    firstName: 'Marie',
    lastName: 'Martin',
    phone: '0123456789',
    userType: 'Expéditeur' as UserType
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

// Provider component
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [useApi, setUseApi] = useState(true); // Pour basculer entre l'API et les données simulées

  // Check for existing session on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      
      // Charger les notifications de l'utilisateur
      if (useApi) {
        loadUserNotifications(parsedUser.id);
      } else {
        // Fallback aux notifications simulées
        const storedNotifications = localStorage.getItem('notifications');
        if (storedNotifications) {
          setNotifications(JSON.parse(storedNotifications));
        } else {
          // Set mock notifications for demonstration
          setNotifications(MOCK_NOTIFICATIONS);
          localStorage.setItem('notifications', JSON.stringify(MOCK_NOTIFICATIONS));
        }
      }
    }
    setLoading(false);
  }, [useApi]);

  // Charger les notifications de l'utilisateur depuis l'API
  const loadUserNotifications = async (userId: string) => {
    try {
      const notifs = await notificationService.getUserNotifications(userId);
      setNotifications(notifs);
    } catch (error) {
      console.error('Error loading notifications:', error);
      // En cas d'erreur, on utilise les notifications stockées localement ou simulées
      const storedNotifications = localStorage.getItem('notifications');
      if (storedNotifications) {
        setNotifications(JSON.parse(storedNotifications));
      } else {
        setNotifications(MOCK_NOTIFICATIONS);
      }
    }
  };

  // Login function
  const login = async (email: string, password: string) => {
    setLoading(true);
    
    try {
      if (useApi) {
        // Utiliser l'API
        const response = await authService.login({ email, password });
        setUser(response.user);
        localStorage.setItem('user', JSON.stringify(response.user));
        
        // Charger les notifications
        await loadUserNotifications(response.user.id);
      } else {
        // Utiliser les données simulées
        const matchedUser = MOCK_USERS.find(
          u => u.email === email && u.password === password
        );
        
        if (!matchedUser) {
          throw new Error('Identifiants invalides');
        }
        
        // Omit password before storing
        const { password: _, ...userWithoutPassword } = matchedUser;
        
        // Save to state and localStorage
        setUser(userWithoutPassword);
        localStorage.setItem('user', JSON.stringify(userWithoutPassword));
        
        // Set mock notifications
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

  // Register function
  const register = async (userData: Omit<User, 'id'> & { password: string }) => {
    setLoading(true);
    
    try {
      if (useApi) {
        // Utiliser l'API
        const response = await authService.register(userData);
        setUser(response.user);
        localStorage.setItem('user', JSON.stringify(response.user));
        
        // Initialiser les notifications
        setNotifications([]);
      } else {
        // Mock registration
        const newUser = {
          ...userData,
          id: Math.random().toString(36).substr(2, 9) // Generate a random ID
        };
        
        // Check if email already exists
        if (MOCK_USERS.some(u => u.email === userData.email)) {
          throw new Error('Cet email est déjà utilisé');
        }
        
        // Add to mock users (in a real app, this would be an API call)
        MOCK_USERS.push({...newUser, password: userData.password});
        
        // Omit password before storing
        const { password: _, ...userWithoutPassword } = newUser;
        
        // Save to state and localStorage
        setUser(userWithoutPassword);
        localStorage.setItem('user', JSON.stringify(userWithoutPassword));
        
        // Initialize empty notifications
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

  // Logout function
  const logout = async () => {
    setUser(null);
    setNotifications([]);
    localStorage.removeItem('user');
    localStorage.removeItem('notifications');
  };

  // Mark notification as read
  const markNotificationAsRead = async (id: string) => {
    try {
      if (useApi && user) {
        // Utiliser l'API
        await notificationService.markNotificationAsRead(id);
        
        // Recharger les notifications
        await loadUserNotifications(user.id);
      } else {
        // Utiliser les données locales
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

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
