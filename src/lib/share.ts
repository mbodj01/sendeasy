import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatPrice } from '@/lib/money';
import { GP, Reservation } from '@/types';

export const longDate = (value: Date | string) =>
  format(typeof value === 'string' ? parseISO(value) : value, 'PPP', { locale: fr });

// wa.me exige l'indicatif du pays : sans lui, seuls les mobiles sénégalais sont reconnus
export const whatsappNumber = (phone: string): string | null => {
  const value = phone.replace(/[^\d+]/g, '');
  if (value.startsWith('+')) return value.slice(1);
  if (value.startsWith('00')) return value.slice(2);
  if (/^7\d{8}$/.test(value)) return `221${value}`;
  if (/^2217\d{8}$/.test(value)) return value;
  return null;
};

// Sans numéro : WhatsApp laisse choisir le contact, le groupe ou le statut
export const whatsappShareUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;

export const tripMessage = (trip: GP) => [
  `✈️ Voyage ${trip.lieuDepart || 'Dakar'} → ${trip.destination}`,
  `Départ : ${longDate(trip.departureDate)}`,
  `Arrivée : ${longDate(trip.arrivalDate)}`,
  `Prix : ${formatPrice(trip.pricePerKg, trip.currency)}/kg`,
  `Disponible : ${trip.availableKg} kg`,
  trip.depotLimite ? `Dépôt des colis jusqu'au ${longDate(trip.depotLimite)}` : '',
  '',
  `Réservez sur Sama GP : ${window.location.origin}/reservation/${trip.id}`,
].filter((line, i, all) => line || all[i - 1]).join('\n');

export const pickupMessage = (trip: GP, parcels: Reservation[]) => [
  `Tournée de récupération - ${trip.destination} (départ le ${longDate(trip.departureDate)})`,
  ...parcels.map((p, i) => [
    '',
    `${i + 1}. ${p.user?.name} - ${p.expediteurPhone || 'sans numéro'}`,
    p.adresseRecuperation || 'Adresse à demander',
    `${p.kgReserved} kg : ${p.description || ''}`,
  ].join('\n')),
].join('\n');
