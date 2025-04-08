
import { fetchApi } from './config';
import { Reservation } from '@/types';

// Interface pour les requêtes de réservation
export interface ReservationRequest {
  eventId: string;
  expediteurId: string;
  kgReserved: number;
  description: string;
}

// Interface pour mettre à jour le statut d'une réservation
export interface ReservationStatusUpdate {
  status: 'ACCEPTE' | 'REFUSE' | 'EN_ATTENTE';  // Modifié de 'statut' à 'status' pour correspondre à l'API
}

// Service pour les réservations
export const reservationService = {
  // Créer une réservation
  createReservation: async (data: ReservationRequest): Promise<Reservation> => {
    try {
      const response = await fetchApi('/api/reservations', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      
      // Vérifier le format de réponse
      if (response && typeof response.success !== 'undefined') {
        if (response.success && response.data) {
          return response.data;
        } else {
          throw new Error(response.message || 'Erreur lors de la création de la réservation');
        }
      }
      
      return response;
    } catch (error) {
      console.error('Error creating reservation:', error);
      throw error;
    }
  },
  
  // Récupérer les réservations d'un expéditeur
  getUserReservations: async (expediteurId: string): Promise<Reservation[]> => {
    try {
      const response = await fetchApi(`/api/reservations?expediteurId=${expediteurId}`);
      
      // Vérifier le format de réponse
      if (response && typeof response.success !== 'undefined') {
        if (response.success && response.data) {
          return Array.isArray(response.data) ? response.data : [];
        } else {
          throw new Error(response.message || 'Erreur lors de la récupération des réservations');
        }
      }
      
      return Array.isArray(response) ? response : [];
    } catch (error) {
      console.error('Error fetching user reservations:', error);
      throw error;
    }
  },
  
  // Récupérer les réservations pour un GP
  getGPReservations: async (gpId: string): Promise<Reservation[]> => {
    try {
      const response = await fetchApi(`/api/reservations?gpId=${gpId}`);
      
      // Vérifier le format de réponse
      if (response && typeof response.success !== 'undefined') {
        if (response.success && response.data) {
          return Array.isArray(response.data) ? response.data : [];
        } else {
          throw new Error(response.message || 'Erreur lors de la récupération des réservations');
        }
      }
      
      return Array.isArray(response) ? response : [];
    } catch (error) {
      console.error('Error fetching GP reservations:', error);
      throw error;
    }
  },
  
  // Récupérer les réservations en attente pour un GP
  getGPPendingReservations: async (gpId: string): Promise<Reservation[]> => {
    try {
      // Correction de l'URL: ajout d'un slash manquant
      const response = await fetchApi(`/api/reservations/gp/${gpId}/pending`);
      
      // Vérifier le format de réponse
      if (response && typeof response.success !== 'undefined') {
        if (response.success && response.data) {
          return Array.isArray(response.data) ? response.data : [];
        } else {
          throw new Error(response.message || 'Erreur lors de la récupération des réservations en attente');
        }
      }
      
      return Array.isArray(response) ? response : [];
    } catch (error) {
      console.error('Error fetching GP pending reservations:', error);
      throw error;
    }
  },
  
  // Récupérer les réservations acceptées pour un GP
  getGPAcceptedReservations: async (gpId: string): Promise<Reservation[]> => {
    try {
      // Correction de l'URL: ajout d'un slash manquant
      const response = await fetchApi(`/api/reservations/gp/${gpId}/accepted`);
      
      // Vérifier le format de réponse
      if (response && typeof response.success !== 'undefined') {
        if (response.success && response.data) {
          return Array.isArray(response.data) ? response.data : [];
        } else {
          throw new Error(response.message || 'Erreur lors de la récupération des réservations acceptées');
        }
      }
      
      return Array.isArray(response) ? response : [];
    } catch (error) {
      console.error('Error fetching GP accepted reservations:', error);
      throw error;
    }
  },
  
  // Récupérer les réservations refusées pour un GP
  getGPRejectedReservations: async (gpId: string): Promise<Reservation[]> => {
    try {
      // Correction de l'URL: ajout d'un slash manquant
      const response = await fetchApi(`/api/reservations/gp/${gpId}/rejected`);
      
      // Vérifier le format de réponse
      if (response && typeof response.success !== 'undefined') {
        if (response.success && response.data) {
          return Array.isArray(response.data) ? response.data : [];
        } else {
          throw new Error(response.message || 'Erreur lors de la récupération des réservations refusées');
        }
      }
      
      return Array.isArray(response) ? response : [];
    } catch (error) {
      console.error('Error fetching GP rejected reservations:', error);
      throw error;
    }
  },
  
  // Récupérer les réservations pour un événement
  getEventReservations: async (eventId: string): Promise<Reservation[]> => {
    try {
      const response = await fetchApi(`/api/reservations?eventId=${eventId}`);
      
      // Vérifier le format de réponse
      if (response && typeof response.success !== 'undefined') {
        if (response.success && response.data) {
          return Array.isArray(response.data) ? response.data : [];
        } else {
          throw new Error(response.message || 'Erreur lors de la récupération des réservations');
        }
      }
      
      return Array.isArray(response) ? response : [];
    } catch (error) {
      console.error('Error fetching event reservations:', error);
      throw error;
    }
  },
  
  // Accepter ou refuser une réservation
  updateReservationStatus: async (id: string, data: ReservationStatusUpdate): Promise<Reservation> => {
    try {
      console.log('Sending reservation status update:', data);
      const response = await fetchApi(`/api/reservations/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
      
      // Vérifier le format de réponse
      if (response && typeof response.success !== 'undefined') {
        if (response.success && response.data) {
          return response.data;
        } else {
          throw new Error(response.message || 'Erreur lors de la mise à jour du statut de la réservation');
        }
      }
      
      return response;
    } catch (error) {
      console.error('Error updating reservation status:', error);
      throw error;
    }
  },
  
  // Supprimer une réservation
  deleteReservation: async (id: string): Promise<void> => {
    try {
      const response = await fetchApi(`/api/reservations/${id}`, {
        method: 'DELETE'
      });
      
      // Vérifier le format de réponse
      if (response && typeof response.success !== 'undefined' && !response.success) {
        throw new Error(response.message || 'Erreur lors de la suppression de la réservation');
      }
    } catch (error) {
      console.error('Error deleting reservation:', error);
      throw error;
    }
  }
};
