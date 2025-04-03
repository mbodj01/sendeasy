
import { fetchApi } from './config';
import { Notification } from '@/types';

interface NotificationRequest {
  userId: string;
  message: string;
  title: string; // Added title field to match usage
}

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
    return fetchApi(`/api/notifications/${id}/read`, {
      method: 'PUT'
    });
  }
};
