
import { fetchApi } from './config';
import { GP } from '@/types';

// Interface pour les événements de voyage (GP)
export interface EventRequest {
  lieuDepart: string;
  destination: string;
  departureDate: string; // Format ISO
  arrivalDate: string; // Format ISO
  pricePerKg: number;
  currency: 'XOF' | 'EUR';
  totalKg: number;
  description?: string;
  depotLimite?: string;
  dateRetrait?: string;
  bagagesAutorises?: string;
  bagagesInterdits?: string;
}

// Service pour les événements de voyage
export const eventService = {
  // Créer un événement de voyage
  createEvent: async (data: EventRequest): Promise<GP> => {
    console.log('Creating event with data:', data);
    try {
      const response = await fetchApi('/api/events', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      
      console.log('Event creation response:', response);
      
      // Si la réponse est au format { success, message, data, errors }
      if (response && typeof response.success !== 'undefined') {
        if (response.success && response.data) {
          return response.data;
        } else {
          throw new Error(response.message || 'Erreur lors de la création de l\'événement');
        }
      }
      
      return response;
    } catch (error) {
      console.error('Error creating event:', error);
      throw error;
    }
  },
  
  // Récupérer tous les événements
  getEvents: async (destination?: string): Promise<GP[]> => {
    const endpoint = destination ? `/api/events?destination=${encodeURIComponent(destination)}` : '/api/events';
    try {
      const response = await fetchApi(endpoint);
      console.log('API response for getEvents:', response);
      
      // Si la réponse est au format { success, message, data, errors }
      if (response && typeof response.success !== 'undefined') {
        if (response.success && response.data) {
          return Array.isArray(response.data) ? response.data : [];
        } else {
          throw new Error(response.message || 'Erreur lors de la récupération des événements');
        }
      }
      
      return Array.isArray(response) ? response : [];
    } catch (error) {
      console.error('Error fetching events:', error);
      throw error;
    }
  },
  
  // Récupérer les événements d'un GP spécifique
  getGPEvents: async (gpId: string): Promise<GP[]> => {
    // L'API ne filtre pas par GP : on filtre ici
    const events = await eventService.getEvents();
    return events.filter(event => event.gpId === gpId);
  },
  
  // Récupérer un événement par son ID
  getEventById: async (id: string): Promise<GP> => {
    try {
      const response = await fetchApi(`/api/events/${id}`);
      
      // Si la réponse est au format { success, message, data, errors }
      if (response && typeof response.success !== 'undefined') {
        if (response.success && response.data) {
          return response.data;
        } else {
          throw new Error(response.message || 'Erreur lors de la récupération de l\'événement');
        }
      }
      
      return response;
    } catch (error) {
      console.error('Error fetching event by ID:', error);
      throw error;
    }
  },
  
  // Départ ou arrivée du voyage : met à jour tous les colis (GP)
  updateTripStatus: (id: string, tripStatus: 'EN_TRANSIT' | 'ARRIVE') =>
    fetchApi(`/api/events/${id}/status`, { method: 'PUT', body: JSON.stringify({ tripStatus }) }),

  // Modification et annulation : les clients sont prévenus par l'API
  updateEvent: (id: string, data: EventRequest) =>
    fetchApi(`/api/events/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  cancelEvent: (id: string) => fetchApi(`/api/events/${id}/cancel`, { method: 'PUT' }),

  // Supprimer un événement
  deleteEvent: async (id: string): Promise<void> => {
    try {
      const response = await fetchApi(`/api/events/${id}`, {
        method: 'DELETE'
      });
      
      // Si la réponse est au format { success, message, data, errors }
      if (response && typeof response.success !== 'undefined' && !response.success) {
        throw new Error(response.message || 'Erreur lors de la suppression de l\'événement');
      }
    } catch (error) {
      console.error('Error deleting event:', error);
      throw error;
    }
  }
};
