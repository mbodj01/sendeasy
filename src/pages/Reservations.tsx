
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import PageLayout from '@/components/layout/PageLayout';
import { useAuth } from '@/context/AuthContext';
import ReservationCard from '@/components/reservations/ReservationCard';
import { mockReservations } from '@/data/mockData';
import { Reservation } from '@/types';
import { Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';

const ReservationsPage = () => {
  const { user } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  
  // Move all returns after hooks declarations
  
  useEffect(() => {
    // Only fetch if user is logged in
    if (user) {
      const fetchReservations = async () => {
        setLoading(true);
        
        try {
          // Simulate API call delay
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // In a real app, this would be an API call filtered by user ID
          if (user.userType === 'GP') {
            // GPs see reservations made to them
            const gpReservations = mockReservations.map(res => ({
              ...res,
              // Simulate that the current user is the GP
              gpId: user.id
            }));
            setReservations(gpReservations);
          } else {
            // Expéditeurs see their own reservations
            const userReservations = mockReservations.map(res => ({
              ...res,
              // Simulate that the current user is the reservation creator
              userId: user.id
            }));
            setReservations(userReservations);
          }
        } catch (error) {
          console.error('Error fetching reservations:', error);
        } finally {
          setLoading(false);
        }
      };
      
      fetchReservations();
    }
  }, [user]);
  
  // Handler for GPs to accept reservations
  const handleAcceptReservation = async (id: string) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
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
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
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
      toast({
        title: "Erreur",
        description: "Impossible de refuser la réservation",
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
                  <ReservationCard
                    key={reservation.id}
                    reservation={reservation}
                    onAccept={user.userType === 'GP' ? handleAcceptReservation : undefined}
                    onReject={user.userType === 'GP' ? handleRejectReservation : undefined}
                  />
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
                  <ReservationCard
                    key={reservation.id}
                    reservation={reservation}
                  />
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
                  <ReservationCard
                    key={reservation.id}
                    reservation={reservation}
                  />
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
                <ReservationCard
                  key={reservation.id}
                  reservation={reservation}
                  onAccept={user.userType === 'GP' && reservation.status === 'pending' ? handleAcceptReservation : undefined}
                  onReject={user.userType === 'GP' && reservation.status === 'pending' ? handleRejectReservation : undefined}
                />
              ))}
            </TabsContent>
          </Tabs>
        )}
      </div>
    </PageLayout>
  );
};

export default ReservationsPage;
