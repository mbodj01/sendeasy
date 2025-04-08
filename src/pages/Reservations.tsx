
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
  const { user } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { toast } = useToast();
  
  // Redirect if not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  useEffect(() => {
    const fetchReservations = async () => {
      setLoading(true);
      
      try {
        if (!user || !user.id) {
          console.error('User ID is undefined, cannot fetch reservations');
          setLoading(false);
          return;
        }

        let fetchedReservations: Reservation[] = [];
        
        if (user.role === 'GP') {
          // GPs see reservations made to them
          fetchedReservations = await reservationService.getGPReservations(user.id);
        } else {
          // Expéditeurs see their own reservations
          fetchedReservations = await reservationService.getUserReservations(user.id);
        }
        
        console.log('Fetched reservations:', fetchedReservations);
        
        // Ensure all reservations have the proper status format
        const formattedReservations = Array.isArray(fetchedReservations) 
          ? fetchedReservations.map(res => ({
              ...res,
              status: res.status as 'EN_ATTENTE' | 'ACCEPTE' | 'REFUSE'
            }))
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
  }, [user, toast]);
  
  // Handler for GPs to accept reservations
  const handleAcceptReservation = async (id: string) => {
    try {
      // Call API to accept reservation
      await reservationService.updateReservationStatus(id, { statut: 'ACCEPTE' });
      
      // Update local state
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
  
  // Handler for GPs to reject reservations
  const handleRejectReservation = async (id: string) => {
    try {
      // Call API to reject reservation
      await reservationService.updateReservationStatus(id, { statut: 'REFUSE' });
      
      // Update local state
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
  
  // Handler to delete a reservation
  const handleDeleteReservation = async (id: string) => {
    try {
      // Call API to delete reservation
      await reservationService.deleteReservation(id);
      
      // Update local state by removing the deleted reservation
      const updatedReservations = reservations.filter(reservation => reservation.id !== id);
      setReservations(updatedReservations);
      
      toast({
        title: "Réservation supprimée",
        description: "La réservation a été supprimée avec succès"
      });
    } catch (error) {
      console.error('Error deleting reservation:', error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la réservation",
        variant: "destructive"
      });
    }
  };
  
  // Helper function to determine if a reservation can be deleted
  const canDeleteReservation = (reservation: Reservation) => {
    if (user.role === 'GP') {
      return true; // GPs can always delete reservations
    } else {
      return reservation.status === 'EN_ATTENTE'; // Expéditeurs can only delete pending reservations
    }
  };
  
  // Get reservations by status
  const getReservationsByStatus = (status: 'EN_ATTENTE' | 'ACCEPTE' | 'REFUSE') => {
    return reservations.filter(reservation => reservation.status === status);
  };
  
  return (
    <PageLayout>
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">Mes réservations</h1>
        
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
            <TabsList className="mb-6">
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
                            aria-label="Supprimer la réservation"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Cette action ne peut pas être annulée. Cela supprimera définitivement votre réservation.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction 
                              className="bg-red-600 hover:bg-red-700"
                              onClick={() => handleDeleteReservation(reservation.id)}
                            >
                              Supprimer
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
                    />
                    {user.role === 'GP' && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button 
                            onClick={() => setDeleteId(reservation.id)}
                            className="absolute top-4 right-4 p-2 text-gray-500 hover:text-red-500 transition-colors"
                            aria-label="Supprimer la réservation"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Cette action ne peut pas être annulée. Cela supprimera définitivement cette réservation.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction 
                              className="bg-red-600 hover:bg-red-700"
                              onClick={() => handleDeleteReservation(reservation.id)}
                            >
                              Supprimer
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
                    {user.role === 'GP' && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button 
                            onClick={() => setDeleteId(reservation.id)}
                            className="absolute top-4 right-4 p-2 text-gray-500 hover:text-red-500 transition-colors"
                            aria-label="Supprimer la réservation"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Cette action ne peut pas être annulée. Cela supprimera définitivement cette réservation.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction 
                              className="bg-red-600 hover:bg-red-700"
                              onClick={() => handleDeleteReservation(reservation.id)}
                            >
                              Supprimer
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
                    onAccept={user.role === 'GP' && reservation.status === 'EN_ATTENTE' ? handleAcceptReservation : undefined}
                    onReject={user.role === 'GP' && reservation.status === 'EN_ATTENTE' ? handleRejectReservation : undefined}
                  />
                  {(user.role === 'GP' || (user.role === 'EXPEDITEUR' && reservation.status === 'EN_ATTENTE')) && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <button 
                          onClick={() => setDeleteId(reservation.id)}
                          className="absolute top-4 right-4 p-2 text-gray-500 hover:text-red-500 transition-colors"
                          aria-label="Supprimer la réservation"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Cette action ne peut pas être annulée. Cela supprimera définitivement cette réservation.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Annuler</AlertDialogCancel>
                          <AlertDialogAction 
                            className="bg-red-600 hover:bg-red-700"
                            onClick={() => handleDeleteReservation(reservation.id)}
                          >
                            Supprimer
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
