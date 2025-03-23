
import { GP, Reservation } from '@/types';

// Mock data for GP listings
export const mockGPs: GP[] = [
  {
    id: '1',
    user: {
      id: '101',
      firstName: 'Jean',
      lastName: 'Dupont',
      email: 'jean.dupont@example.com',
      phone: '0612345678'
    },
    destination: 'Abidjan',
    departureDate: new Date(2023, 5, 15), // June 15, 2023
    arrivalDate: new Date(2023, 5, 16), // June 16, 2023
    pricePerKg: 25,
    availableKg: 10,
    description: 'Vol direct Paris-Abidjan. Disponible pour récupérer des colis à Paris le jour du départ.'
  },
  {
    id: '2',
    user: {
      id: '102',
      firstName: 'Marie',
      lastName: 'Martin',
      email: 'marie.martin@example.com',
      phone: '0698765432'
    },
    destination: 'Dakar',
    departureDate: new Date(2023, 5, 20), // June 20, 2023
    arrivalDate: new Date(2023, 5, 21), // June 21, 2023
    pricePerKg: 20,
    availableKg: 15
  },
  {
    id: '3',
    user: {
      id: '103',
      firstName: 'Ahmed',
      lastName: 'Bamba',
      email: 'ahmed.bamba@example.com',
      phone: '0678901234'
    },
    destination: 'Conakry',
    departureDate: new Date(2023, 5, 18), // June 18, 2023
    arrivalDate: new Date(2023, 5, 19), // June 19, 2023
    pricePerKg: 22,
    availableKg: 8
  },
  {
    id: '4',
    user: {
      id: '104',
      firstName: 'Sophie',
      lastName: 'Dubois',
      email: 'sophie.dubois@example.com',
      phone: '0612398745'
    },
    destination: 'Lomé',
    departureDate: new Date(2023, 5, 25), // June 25, 2023
    arrivalDate: new Date(2023, 5, 26), // June 26, 2023
    pricePerKg: 18,
    availableKg: 12
  },
  {
    id: '5',
    user: {
      id: '105',
      firstName: 'Omar',
      lastName: 'Sy',
      email: 'omar.sy@example.com',
      phone: '0698741236'
    },
    destination: 'Abidjan',
    departureDate: new Date(2023, 6, 5), // July 5, 2023
    arrivalDate: new Date(2023, 6, 6), // July 6, 2023
    pricePerKg: 23,
    availableKg: 20
  }
];

// Mock data for reservations
export const mockReservations: Reservation[] = [
  {
    id: '1',
    gpId: '1',
    gpUser: {
      firstName: 'Jean',
      lastName: 'Dupont',
      email: 'jean.dupont@example.com',
      phone: '0612345678'
    },
    userId: '201',
    user: {
      firstName: 'Paul',
      lastName: 'Lefèvre',
      email: 'paul.lefevre@example.com',
      phone: '0687654321'
    },
    kg: 3,
    description: 'Vêtements et chaussures',
    status: 'accepted',
    createdAt: new Date(2023, 5, 10), // June 10, 2023
    destination: 'Abidjan',
    departureDate: new Date(2023, 5, 15), // June 15, 2023
    arrivalDate: new Date(2023, 5, 16), // June 16, 2023
    totalPrice: 75 // 3kg * 25€
  },
  {
    id: '2',
    gpId: '2',
    gpUser: {
      firstName: 'Marie',
      lastName: 'Martin',
      email: 'marie.martin@example.com',
      phone: '0698765432'
    },
    userId: '202',
    user: {
      firstName: 'Lucie',
      lastName: 'Girard',
      email: 'lucie.girard@example.com',
      phone: '0654321789'
    },
    kg: 5,
    description: 'Produits cosmétiques et médicaments',
    status: 'pending',
    createdAt: new Date(2023, 5, 12), // June 12, 2023
    destination: 'Dakar',
    departureDate: new Date(2023, 5, 20), // June 20, 2023
    arrivalDate: new Date(2023, 5, 21), // June 21, 2023
    totalPrice: 100 // 5kg * 20€
  },
  {
    id: '3',
    gpId: '3',
    gpUser: {
      firstName: 'Ahmed',
      lastName: 'Bamba',
      email: 'ahmed.bamba@example.com',
      phone: '0678901234'
    },
    userId: '203',
    user: {
      firstName: 'Fatou',
      lastName: 'Diallo',
      email: 'fatou.diallo@example.com',
      phone: '0612378945'
    },
    kg: 2,
    description: 'Livres et documents',
    status: 'rejected',
    createdAt: new Date(2023, 5, 13), // June 13, 2023
    destination: 'Conakry',
    departureDate: new Date(2023, 5, 18), // June 18, 2023
    arrivalDate: new Date(2023, 5, 19), // June 19, 2023
    totalPrice: 44 // 2kg * 22€
  }
];
