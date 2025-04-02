
import React from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Calendar, Luggage, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GP } from '@/types';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

interface GPCardProps {
  gp: GP;
}

const GPCard: React.FC<GPCardProps> = ({ gp }) => {
  const { user } = useAuth();

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300 glass">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-lg font-semibold text-foreground">
            Destination: {gp.destination}
          </h3>
          <div className="text-sm font-medium text-white px-3 py-1 rounded-full bg-primary">
            {gp.pricePerKg}€/kg
          </div>
        </div>

        <div className="space-y-4">
          {/* Dates */}
          <div className="flex items-center text-sm text-muted-foreground">
            <Calendar className="mr-2 h-4 w-4" />
            <div>
              <span>Départ: {format(new Date(gp.departureDate), 'PPP', { locale: fr })}</span>
              <span className="mx-2">•</span>
              <span>Arrivée: {format(new Date(gp.arrivalDate), 'PPP', { locale: fr })}</span>
            </div>
          </div>

          {/* Capacity */}
          <div className="flex items-center text-sm text-muted-foreground">
            <Luggage className="mr-2 h-4 w-4" />
            <span>{gp.availableKg} kg disponibles</span>
          </div>

          {/* GP Info */}
          <div className="flex items-center text-sm text-muted-foreground">
            <User className="mr-2 h-4 w-4" />
            <span>
              GP: {gp.user.firstName} {gp.user.lastName.charAt(0)}.
            </span>
          </div>

          {/* Description if available */}
          {gp.description && (
            <div className="text-sm text-muted-foreground border-t border-gray-100 pt-3 mt-3">
              <p>{gp.description}</p>
            </div>
          )}
        </div>
      </div>

      <div className="p-4 bg-secondary/50 border-t border-gray-100">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm font-medium">
              Prix total pour 1kg: <span className="text-primary font-semibold">{gp.pricePerKg}€</span>
            </p>
          </div>
          {user && user.userType === 'Expéditeur' ? (
            <Button asChild>
              <Link to={`/reservation/${gp.id}`}>Réserver</Link>
            </Button>
          ) : (
            <Button asChild variant="outline">
              <Link to={user ? "/profile" : "/login"}>
                {user ? "Connectez-vous en tant qu'expéditeur" : "Se connecter pour réserver"}
              </Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default GPCard;
