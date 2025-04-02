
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
  const { toast } = useToast();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  
  // Move all returns after hooks declarations
  
  useEffect(() => {
    // Only fetch if user is logged in
    if (user) {
      const fetchReservations = async () => {
        setLoading(true);
        
        try {
          let userReservations: Reservation[] = [];
          
          // Fetch reservations from API based on user type
          if (user.userType === 'GP') {
            userReservations = await reservationService.getGPReservations(user.id);
          } else {
            userReservations = await reservationService.getUserReservations(user.id);
          }
          
          setReservations(userReservations);
        } catch (error) {
          console.error('Error fetching reservations:', error);
          toast({
            title: "Erreur",
            description: "Impossible de charger les réservations. Veuillez réessayer plus tard.",
            variant: "destructive"
          });
        } finally {
          setLoading(false);
        }
      };
      
      fetchReservations();
    }
  }, [user, toast]);
  
  // Handler for GPs to accept reservations
  const handleAcceptReservation = async (id: string) => {
    try {
      // Call API to accept reservation
      await reservationService.updateReservationStatus(id, { status: 'accepted' });
      
      // Update local state
      const updatedReservations = reservations.map(reservation => 
        reservation.id === id 
          ? { ...reservation, status: 'accepted' as const } 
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
      await reservationService.updateReservationStatus(id, { status: 'rejected' });
      
      // Update local state
      const updatedReservations = reservations.map(reservation => 
        reservation.id === id 
          ? { ...reservation, status: 'rejected' as const } 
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
  
  // Get reservations by status
  const getReservationsByStatus = (status: 'pending' | 'accepted' | 'rejected') => {
    return reservations.filter(reservation => reservation.status === status);
  };
  
  // Redirect if not logged in - moved after all hooks
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  // Determine if user can delete a reservation
  const canDeleteReservation = (reservation: Reservation) => {
    // Expediteurs can only delete pending reservations
    if (user.userType === 'Expéditeur') {
      return reservation.status === 'pending';
    }
    // GPs can delete any reservation
    return user.userType === 'GP';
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
              {user.userType === 'GP'
                ? "Vous n'avez pas encore reçu de demandes de réservation."
                : "Vous n'avez pas encore effectué de réservation."
              }
            </p>
          </div>
        ) : (
          <Tabs defaultValue="pending">
            <TabsList className="mb-6">
              <TabsTrigger value="pending">
                En attente ({getReservationsByStatus('pending').length})
              </TabsTrigger>
              <TabsTrigger value="accepted">
                Acceptées ({getReservationsByStatus('accepted').length})
              </TabsTrigger>
              <TabsTrigger value="rejected">
                Refusées ({getReservationsByStatus('rejected').length})
              </TabsTrigger>
              <TabsTrigger value="all">
                Toutes ({reservations.length})
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="pending" className="space-y-6">
              {getReservationsByStatus('pending').length > 0 ? (
                getReservationsByStatus('pending').map(reservation => (
                  <div key={reservation.id} className="relative">
                    <ReservationCard
                      reservation={reservation}
                      onAccept={user.userType === 'GP' ? handleAcceptReservation : undefined}
                      onReject={user.userType === 'GP' ? handleRejectReservation : undefined}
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
            
            <TabsContent value="accepted" className="space-y-6">
              {getReservationsByStatus('accepted').length > 0 ? (
                getReservationsByStatus('accepted').map(reservation => (
                  <div key={reservation.id} className="relative">
                    <ReservationCard
                      reservation={reservation}
                    />
                    {user.userType === 'GP' && (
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
            
            <TabsContent value="rejected" className="space-y-6">
              {getReservationsByStatus('rejected').length > 0 ? (
                getReservationsByStatus('rejected').map(reservation => (
                  <div key={reservation.id} className="relative">
                    <ReservationCard
                      reservation={reservation}
                    />
                    {user.userType === 'GP' && (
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
                    onAccept={user.userType === 'GP' && reservation.status === 'pending' ? handleAcceptReservation : undefined}
                    onReject={user.userType === 'GP' && reservation.status === 'pending' ? handleRejectReservation : undefined}
                  />
                  {(user.userType === 'GP' || (user.userType === 'Expéditeur' && reservation.status === 'pending')) && (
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
