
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
  status: 'ACCEPTE' | 'REFUSE';
}

// Service pour les réservations
export const reservationService = {
  // Créer une réservation
  createReservation: async (data: ReservationRequest): Promise<Reservation> => {
    return fetchApi('/api/reservations', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  
  // Récupérer les réservations d'un expéditeur
  getUserReservations: async (expediteurId: string): Promise<Reservation[]> => {
    return fetchApi(`/api/reservations?expediteurId=${expediteurId}`);
  },
  
  // Récupérer les réservations pour un GP
  getGPReservations: async (gpId: string): Promise<Reservation[]> => {
    return fetchApi(`/api/reservations?gpId=${gpId}`);
  },
  
  // Récupérer les réservations pour un événement
  getEventReservations: async (eventId: string): Promise<Reservation[]> => {
    return fetchApi(`/api/reservations?eventId=${eventId}`);
  },
  
  // Accepter ou refuser une réservation
  updateReservationStatus: async (id: string, data: ReservationStatusUpdate): Promise<Reservation> => {
    return fetchApi(`/api/reservations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  
  // Supprimer une réservation
  deleteReservation: async (id: string): Promise<void> => {
    return fetchApi(`/api/reservations/${id}`, {
      method: 'DELETE'
    });
  }
};
