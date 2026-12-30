import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import PageLayout from '@/components/layout/PageLayout';
import { useAuth } from '@/context/AuthContext';
import ReservationCard from '@/components/reservations/ReservationCard';
import { Reservation } from '@/types';
import { Loader2, Trash2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { reservationService } from '@/api/reservationService';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const ReservationsPage = () => {
  const { user, latestNotificationId } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { toast } = useToast();
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey(k => k + 1);
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  useEffect(() => {
    const fetchReservations = async () => {
      try {
        if (!user || !user.id) {
          console.error('User ID is undefined, cannot fetch reservations');
          setLoading(false);
          return;
        }

        let fetchedReservations: Reservation[] = [];
        
        if (user.role === 'GP') {
          fetchedReservations = await reservationService.getGPReservations(user.id);
        } else {
          fetchedReservations = await reservationService.getUserReservations(user.id);
        }
        
        console.log('Fetched reservations:', fetchedReservations);
        
        const formattedReservations = Array.isArray(fetchedReservations) 
          ? fetchedReservations
          : [];
        
        setReservations(formattedReservations);
      } catch (error) {
        console.error('Error fetching reservations:', error);
        toast({
          title: "Erreur",
          description: "Impossible de charger vos réservations. Veuillez réessayer plus tard.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    
    if (user) {
      fetchReservations();
    }
  }, [user, toast, latestNotificationId, refreshKey]);
  
  const handleAcceptReservation = async (id: string) => {
    try {
      await reservationService.updateReservationStatus(id, { status: 'ACCEPTE' });
      
      const updatedReservations = reservations.map(reservation => 
        reservation.id === id 
          ? { ...reservation, status: 'ACCEPTE' as const } 
          : reservation
      );
      
      setReservations(updatedReservations);
      
      toast({
        title: "Réservation acceptée",
        description: "L'expéditeur a été notifié de votre décision"
      });
    } catch (error) {
      console.error('Error accepting reservation:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'accepter la réservation",
        variant: "destructive"
      });
    }
  };
  
  const handleRejectReservation = async (id: string) => {
    try {
      await reservationService.updateReservationStatus(id, { status: 'REFUSE' });
      
      const updatedReservations = reservations.map(reservation => 
        reservation.id === id 
          ? { ...reservation, status: 'REFUSE' as const } 
          : reservation
      );
      
      setReservations(updatedReservations);
      
      toast({
        title: "Réservation refusée",
        description: "L'expéditeur a été notifié de votre décision"
      });
    } catch (error) {
      console.error('Error rejecting reservation:', error);
      toast({
        title: "Erreur",
        description: "Impossible de refuser la réservation",
        variant: "destructive"
      });
    }
  };
  
  const handleDeleteReservation = async (id: string) => {
    try {
      await reservationService.cancelReservation(id);
      
      const updatedReservations = reservations.map(reservation =>
        reservation.id === id ? { ...reservation, status: 'ANNULE' as const } : reservation
      );
      setReservations(updatedReservations);
      
      toast({
        title: "Réservation annulée",
        description: "La réservation a été annulée"
      });
    } catch (error) {
      console.error('Error deleting reservation:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'annuler la réservation",
        variant: "destructive"
      });
    }
  };
  
  const canDeleteReservation = (reservation: Reservation) => {
    return reservation.status === 'EN_ATTENTE' || (reservation.status === 'ACCEPTE' &&
      (reservation.parcelStatus || 'EN_ATTENTE_RECUPERATION') === 'EN_ATTENTE_RECUPERATION');
  };
  
  const getReservationsByStatus = (status: 'EN_ATTENTE' | 'ACCEPTE' | 'REFUSE') => {
    return reservations.filter(reservation => reservation.status === status
      // Les colis remis restent dans « Acceptées »
      || (status === 'ACCEPTE' && reservation.status === 'TERMINE'));
  };
  
  return (
    <PageLayout>
      <div className="container mx-auto px-4">
        <h1 className="text-2xl md:text-3xl font-bold mb-6 md:mb-8">Mes réservations</h1>
        
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : reservations.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm glass">
            <h3 className="text-lg font-medium mb-2">Aucune réservation</h3>
            <p className="text-muted-foreground">
              {user.role === 'GP'
                ? "Vous n'avez pas encore reçu de demandes de réservation."
                : "Vous n'avez pas encore effectué de réservation."
              }
            </p>
          </div>
        ) : (
          <Tabs defaultValue="EN_ATTENTE">
            <TabsList className="mb-6 grid h-auto w-full grid-cols-2 sm:inline-flex sm:w-auto">
              <TabsTrigger value="EN_ATTENTE">
                En attente ({getReservationsByStatus('EN_ATTENTE').length})
              </TabsTrigger>
              <TabsTrigger value="ACCEPTE">
                Acceptées ({getReservationsByStatus('ACCEPTE').length})
              </TabsTrigger>
              <TabsTrigger value="REFUSE">
                Refusées ({getReservationsByStatus('REFUSE').length})
              </TabsTrigger>
              <TabsTrigger value="all">
                Toutes ({reservations.length})
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="EN_ATTENTE" className="space-y-6">
              {getReservationsByStatus('EN_ATTENTE').length > 0 ? (
                getReservationsByStatus('EN_ATTENTE').map(reservation => (
                  <div key={reservation.id} className="relative">
                    <ReservationCard
                      reservation={reservation}
                      onAccept={user.role === 'GP' ? handleAcceptReservation : undefined}
                      onReject={user.role === 'GP' ? handleRejectReservation : undefined}
                    />
                    {canDeleteReservation(reservation) && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button 
                            onClick={() => setDeleteId(reservation.id)}
                            className="absolute top-4 right-4 p-2 text-gray-500 hover:text-red-500 transition-colors"
                            aria-label="Annuler la réservation"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Cette action ne peut pas être annulée. La réservation sera annulée.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Retour</AlertDialogCancel>
                            <AlertDialogAction 
                              className="bg-red-600 hover:bg-red-700"
                              onClick={() => handleDeleteReservation(reservation.id)}
                            >
                              Confirmer
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-8 bg-white rounded-xl shadow-sm glass">
                  <p className="text-muted-foreground">
                    Aucune réservation en attente
                  </p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="ACCEPTE" className="space-y-6">
              {getReservationsByStatus('ACCEPTE').length > 0 ? (
                getReservationsByStatus('ACCEPTE').map(reservation => (
                  <div key={reservation.id} className="relative">
                    <ReservationCard
                      reservation={reservation}
                      onParcelChange={refresh}
                    />
                    {canDeleteReservation(reservation) && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button 
                            onClick={() => setDeleteId(reservation.id)}
                            className="absolute top-4 right-4 p-2 text-gray-500 hover:text-red-500 transition-colors"
                            aria-label="Annuler la réservation"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Cette action ne peut pas être annulée. La réservation sera annulée.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Retour</AlertDialogCancel>
                            <AlertDialogAction 
                              className="bg-red-600 hover:bg-red-700"
                              onClick={() => handleDeleteReservation(reservation.id)}
                            >
                              Confirmer
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-8 bg-white rounded-xl shadow-sm glass">
                  <p className="text-muted-foreground">
                    Aucune réservation acceptée
                  </p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="REFUSE" className="space-y-6">
              {getReservationsByStatus('REFUSE').length > 0 ? (
                getReservationsByStatus('REFUSE').map(reservation => (
                  <div key={reservation.id} className="relative">
                    <ReservationCard
                      reservation={reservation}
                    />
                  </div>
                ))
              ) : (
                <div className="text-center py-8 bg-white rounded-xl shadow-sm glass">
                  <p className="text-muted-foreground">
                    Aucune réservation refusée
                  </p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="all" className="space-y-6">
              {reservations.map(reservation => (
                <div key={reservation.id} className="relative">
                  <ReservationCard
                    reservation={reservation}
                    onParcelChange={refresh}
                    onAccept={user.role === 'GP' && reservation.status === 'EN_ATTENTE' ? handleAcceptReservation : undefined}
                    onReject={user.role === 'GP' && reservation.status === 'EN_ATTENTE' ? handleRejectReservation : undefined}
                  />
                  {canDeleteReservation(reservation) && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <button 
                          onClick={() => setDeleteId(reservation.id)}
                          className="absolute top-4 right-4 p-2 text-gray-500 hover:text-red-500 transition-colors"
                          aria-label="Annuler la réservation"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Cette action ne peut pas être annulée. La réservation sera annulée.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Retour</AlertDialogCancel>
                          <AlertDialogAction 
                            className="bg-red-600 hover:bg-red-700"
                            onClick={() => handleDeleteReservation(reservation.id)}
                          >
                            Confirmer
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
              ))}
            </TabsContent>
          </Tabs>
        )}
      </div>
    </PageLayout>
  );
};

export default ReservationsPage;
