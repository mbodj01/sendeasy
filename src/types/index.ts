
export type ParcelStatus = 'EN_ATTENTE_RECUPERATION' | 'RECUPERE' | 'EN_TRANSIT' | 'ARRIVE' | 'LIVRE';
export type TripStatus = 'EN_TRANSIT' | 'ARRIVE';

export interface GP {
  tripStatus?: TripStatus | null;
  id: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: 'EXPEDITEUR' | 'GP';
  };
  gpId?: string;
  lieuDepart?: string;
  destination: string;
  departureDate: Date;
  arrivalDate: Date;
  pricePerKg: number;
  currency?: 'XOF' | 'EUR';
  availableKg: number;
  totalKg: number;
  description?: string;
  cancelled?: boolean;
  depotLimite?: string | null;
  dateRetrait?: string | null;
  bagagesAutorises?: string;
  bagagesInterdits?: string;
  gpName?: string; // Add gpName field to support the name of the GP who created the event
}

export interface Reservation {
  id: string;
  eventId: string;
  gpUser: {
    name: string;
    email: string;
    phone: string;
  };
  expediteurId: string;
  user: {
    name: string;
    email: string;
    phone: string;
  };
  kgReserved: number;
  description: string;
  status: 'EN_ATTENTE' | 'ACCEPTE' | 'REFUSE' | 'ANNULE' | 'TERMINE';
  parcelStatus?: ParcelStatus | null;
  nomReceveur?: string;
  numeroReceveur?: string;
  adresseReceveur?: string;
  adresseRecuperation?: string;
  // Fourni par l'API au GP seulement, une fois la demande acceptée
  expediteurPhone?: string;
  // Colis ajouté par le GP pour un client sans compte
  manual?: boolean;
  paid?: boolean;
  hasPhoto?: boolean;
  trackingToken?: string | null;
  createdAt: Date;
  destination: string;
  departureDate: Date;
  arrivalDate: Date;
  totalPrice: number;
  currency?: 'XOF' | 'EUR';
  lieuDepart?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;  // Making sure this is required
  role: 'EXPEDITEUR' | 'GP' | 'ADMIN';
  createdAt?: Date;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  createdAt: Date;
  read?: boolean;
  title?: string;
}
