import React from 'react';
import { Copy, Phone, Plus, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { formatFcfa, formatPrice, toFcfa } from '@/lib/money';
import { longDate, pickupMessage, whatsappShareUrl } from '@/lib/share';
import { GP, Reservation } from '@/types';

const STATUS = {
  EN_ATTENTE_RECUPERATION: 'À récupérer',
  RECUPERE: 'Récupéré',
  EN_TRANSIT: 'En transit',
  ARRIVE: 'Arrivé',
  LIVRE: 'Remis',
};

interface Props {
  trip: GP | null;
  parcels: Reservation[];
  pendingCount: number;
  onClose: () => void;
  onPaid: (id: string, paid: boolean) => void;
  onAddParcel: (trip: GP) => void;
}

const TripDetailsDialog: React.FC<Props> = ({ trip, parcels, pendingCount, onClose, onPaid, onAddParcel }) => {
  const { toast } = useToast();
  if (!trip) return null;

  const kg = parcels.reduce((sum, p) => sum + p.kgReserved, 0);
  const amount = (list: Reservation[]) => list.reduce((sum, p) => sum + toFcfa(p.totalPrice, p.currency), 0);
  const total = amount(parcels);
  const received = amount(parcels.filter(p => p.paid));
  const toCollect = parcels.filter(p => p.status === 'ACCEPTE'
    && (p.parcelStatus || 'EN_ATTENTE_RECUPERATION') === 'EN_ATTENTE_RECUPERATION');

  const copyTour = async () => {
    try {
      await navigator.clipboard.writeText(pickupMessage(trip, toCollect));
      toast({ title: 'Tournée copiée' });
    } catch {
      toast({ title: 'Copie impossible', description: 'Utilisez le bouton WhatsApp', variant: 'destructive' });
    }
  };

  return (
    <Dialog open onOpenChange={open => !open && onClose()}>
      <DialogContent className="sm:max-w-[525px] w-[calc(100%-1.5rem)] max-h-[90dvh] overflow-y-auto rounded-lg p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>{trip.lieuDepart || 'Dakar'} → {trip.destination}</DialogTitle>
          <DialogDescription>Départ le {longDate(trip.departureDate)}</DialogDescription>
        </DialogHeader>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>{kg} kg acceptés sur {trip.totalKg}</span>
            <span className="text-muted-foreground">{trip.availableKg} kg libres</span>
          </div>
          <div className="h-2 rounded-full bg-secondary overflow-hidden">
            <div className="h-full bg-primary" style={{ width: `${Math.min(100, (kg / (trip.totalKg || 1)) * 100)}%` }} />
          </div>
          {pendingCount > 0 && (
            <p className="mt-1 text-xs text-muted-foreground">{pendingCount} demande(s) en attente de votre réponse</p>
          )}
        </div>

        <dl className="grid grid-cols-3 gap-2 text-center">
          {([['Total', total], ['Encaissé', received], ['Reste', total - received]] as const).map(([label, value]) => (
            <div key={label} className="rounded-lg bg-secondary/60 p-2">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="text-sm font-semibold">{formatFcfa(value)}</dd>
            </div>
          ))}
        </dl>

        <ul className="divide-y">
          {parcels.map(p => (
            <li key={p.id} className="flex items-center justify-between gap-2 py-3 text-sm">
              <div className="min-w-0 break-words">
                <p className="font-medium">{p.user?.name}</p>
                <p className="text-muted-foreground">
                  {p.kgReserved} kg · {formatPrice(p.totalPrice, p.currency)} · {p.status === 'TERMINE' ? STATUS.LIVRE : STATUS[p.parcelStatus || 'EN_ATTENTE_RECUPERATION']}
                </p>
                {p.expediteurPhone && (
                  <a className="inline-flex items-center text-primary" href={`tel:${p.expediteurPhone.replace(/\s/g, '')}`}>
                    <Phone className="mr-1 h-3 w-3" />{p.expediteurPhone}
                  </a>
                )}
              </div>
              <Button size="sm" variant={p.paid ? 'default' : 'outline'} aria-pressed={!!p.paid} className="shrink-0" onClick={() => onPaid(p.id, !p.paid)}>
                {p.paid ? 'Payé' : 'Non payé'}
              </Button>
            </li>
          ))}
          {!parcels.length && <li className="py-3 text-sm text-muted-foreground">Aucun colis accepté pour ce voyage.</li>}
        </ul>

        <div className="space-y-2">
          {!trip.tripStatus && (
            <Button className="w-full" onClick={() => onAddParcel(trip)}>
              <Plus className="mr-2 h-4 w-4" />Ajouter un colis
            </Button>
          )}
          {toCollect.length > 0 && (
            <div className="flex gap-2">
              <Button asChild variant="outline" className="flex-1">
                <a href={whatsappShareUrl(pickupMessage(trip, toCollect))} target="_blank" rel="noopener noreferrer">
                  <Send className="mr-2 h-4 w-4" />Tournée au livreur
                </a>
              </Button>
              <Button variant="outline" size="icon" aria-label="Copier la tournée" onClick={copyTour}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TripDetailsDialog;
