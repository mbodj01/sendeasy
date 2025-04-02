
import { fetchApi } from './config';
import { GP } from '@/types';

// Interface pour les événements de voyage (GP)
export interface EventRequest {
  destination: string;
  departureDate: string; // Format ISO
  arrivalDate: string; // Format ISO
  pricePerKg: number;
  totalKg: number;
  availableKg: number;
  gpId: string;
}

// Service pour les événements de voyage
export const eventService = {
  // Créer un événement de voyage
  createEvent: async (data: EventRequest): Promise<GP> => {
    return fetchApi('/api/events', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  
  // Récupérer tous les événements
  getEvents: async (destination?: string): Promise<GP[]> => {
    const endpoint = destination ? `/api/events?destination=${encodeURIComponent(destination)}` : '/api/events';
    return fetchApi(endpoint);
  },
  
  // Récupérer un événement par son ID
  getEventById: async (id: string): Promise<GP> => {
    return fetchApi(`/api/events/${id}`);
  },
  
  // Supprimer un événement
  deleteEvent: async (id: string): Promise<void> => {
    return fetchApi(`/api/events/${id}`, {
      method: 'DELETE'
    });
  }
};
