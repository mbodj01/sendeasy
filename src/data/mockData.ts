
import { GP, Reservation } from '@/types';

// Mock data for GP listings
export const mockGPs: GP[] = [
  {
    id: '1',
    user: {
      id: '101',
      name: 'Jean Dupont',
      email: 'jean.dupont@example.com',
      phone: '0612345678',
      role: 'GP'
    },
    destination: 'Abidjan',
    departureDate: new Date(2023, 5, 15), // June 15, 2023
    arrivalDate: new Date(2023, 5, 16), // June 16, 2023
    pricePerKg: 25,
    totalKg: 20,
    availableKg: 10,
    description: 'Vol direct Paris-Abidjan. Disponible pour récupérer des colis à Paris le jour du départ.',
    gpName: 'Jean Dupont'
  },
  {
    id: '2',
    user: {
      id: '102',
      name: 'Marie Martin',
      email: 'marie.martin@example.com',
      phone: '0698765432',
      role: 'GP'
    },
    destination: 'Dakar',
    departureDate: new Date(2023, 5, 20), // June 20, 2023
    arrivalDate: new Date(2023, 5, 21), // June 21, 2023
    pricePerKg: 20,
    totalKg: 25,
    availableKg: 15,
    gpName: 'Marie Martin'
  },
  {
    id: '3',
    user: {
      id: '103',
      name: 'Ahmed Bamba',
      email: 'ahmed.bamba@example.com',
      phone: '0678901234',
      role: 'GP'
    },
    destination: 'Conakry',
    departureDate: new Date(2023, 5, 18), // June 18, 2023
    arrivalDate: new Date(2023, 5, 19), // June 19, 2023
    pricePerKg: 22,
    totalKg: 15,
    availableKg: 8,
    gpName: 'Ahmed Bamba'
  },
  {
    id: '4',
    user: {
      id: '104',
      name: 'Sophie Dubois',
      email: 'sophie.dubois@example.com',
      phone: '0612398745',
      role: 'GP'
    },
    destination: 'Lomé',
    departureDate: new Date(2023, 5, 25), // June 25, 2023
    arrivalDate: new Date(2023, 5, 26), // June 26, 2023
    pricePerKg: 18,
    totalKg: 20,
    availableKg: 12,
    gpName: 'Sophie Dubois'
  },
  {
    id: '5',
    user: {
      id: '105',
      name: 'Omar Sy',
      email: 'omar.sy@example.com',
      phone: '0698741236',
      role: 'GP'
    },
    destination: 'Abidjan',
    departureDate: new Date(2023, 6, 5), // July 5, 2023
    arrivalDate: new Date(2023, 6, 6), // July 6, 2023
    pricePerKg: 23,
    totalKg: 30,
    availableKg: 20,
    gpName: 'Omar Sy'
  }
];

// Mock data for reservations
export const mockReservations: Reservation[] = [
  {
    id: '1',
    eventId: '1',
    gpUser: {
      name: 'Jean Dupont',
      email: 'jean.dupont@example.com',
      phone: '0612345678'
    },
    expediteurId: '201',
    user: {
      name: 'Paul Lefèvre',
      email: 'paul.lefevre@example.com',
      phone: '0687654321'
    },
    kgReserved: 3,
    description: 'Vêtements et chaussures',
    status: 'ACCEPTE',
    createdAt: new Date(2023, 5, 10), // June 10, 2023
    destination: 'Abidjan',
    departureDate: new Date(2023, 5, 15), // June 15, 2023
    arrivalDate: new Date(2023, 5, 16), // June 16, 2023
    totalPrice: 75 // 3kg * 25€
  },
  {
    id: '2',
    eventId: '2',
    gpUser: {
      name: 'Marie Martin',
      email: 'marie.martin@example.com',
      phone: '0698765432'
    },
    expediteurId: '202',
    user: {
      name: 'Lucie Girard',
      email: 'lucie.girard@example.com',
      phone: '0654321789'
    },
    kgReserved: 5,
    description: 'Produits cosmétiques et médicaments',
    status: 'EN_ATTENTE',
    createdAt: new Date(2023, 5, 12), // June 12, 2023
    destination: 'Dakar',
    departureDate: new Date(2023, 5, 20), // June 20, 2023
    arrivalDate: new Date(2023, 5, 21), // June 21, 2023
    totalPrice: 100 // 5kg * 20€
  },
  {
    id: '3',
    eventId: '3',
    gpUser: {
      name: 'Ahmed Bamba',
      email: 'ahmed.bamba@example.com',
      phone: '0678901234'
    },
    expediteurId: '203',
    user: {
      name: 'Fatou Diallo',
      email: 'fatou.diallo@example.com',
      phone: '0612378945'
    },
    kgReserved: 2,
    description: 'Livres et documents',
    status: 'REFUSE',
    createdAt: new Date(2023, 5, 13), // June 13, 2023
    destination: 'Conakry',
    departureDate: new Date(2023, 5, 18), // June 18, 2023
    arrivalDate: new Date(2023, 5, 19), // June 19, 2023
    totalPrice: 44 // 2kg * 22€
  }
];
