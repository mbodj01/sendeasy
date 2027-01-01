import React, { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { fetchApi } from '@/api/config';

interface Alert { id: string; destination: string }

const DestinationAlerts = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [destination, setDestination] = useState('');
  const { toast } = useToast();

  const load = () => fetchApi('/api/alerts')
    .then(list => setAlerts(Array.isArray(list) ? list : []))
    .catch(error => console.error('Alertes:', error));

  useEffect(() => { load(); }, []);

  const run = async (action: () => Promise<unknown>) => {
    try {
      await action();
      await load();
    } catch (error) {
      toast({ title: 'Erreur', description: error instanceof Error ? error.message : 'Action impossible', variant: 'destructive' });
    }
  };

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) return;
    run(async () => {
      await fetchApi('/api/alerts', { method: 'POST', body: JSON.stringify({ destination }) });
      toast({ title: 'Alerte créée', description: `Vous serez prévenu des voyages vers ${destination}` });
      setDestination('');
    });
  };

  return (
    <div className="mt-4 rounded-xl bg-white p-4 shadow-sm">
      <p className="flex items-center text-sm font-medium mb-2">
        <Bell className="mr-2 h-4 w-4 text-primary" />Prévenez-moi quand un GP part pour :
      </p>
      <form onSubmit={add} className="flex gap-2">
        <Input aria-label="Destination à surveiller" placeholder="ex: Paris" maxLength={100}
          value={destination} onChange={e => setDestination(e.target.value)} />
        <Button type="submit">Créer</Button>
      </form>
      {alerts.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {alerts.map(alert => (
            <li key={alert.id} className="flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-sm">
              {alert.destination}
              <button type="button" aria-label={`Supprimer l'alerte ${alert.destination}`}
                onClick={() => run(() => fetchApi(`/api/alerts/${alert.id}`, { method: 'DELETE' }))}>
                <X className="h-3 w-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default DestinationAlerts;
