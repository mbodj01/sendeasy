
export interface GP {
  id: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: 'EXPEDITEUR' | 'GP';
  };
  destination: string;
  departureDate: Date;
  arrivalDate: Date;
  pricePerKg: number;
  availableKg: number;
  totalKg: number;
  description?: string;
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
  status: 'EN_ATTENTE' | 'ACCEPTE' | 'REFUSE';
  createdAt: Date;
  destination: string;
  departureDate: Date;
  arrivalDate: Date;
  totalPrice: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;  // Making sure this is required
  role: 'EXPEDITEUR' | 'GP';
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
