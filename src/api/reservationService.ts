
import { fetchApi } from './config';
import { Reservation } from '@/types';

// Interface pour les requêtes de réservation
export interface ReservationRequest {
  eventId: string;
  kgReserved: number;
  description: string;
  nomReceveur: string;
  numeroReceveur: string;
  adresseReceveur: string;
  adresseRecuperation: string;
}

// Interface pour mettre à jour le statut d'une réservation
export interface ReservationStatusUpdate {
  status: 'ACCEPTE' | 'REFUSE' | 'ANNULE' | 'TERMINE';
}

// L'API renvoie eventDestination, gpName... : on les adapte aux écrans
// et on complète les dates et le prix avec le voyage
const withTripDetails = async (items: any[]): Promise<Reservation[]> => {
  const trips = new Map<string, any>();
  await Promise.all([...new Set(items.map(r => r.eventId))].map(async (eventId) => {
    try {
      trips.set(eventId, await fetchApi(`/api/events/${eventId}`));
    } catch (error) {
      console.error('Voyage introuvable:', eventId, error);
    }
  }));
  return items.map((r) => {
    const trip = trips.get(r.eventId);
    return {
      ...r,
      destination: r.eventDestination,
      departureDate: trip?.departureDate,
      arrivalDate: trip?.arrivalDate,
      lieuDepart: trip?.lieuDepart,
      currency: trip?.currency,
      totalPrice: (trip?.pricePerKg ?? 0) * r.kgReserved,
      user: { name: r.expediteurName, email: '', phone: '' },
      gpUser: { name: r.gpName, email: '', phone: '' },
    };
  });
};

const fetchList = async (endpoint: string): Promise<Reservation[]> => {
  const response = await fetchApi(endpoint);
  return withTripDetails(Array.isArray(response) ? response : []);
};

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
  
  // Réservations de l'expéditeur connecté
  getUserReservations: (_expediteurId: string) => fetchList('/api/reservations'),
  getGPReservations: (gpId: string) => fetchList(`/api/reservations/gp/${gpId}`),
  getGPPendingReservations: (gpId: string) => fetchList(`/api/reservations/gp/${gpId}/pending`),
  getGPAcceptedReservations: (gpId: string) => fetchList(`/api/reservations/gp/${gpId}/accepted`),
  getGPRejectedReservations: (gpId: string) => fetchList(`/api/reservations/gp/${gpId}/rejected`),
  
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
  
  // Suivi d'un colis : récupéré ou remis au destinataire (GP)
  updateParcelStatus: (id: string, parcelStatus: 'RECUPERE' | 'LIVRE') =>
    fetchApi(`/api/reservations/${id}/parcel`, { method: 'PUT', body: JSON.stringify({ parcelStatus }) }),

  // Colis d'un client sans compte, saisi par le GP
  addManualParcel: (data: Record<string, unknown>) =>
    fetchApi('/api/reservations/manual', { method: 'POST', body: JSON.stringify(data) }),

  updatePayment: (id: string, paid: boolean) =>
    fetchApi(`/api/reservations/${id}/payment`, { method: 'PUT', body: JSON.stringify({ paid }) }),

  savePhoto: (id: string, image: string) =>
    fetchApi(`/api/reservations/${id}/photo`, { method: 'PUT', body: JSON.stringify({ image }) }),
  getPhoto: (id: string): Promise<{ image: string }> => fetchApi(`/api/reservations/${id}/photo`),

  // Annuler une réservation (l'API ne supprime pas, elle change le statut)
  cancelReservation: async (id: string): Promise<void> => {
    await fetchApi(`/api/reservations/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'ANNULE' })
    });
  }
};
