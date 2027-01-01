import React from 'react';
import { longDate } from '@/lib/share';
import { GP } from '@/types';

// Conditions fixées par le GP ; rien n'est affiché s'il n'en a pas renseigné
const TripConditions = ({ trip }: { trip: GP }) => {
  const lines = [
    ['Dépôt jusqu\'au', trip.depotLimite && longDate(trip.depotLimite)],
    ['Retrait à partir du', trip.dateRetrait && longDate(trip.dateRetrait)],
    ['Autorisés', trip.bagagesAutorises],
    ['Interdits', trip.bagagesInterdits],
  ].filter(([, value]) => value);

  if (!lines.length) return null;
  return (
    <ul className="space-y-1 text-sm break-words">
      {lines.map(([label, value]) => (
        <li key={label}>
          <span className="font-medium">{label} : </span>
          <span className="text-muted-foreground">{value}</span>
        </li>
      ))}
    </ul>
  );
};

export default TripConditions;
