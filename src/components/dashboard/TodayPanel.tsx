import React from 'react';
import { differenceInCalendarDays } from 'date-fns';
import { ChevronRight } from 'lucide-react';
import { longDate } from '@/lib/share';
import { GP, Reservation } from '@/types';

interface Props {
  trips: GP[];
  pending: Reservation[];
  accepted: Reservation[];
  onShowTab: (tab: 'pending' | 'accepted') => void;
  onShowTrip: (id: string) => void;
}

const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;

const TodayPanel: React.FC<Props> = ({ trips, pending, accepted, onShowTab, onShowTrip }) => {
  const tasks: { label: string; action: () => void }[] = [];
  const count = (test: (r: Reservation) => boolean) => accepted.filter(test).length;

  if (pending.length) {
    tasks.push({ label: plural(pending.length, 'demande à valider', 'demandes à valider'), action: () => onShowTab('pending') });
  }
  const toCollect = count(r => r.status === 'ACCEPTE' && (r.parcelStatus || 'EN_ATTENTE_RECUPERATION') === 'EN_ATTENTE_RECUPERATION');
  if (toCollect) {
    tasks.push({ label: `${toCollect} colis à récupérer`, action: () => onShowTab('accepted') });
  }
  trips.forEach(trip => {
    const toDeparture = differenceInCalendarDays(new Date(trip.departureDate), new Date());
    if (!trip.tripStatus && toDeparture <= 2) {
      const when = toDeparture === 0 ? "aujourd'hui" : toDeparture === 1 ? 'demain' : `le ${longDate(trip.departureDate)}`;
      tasks.push({ label: `Départ vers ${trip.destination} ${when}`, action: () => onShowTrip(trip.id) });
    }
    if (trip.tripStatus === 'EN_TRANSIT' && differenceInCalendarDays(new Date(trip.arrivalDate), new Date()) <= 0) {
      tasks.push({ label: `Confirmer l'arrivée à ${trip.destination}`, action: () => onShowTrip(trip.id) });
    }
  });
  const toDeliver = count(r => r.status === 'ACCEPTE' && r.parcelStatus === 'ARRIVE');
  if (toDeliver) {
    tasks.push({ label: `${toDeliver} colis à remettre`, action: () => onShowTab('accepted') });
  }
  const unpaid = count(r => r.status === 'TERMINE' && !r.paid);
  if (unpaid) {
    tasks.push({ label: plural(unpaid, 'colis remis non payé', 'colis remis non payés'), action: () => onShowTab('accepted') });
  }

  return (
    <div className="mb-8 rounded-xl border border-primary/30 bg-primary/5 p-4">
      <h2 className="text-lg font-semibold mb-2">À faire aujourd'hui</h2>
      {tasks.length ? (
        <ul className="divide-y divide-primary/10">
          {tasks.map(task => (
            <li key={task.label}>
              <button type="button" onClick={task.action} className="flex w-full items-center justify-between gap-2 py-2 text-left text-sm">
                {task.label}
                <ChevronRight className="h-4 w-4 shrink-0 text-primary" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">Rien à faire pour le moment.</p>
      )}
    </div>
  );
};

export default TodayPanel;
