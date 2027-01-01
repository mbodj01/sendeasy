
import { formatEquivalent, formatPrice } from '@/lib/money';
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import PageLayout from '@/components/layout/PageLayout';
import ReservationForm from '@/components/reservation/ReservationForm';
import { GP } from '@/types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, Check, Loader2, Luggage, Map, User } from 'lucide-react';
import { eventService } from '@/api/eventService';
import TripConditions from '@/components/search/TripConditions';
import { clearRedirect, saveRedirect } from '@/lib/redirect';

const ReservationPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [gp, setGp] = useState<GP | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [reserved, setReserved] = useState<boolean>(false);
  
  // Redirect if not logged in
  if (!user) {
    saveRedirect(`/reservation/${id}`);
    return <Navigate to="/login" replace />;
  }
  
  // Redirect if user is not an "Expéditeur"
  if (user && user.role !== 'EXPEDITEUR') {
    return <Navigate to="/search" replace />;
  }
  
  useEffect(() => {
    clearRedirect();
    const fetchGP = async () => {
      setLoading(true);
      
      try {
        // Call the API to get event details
        if (id) {
          const event = await eventService.getEventById(id);
          setGp(event);
        }
      } catch (error) {
        console.error('Error fetching GP:', error);
      } finally {
        setLoading(false);
      }
    };
    
    if (id) {
      fetchGP();
    }
  }, [id]);
  
  const handleReservationComplete = () => {
    setReserved(true);
  };
  
  if (loading) {
    return (
      <PageLayout>
        <div className="container max-w-2xl mx-auto px-4 py-12">
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
            <p>Chargement des informations...</p>
          </div>
        </div>
      </PageLayout>
    );
  }
  
  if (!gp) {
    return (
      <PageLayout>
        <div className="container max-w-2xl mx-auto px-4 py-12">
          <Alert variant="destructive" className="mb-6">
            <AlertTitle>GP introuvable</AlertTitle>
            <AlertDescription>
              Le GP que vous recherchez n'existe pas ou n'est plus disponible.
            </AlertDescription>
          </Alert>
          <Button asChild>
            <Link to="/search">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour à la recherche
            </Link>
          </Button>
        </div>
      </PageLayout>
    );
  }
  
  return (
    <PageLayout>
      <div className="container max-w-2xl mx-auto px-4">
        <div className="mb-6">
          <Button asChild variant="ghost" size="sm">
            <Link to="/search">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour aux résultats
            </Link>
          </Button>
        </div>
        
        {reserved ? (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center space-y-4 glass animate-scale-in">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold">Réservation envoyée !</h2>
            <p className="text-muted-foreground">
              Votre demande de réservation a été envoyée au GP.
              Vous recevrez une notification lorsque le GP aura accepté ou refusé votre demande.
            </p>
            <div className="pt-4">
              <Button asChild className="mr-4">
                <Link to="/reservations">Voir mes réservations</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/search">Continuer la recherche</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold mb-6">Réservation</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="md:col-span-2">
                <div className="bg-white rounded-xl shadow-sm p-6 glass">
                  <div className="flex justify-between items-start mb-6">
                    <h2 className="text-xl font-semibold">{gp.lieuDepart || 'Dakar'} → {gp.destination}</h2>
                    <div className="text-sm font-medium text-white px-3 py-1 rounded-full bg-primary">
                      {formatPrice(gp.pricePerKg, gp.currency)}/kg
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <Calendar className="mr-3 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Dates du voyage</p>
                        <p className="text-sm text-muted-foreground">
                          Départ: {format(new Date(gp.departureDate), 'PPP', { locale: fr })}
                          <span className="mx-2">•</span>
                          Arrivée: {format(new Date(gp.arrivalDate), 'PPP', { locale: fr })}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      <Map className="mr-3 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Lieu de départ</p>
                        <p className="text-sm text-muted-foreground">{gp.lieuDepart || 'Dakar'}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      <Luggage className="mr-3 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Capacité disponible</p>
                        <p className="text-sm text-muted-foreground">{gp.availableKg} kg</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      <User className="mr-3 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">GP</p>
                        <p className="text-sm text-muted-foreground">
                         {gp.gpName}
                        </p>
                      </div>
                    </div>
                    
                    <TripConditions trip={gp} />
                    
                    {gp.description && (
                      <div className="border-t border-gray-100 pt-4 mt-4">
                        <p className="text-sm font-medium mb-1">Description</p>
                        <p className="text-sm text-muted-foreground">{gp.description}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="md:col-span-1">
                <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24 glass">
                  <h3 className="text-lg font-semibold mb-4">Résumé</h3>
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Prix par kg</span>
                      <span className="font-medium">{formatPrice(gp.pricePerKg, gp.currency)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Disponible</span>
                      <span className="font-medium">{gp.availableKg} kg</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                      <span className="text-sm font-medium">Total pour 1kg</span>
                      <span className="font-semibold text-primary text-right">
                        {formatPrice(gp.pricePerKg, gp.currency)}
                        <span className="block text-xs font-normal text-muted-foreground">{formatEquivalent(gp.pricePerKg, gp.currency)}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm p-6 mb-12 glass">
              <h3 className="text-lg font-semibold mb-6">Détails de la réservation</h3>
              {gp.cancelled || gp.tripStatus || (gp.depotLimite && gp.depotLimite < format(new Date(), 'yyyy-MM-dd')) ? (
                <p className="text-sm text-muted-foreground">Les réservations sont fermées pour ce voyage.</p>
              ) : (
                <ReservationForm gp={gp} onReservationComplete={handleReservationComplete} />
              )}
            </div>
          </>
        )}
      </div>
    </PageLayout>
  );
};

export default ReservationPage;
