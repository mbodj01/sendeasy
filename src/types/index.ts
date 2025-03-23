
export interface GP {
  id: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  destination: string;
  departureDate: Date;
  arrivalDate: Date;
  pricePerKg: number;
  availableKg: number;
  description?: string;
}

export interface Reservation {
  id: string;
  gpId: string;
  gpUser: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  userId: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  kg: number;
  description: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Date;
  destination: string;
  departureDate: Date;
  arrivalDate: Date;
  totalPrice: number;
}
