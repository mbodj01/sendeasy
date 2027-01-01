import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import PageLayout from '@/components/layout/PageLayout';
import ParcelTracking from '@/components/reservations/ParcelTracking';
import { API_BASE_URL } from '@/api/config';
import { longDate } from '@/lib/share';
import { ParcelStatus } from '@/types';

interface Parcel {
  lieuDepart: string; destination: string; departureDate: string; arrivalDate: string; dateRetrait?: string | null;
  gpName: string; kg: number; receiverName?: string; status: string; parcelStatus?: ParcelStatus | null;
}

// Page publique : le destinataire suit son colis sans compte
const TrackingPage = () => {
  const { token } = useParams<{ token: string }>();
  const [parcel, setParcel] = useState<Parcel | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // Sans jeton de connexion : le lien doit marcher même avec une session expirée
    const load = () => fetch(`${API_BASE_URL}/api/tracking/${token}`)
      .then(async response => {
        if (!response.ok) throw new Error(response.status === 404 ? 'Lien de suivi introuvable' : 'Suivi indisponible, réessayez');
        setParcel(await response.json());
        setError('');
      })
      .catch(e => setError(e.message));
    load();
    const timer = window.setInterval(load, 60000);
    return () => window.clearInterval(timer);
  }, [token]);

  return (
    <PageLayout>
      <div className="container max-w-md mx-auto px-4">
        <h1 className="text-2xl font-bold mb-4">Suivi du colis</h1>
        {parcel ? (
          <div className="rounded-xl bg-white p-4 shadow-sm space-y-1 text-sm break-words">
            <p className="text-lg font-semibold">{parcel.lieuDepart} → {parcel.destination}</p>
            <p>Départ : {longDate(parcel.departureDate)}</p>
            <p>Arrivée : {longDate(parcel.arrivalDate)}</p>
            {parcel.dateRetrait && <p>Retrait à partir du {longDate(parcel.dateRetrait)}</p>}
            <p>{parcel.kg} kg · GP : {parcel.gpName}</p>
            {parcel.receiverName && <p>Destinataire : {parcel.receiverName}</p>}
            {parcel.status === 'ANNULE'
              ? <p className="pt-2 font-medium text-destructive">Cet envoi a été annulé.</p>
              : <ParcelTracking status={parcel.status === 'TERMINE' ? 'LIVRE' : parcel.parcelStatus || 'EN_ATTENTE_RECUPERATION'} />}
          </div>
        ) : error ? (
          <p className="text-muted-foreground">{error}</p>
        ) : (
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
        )}
      </div>
    </PageLayout>
  );
};

export default TrackingPage;
