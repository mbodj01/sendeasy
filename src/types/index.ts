
export interface GP {
  [x: string]: string;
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
