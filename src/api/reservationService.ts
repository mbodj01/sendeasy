
import { fetchApi } from './config';
import { Reservation } from '@/types';

// Interface pour les requêtes de réservation
export interface ReservationRequest {
  gpId: string;
  userId: string;
  kg: number;
  description: string;
}

// Interface pour mettre à jour le statut d'une réservation
export interface ReservationStatusUpdate {
  status: 'accepted' | 'rejected';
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
  
  // Récupérer les réservations d'un utilisateur
  getUserReservations: async (userId: string): Promise<Reservation[]> => {
    return fetchApi(`/api/reservations?expediteurId=${userId}`);
  },
  
  // Récupérer les réservations pour un GP
  getGPReservations: async (gpId: string): Promise<Reservation[]> => {
    return fetchApi(`/api/reservations?gpId=${gpId}`);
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
