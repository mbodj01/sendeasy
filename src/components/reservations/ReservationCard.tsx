
import React from 'react';
import { format, isValid, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  Calendar, 
  Clock, 
  Map, 
  Package, 
  CheckCircle, 
  XCircle, 
  Clock3, 
  User
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Reservation } from '@/types';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { reservationService } from '@/api/reservationService';
import ParcelTracking from './ParcelTracking';
import SenderContact from './SenderContact';
import ParcelExtras from './ParcelExtras';
import { formatPrice } from '@/lib/money';

interface ReservationCardProps {
  reservation: Reservation;
  onAccept?: (id: string) => void;
  onReject?: (id: string) => void;
  // Appelé après un changement de suivi, pour recharger la liste
  onParcelChange?: () => void;
}

const ReservationCard: React.FC<ReservationCardProps> = ({
  reservation,
  onAccept,
  onReject,
  onParcelChange
}) => {
  const { user } = useAuth();
  const isGP = user?.role === 'GP';
  const { toast } = useToast();
  const [saving, setSaving] = React.useState(false);

  const parcelStatus = reservation.status === 'ACCEPTE'
    ? reservation.parcelStatus || 'EN_ATTENTE_RECUPERATION'
    : reservation.status === 'TERMINE' ? 'LIVRE' : null;

  const changeParcel = async (next: 'RECUPERE' | 'LIVRE') => {
    setSaving(true);
    try {
      await reservationService.updateParcelStatus(reservation.id, next);
      toast({ title: 'Suivi mis à jour', description: reservation.manual ? undefined : "L'expéditeur est notifié" });
      onParcelChange?.();
    } catch (error) {
      toast({
        title: 'Erreur',
        description: error instanceof Error ? error.message : 'Impossible de mettre à jour le suivi',
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
    }
  };
  
  const togglePaid = async () => {
    setSaving(true);
    try {
      await reservationService.updatePayment(reservation.id, !reservation.paid);
      onParcelChange?.();
    } catch (error) {
      toast({ title: 'Erreur', description: 'Impossible de mettre à jour le paiement', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };
  
  // Safe date formatting function
  const formatDate = (dateString: string | Date | undefined): string => {
    try {
      // Handle undefined or null dates
      if (!dateString) {
        return 'Date non disponible';
      }
      
      // If it's already a Date object
      if (dateString instanceof Date) {
        return isValid(dateString) 
          ? format(dateString, 'PPP', { locale: fr })
          : 'Date invalide';
      }
      
      // If it's a string, try to parse it
      const date = parseISO(dateString.toString());
      return isValid(date) 
        ? format(date, 'PPP', { locale: fr })
        : 'Date invalide';
    } catch (error) {
      console.error('Error formatting date:', error, dateString);
      return 'Date invalide';
    }
  };
  
  // Determine status badge styles
  const getStatusBadge = () => {
    switch (reservation.status) {
      case 'ACCEPTE':
        return {
          bg: 'bg-green-100',
          text: 'text-green-800',
          icon: <CheckCircle className="h-4 w-4 mr-1" />,
          label: 'Acceptée'
        };
      case 'REFUSE':
        return {
          bg: 'bg-red-100',
          text: 'text-red-800',
          icon: <XCircle className="h-4 w-4 mr-1" />,
          label: 'Refusée'
        };
      case 'ANNULE':
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-700',
          icon: <XCircle className="h-4 w-4 mr-1" />,
          label: 'Annulée'
        };
      case 'TERMINE':
        return {
          bg: 'bg-blue-100',
          text: 'text-blue-800',
          icon: <CheckCircle className="h-4 w-4 mr-1" />,
          label: 'Terminée'
        };
      case 'EN_ATTENTE':
      default:
        return {
          bg: 'bg-yellow-100',
          text: 'text-yellow-800',
          icon: <Clock3 className="h-4 w-4 mr-1" />,
          label: 'En attente'
        };
    }
  };
  
  const statusBadge = getStatusBadge();
  
  const renderActions = () => {
    if (isGP && reservation.status === 'EN_ATTENTE' && onAccept && onReject) {
      return (
        <div className="p-4 bg-secondary/50 border-t border-gray-100">
          <div className="flex gap-3">
            <Button 
              variant="default" 
              className="flex-1"
              onClick={() => onAccept(reservation.id)}
            >
              Accepter
            </Button>
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => onReject(reservation.id)}
            >
              Refuser
            </Button>
          </div>
        </div>
      );
    }
    const next = parcelStatus === 'EN_ATTENTE_RECUPERATION' ? 'RECUPERE'
      : parcelStatus === 'ARRIVE' ? 'LIVRE' : null;
    if (isGP && next && onParcelChange) {
      return (
        <div className="p-4 bg-secondary/50 border-t border-gray-100">
          <Button className="w-full" disabled={saving} onClick={() => changeParcel(next)}>
            {next === 'RECUPERE' ? 'Marquer le colis récupéré' : 'Marquer remis au destinataire'}
          </Button>
        </div>
      );
    }
    return null;
  };
  
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden glass">
      <div className="p-4 sm:p-6 break-words">
        <div className="flex flex-col items-start gap-2 mb-4 sm:flex-row sm:justify-between sm:pr-10">
          <h3 className="text-lg font-semibold pr-10 sm:pr-0">
            {isGP ? 'Réservation de ' : 'Voyage vers '}
            {reservation.destination}
          </h3>
          <div 
            className={cn(
              "shrink-0 text-sm font-medium px-3 py-1 rounded-full flex items-center",
              statusBadge.bg,
              statusBadge.text
            )}
          >
            {statusBadge.icon}
            {statusBadge.label}
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center text-sm text-muted-foreground">
            <Calendar className="mr-2 h-4 w-4 shrink-0" />
            <div>
              <span className="block sm:inline">Départ: {formatDate(reservation.departureDate)}</span>
              <span className="hidden sm:inline mx-2">•</span>
              <span>Arrivée: {formatDate(reservation.arrivalDate)}</span>
            </div>
          </div>
          
          <div className="flex items-center text-sm text-muted-foreground">
            <Map className="mr-2 h-4 w-4 shrink-0" />
            <span>{reservation.lieuDepart || 'Dakar'} → {reservation.destination}</span>
          </div>
          
          <div className="flex items-center text-sm text-muted-foreground">
            <Package className="mr-2 h-4 w-4 shrink-0" />
            <span>{reservation.kgReserved} kg réservés • {formatPrice(reservation.totalPrice, reservation.currency)} au total</span>
          </div>
          
          <div className="flex items-center text-sm text-muted-foreground">
            <User className="mr-2 h-4 w-4 shrink-0" />
            <span>
              {isGP ? 'Expéditeur: ' : 'GP: '}
              {isGP 
                ? reservation.user?.name || 'Utilisateur inconnu'
                : reservation.gpUser?.name || 'GP inconnu'
              }
            </span>
          </div>
          
          <div className="flex items-center text-sm text-muted-foreground">
            <Clock className="mr-2 h-4 w-4 shrink-0" />
            <span>Réservé le {formatDate(reservation.createdAt)}</span>
          </div>
        </div>
        
        {isGP && reservation.expediteurPhone ? (
          <SenderContact
            name={reservation.user?.name}
            phone={reservation.expediteurPhone}
            address={reservation.adresseRecuperation}
          />
        ) : reservation.adresseRecuperation && (
          <p className="mt-3 text-sm text-muted-foreground">
            Récupération : {reservation.adresseRecuperation}
          </p>
        )}
        
        {reservation.nomReceveur && (
          <p className="mt-3 text-sm text-muted-foreground">
            Destinataire : {reservation.nomReceveur} · {reservation.numeroReceveur} · {reservation.adresseReceveur}
          </p>
        )}
        
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div>
            <p className="text-sm font-medium mb-1">Description des bagages:</p>
            <p className="text-sm text-muted-foreground">{reservation.description}</p>
          </div>
        </div>
        
        {parcelStatus && <ParcelTracking status={parcelStatus} />}
        
        {parcelStatus && (
          <ParcelExtras
            reservation={reservation}
            canUpload={isGP && reservation.status === 'ACCEPTE' && !!onParcelChange}
            onChange={onParcelChange}
          />
        )}
        
        {isGP && parcelStatus && onParcelChange && (
          <div className="mt-4 flex items-center justify-between gap-2 text-sm">
            <span className="text-muted-foreground">{reservation.manual ? 'Colis ajouté par vous' : 'Paiement'}</span>
            <Button size="sm" variant={reservation.paid ? 'default' : 'outline'} aria-pressed={!!reservation.paid} disabled={saving} onClick={togglePaid}>
              {reservation.paid ? 'Payé' : 'Non payé'}
            </Button>
          </div>
        )}
      </div>
      
      {renderActions()}
    </div>
  );
};

export default ReservationCard;
