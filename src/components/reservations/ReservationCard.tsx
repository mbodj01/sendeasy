
import React from 'react';
import { format } from 'date-fns';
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

interface ReservationCardProps {
  reservation: Reservation;
  onAccept?: (id: string) => void;
  onReject?: (id: string) => void;
}

const ReservationCard: React.FC<ReservationCardProps> = ({
  reservation,
  onAccept,
  onReject
}) => {
  const { user } = useAuth();
  const isGP = user?.userType === 'GP';
  
  // Determine status badge styles
  const getStatusBadge = () => {
    switch (reservation.status) {
      case 'accepted':
        return {
          bg: 'bg-green-100',
          text: 'text-green-800',
          icon: <CheckCircle className="h-4 w-4 mr-1" />,
          label: 'Acceptée'
        };
      case 'rejected':
        return {
          bg: 'bg-red-100',
          text: 'text-red-800',
          icon: <XCircle className="h-4 w-4 mr-1" />,
          label: 'Refusée'
        };
      case 'pending':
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
  
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden glass">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-lg font-semibold">
            {isGP ? 'Réservation de ' : 'Voyage vers '}
            {reservation.destination}
          </h3>
          <div 
            className={cn(
              "text-sm font-medium px-3 py-1 rounded-full flex items-center",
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
            <Calendar className="mr-2 h-4 w-4" />
            <div>
              <span>Départ: {format(new Date(reservation.departureDate), 'PPP', { locale: fr })}</span>
              <span className="mx-2">•</span>
              <span>Arrivée: {format(new Date(reservation.arrivalDate), 'PPP', { locale: fr })}</span>
            </div>
          </div>
          
          <div className="flex items-center text-sm text-muted-foreground">
            <Map className="mr-2 h-4 w-4" />
            <span>Destination: {reservation.destination}</span>
          </div>
          
          <div className="flex items-center text-sm text-muted-foreground">
            <Package className="mr-2 h-4 w-4" />
            <span>{reservation.kg} kg réservés • {reservation.totalPrice}€ total</span>
          </div>
          
          <div className="flex items-center text-sm text-muted-foreground">
            <User className="mr-2 h-4 w-4" />
            <span>
              {isGP ? 'Expéditeur: ' : 'GP: '}
              {isGP 
                ? `${reservation.user.firstName} ${reservation.user.lastName}`
                : `${reservation.gpUser.firstName} ${reservation.gpUser.lastName}`
              }
            </span>
          </div>
          
          <div className="flex items-center text-sm text-muted-foreground">
            <Clock className="mr-2 h-4 w-4" />
            <span>Réservé le {format(new Date(reservation.createdAt), 'PPP', { locale: fr })}</span>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div>
            <p className="text-sm font-medium mb-1">Description des bagages:</p>
            <p className="text-sm text-muted-foreground">{reservation.description}</p>
          </div>
        </div>
      </div>
      
      {/* Actions section for GP */}
      {isGP && reservation.status === 'pending' && onAccept && onReject && (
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
      )}
    </div>
  );
};

export default ReservationCard;
