import React from 'react';
import { formatFcfa, toFcfa } from '@/lib/money';
import { longDate } from '@/lib/share';
import { GP, Reservation } from '@/types';

interface Props {
  trips: GP[];
  // Colis acceptés ou remis, tous voyages confondus
  parcels: Reservation[];
}

const sum = (list: Reservation[]) => list.reduce((total, p) => total + toFcfa(p.totalPrice, p.currency), 0);

const TripHistory: React.FC<Props> = ({ trips, parcels }) => {
  if (!trips.length) return null;
  const rows = [...trips]
    .sort((a, b) => String(b.departureDate).localeCompare(String(a.departureDate)))
    .map(trip => ({ trip, list: parcels.filter(p => p.eventId === trip.id) }));
  const all = rows.flatMap(row => row.list);

  return (
    <section className="mb-10">
      <h2 className="text-xl font-semibold mb-1">Historique</h2>
      <p className="text-sm text-muted-foreground mb-3">
        Gains : {formatFcfa(sum(all))}, dont {formatFcfa(sum(all.filter(p => p.paid)))} encaissés
      </p>
      <ul className="divide-y rounded-xl bg-white px-4 shadow-sm">
        {rows.map(({ trip, list }) => (
          <li key={trip.id} className="flex justify-between gap-3 py-3 text-sm">
            <div className="min-w-0 break-words">
              <p className="font-medium">{trip.lieuDepart || 'Dakar'} → {trip.destination}</p>
              <p className="text-muted-foreground">{longDate(trip.departureDate)}</p>
            </div>
            <div className="shrink-0 text-right">
              {trip.cancelled ? <p className="text-destructive">Annulé</p> : (
                <>
                  <p className="font-medium">{formatFcfa(sum(list))}</p>
                  <p className="text-muted-foreground">{list.reduce((t, p) => t + p.kgReserved, 0)} kg · {list.length} colis</p>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default TripHistory;
