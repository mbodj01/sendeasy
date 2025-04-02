
import { fetchApi } from './config';
import { Notification } from '@/context/AuthContext';

// Interface pour créer une notification
export interface NotificationRequest {
  userId: string;
  title: string;
  message: string;
}

// Service pour les notifications
export const notificationService = {
  // Envoyer une notification
  sendNotification: async (data: NotificationRequest): Promise<Notification> => {
    return fetchApi('/api/notifications', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  
  // Récupérer les notifications d'un utilisateur
  getUserNotifications: async (userId: string): Promise<Notification[]> => {
    return fetchApi(`/api/notifications?userId=${userId}`);
  },
  
  // Marquer une notification comme lue
  markNotificationAsRead: async (id: string): Promise<Notification> => {
    return fetchApi(`/api/notifications/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ read: true })
    });
  }
};
