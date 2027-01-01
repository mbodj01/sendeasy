import React, { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import PageLayout from '@/components/layout/PageLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { fetchApi } from '@/api/config';
import { formatFcfa, formatPrice, toFcfa, Currency } from '@/lib/money';
import { longDate } from '@/lib/share';

interface Overview {
  users: { id: string; name: string; email: string; phone?: string; role: string; active: boolean; createdAt: string }[];
  trips: { id: string; gpName: string; lieuDepart: string; destination: string; departureDate: string; totalKg: number; availableKg: number; tripStatus?: string | null; cancelled?: boolean }[];
  reservations: { id: string; destination: string; gpName: string; senderName: string; kg: number; amount: number; currency: Currency; status: string; manual: boolean; createdAt: string }[];
}

const ROLES: Record<string, string> = { GP: 'GP', EXPEDITEUR: 'Expéditeur', ADMIN: 'Admin' };
const STATUS: Record<string, string> = {
  EN_ATTENTE: 'En attente', ACCEPTE: 'Acceptée', REFUSE: 'Refusée', ANNULE: 'Annulée', TERMINE: 'Terminée',
};

const AdminPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState<Overview | null>(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState('');
  const isAdmin = user?.role === 'ADMIN';

  const load = useCallback(async () => {
    try {
      setData(await fetchApi('/api/admin/overview'));
      setFailed(false);
    } catch (error) {
      console.error('Admin overview:', error);
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/search" replace />;

  const setActive = async (id: string, name: string, active: boolean) => {
    if (!active && !window.confirm(`Désactiver le compte de ${name} ? Il ne pourra plus se connecter.`)) return;
    try {
      await fetchApi(`/api/admin/users/${id}/active`, { method: 'PUT', body: JSON.stringify({ active }) });
      await load();
    } catch (error) {
      toast({ title: 'Erreur', description: error instanceof Error ? error.message : 'Action impossible', variant: 'destructive' });
    }
  };

  const match = (...values: (string | undefined)[]) => values.join(' ').toLowerCase().includes(search.trim().toLowerCase());
  const confirmed = data?.reservations.filter(r => r.status === 'ACCEPTE' || r.status === 'TERMINE') ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const stats = data ? [
    ['GP', data.users.filter(u => u.role === 'GP').length],
    ['Expéditeurs', data.users.filter(u => u.role === 'EXPEDITEUR').length],
    ['Voyages à venir', data.trips.filter(t => !t.tripStatus && !t.cancelled && t.departureDate.slice(0, 10) >= today).length],
    ['Demandes en attente', data.reservations.filter(r => r.status === 'EN_ATTENTE').length],
    ['Kg confiés', confirmed.reduce((s, r) => s + r.kg, 0)],
    ['Volume', formatFcfa(confirmed.reduce((s, r) => s + toFcfa(r.amount, r.currency), 0))],
  ] : [];

  return (
    <PageLayout>
      <div className="container mx-auto px-4">
        <h1 className="text-2xl md:text-3xl font-bold mb-6">Administration</h1>
        {!data ? (
          failed ? (
            <Button onClick={load}>Réessayer</Button>
          ) : (
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
          )
        ) : (
          <>
            <dl className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-6">
              {stats.map(([label, value]) => (
                <div key={label} className="rounded-xl bg-white p-4 shadow-sm">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="text-xl font-bold break-words">{value}</dd>
                </div>
              ))}
            </dl>

            <Input aria-label="Rechercher" placeholder="Rechercher un nom, une destination..." value={search}
              onChange={e => setSearch(e.target.value)} className="mb-4" />

            <Tabs defaultValue="users">
              <TabsList className="mb-4 grid w-full grid-cols-3 sm:inline-grid sm:w-auto">
                <TabsTrigger value="users">Comptes</TabsTrigger>
                <TabsTrigger value="trips">Voyages</TabsTrigger>
                <TabsTrigger value="reservations">Colis</TabsTrigger>
              </TabsList>

              <TabsContent value="users" className="space-y-2">
                {data.users.filter(u => match(u.name, u.email, u.phone, ROLES[u.role])).map(u => (
                  <Row key={u.id}
                    title={`${u.name} · ${ROLES[u.role]}`}
                    lines={[u.email, u.phone || '', `Inscrit le ${longDate(u.createdAt.slice(0, 10))}`]}
                    action={u.role !== 'ADMIN' && (
                      <Button size="sm" variant={u.active ? 'outline' : 'destructive'} onClick={() => setActive(u.id, u.name, !u.active)}>
                        {u.active ? 'Désactiver' : 'Réactiver'}
                      </Button>
                    )} />
                ))}
              </TabsContent>

              <TabsContent value="trips" className="space-y-2">
                {data.trips.filter(t => match(t.gpName, t.destination, t.lieuDepart)).map(t => (
                  <Row key={t.id}
                    title={`${t.lieuDepart} → ${t.destination}${t.cancelled ? ' · Annulé' : ''}`}
                    lines={[`GP : ${t.gpName}`, `Départ le ${longDate(t.departureDate)}`, `${t.totalKg - t.availableKg} kg pris sur ${t.totalKg}`]} />
                ))}
              </TabsContent>

              <TabsContent value="reservations" className="space-y-2">
                {[...data.reservations].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                  .filter(r => match(r.senderName, r.gpName, r.destination, STATUS[r.status])).map(r => (
                  <Row key={r.id}
                    title={`${r.senderName} → ${r.destination}`}
                    lines={[`GP : ${r.gpName}`, `${r.kg} kg · ${formatPrice(r.amount, r.currency)}`, `${STATUS[r.status]}${r.manual ? ' · ajouté par le GP' : ''}`]} />
                ))}
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </PageLayout>
  );
};

const Row = ({ title, lines, action }: { title: string; lines: string[]; action?: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm">
    <div className="min-w-0 break-words text-sm">
      <p className="font-semibold">{title}</p>
      {lines.filter(Boolean).map(line => <p key={line} className="text-muted-foreground">{line}</p>)}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export default AdminPage;
