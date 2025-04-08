
import React, { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import PageLayout from '@/components/layout/PageLayout';
import { useAuth } from '@/context/AuthContext';
import { Reservation, GP } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, Users, Clock, Package, ArrowUp, Trash2, Check, X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import ReservationCard from '@/components/reservations/ReservationCard';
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
import { eventService } from '@/api/eventService';
import { reservationService } from '@/api/reservationService';

const DashboardPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [pendingReservations, setPendingReservations] = useState<Reservation[]>([]);
  const [acceptedReservations, setAcceptedReservations] = useState<Reservation[]>([]);
  const [rejectedReservations, setRejectedReservations] = useState<Reservation[]>([]);
  const [activeTrips, setActiveTrips] = useState<GP[]>([]);
  
  // Form state for creating a new trip
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    destination: '',
    departureDate: undefined as Date | undefined,
    arrivalDate: undefined as Date | undefined,
    pricePerKg: '',
    availableKg: '',
    description: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("pending");
  
  // Redirect if not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  // Redirect if not a GP
  if (user && user.role !== 'GP') {
    return <Navigate to="/search" replace />;
  }
  
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      try {
        if (!user || !user.id) {
          console.error('User ID is undefined, cannot fetch data');
          setLoading(false);
          return;
        }

        // Fetch events (voyages) for the GP
        try {
          const events = await eventService.getGPEvents(user.id);
          console.log('Fetched events from API:', events);
          
          if (Array.isArray(events)) {
            // Filtrer les événements par date (seulement les événements futurs ou en cours)
            const now = new Date();
            const userActiveEvents = events.filter(event => 
              event && 
              new Date(event.arrivalDate) >= now
            );
            
            console.log('Filtered active events:', userActiveEvents);
            setActiveTrips(userActiveEvents);
          } else {
            console.warn('Events data is not an array:', events);
            setActiveTrips([]);
          }
        } catch (error) {
          console.error('Failed to fetch events from API:', error);
          setActiveTrips([]);
          toast({
            title: "Erreur",
            description: "Impossible de charger vos voyages",
            variant: "destructive"
          });
        }
        
        // Fetch pending reservations
        try {
          const pendingReservations = await reservationService.getGPPendingReservations(user.id);
          console.log('Fetched pending reservations:', pendingReservations);
          setPendingReservations(Array.isArray(pendingReservations) ? pendingReservations : []);
        } catch (error) {
          console.error('Failed to fetch pending reservations:', error);
          setPendingReservations([]);
          toast({
            title: "Erreur",
            description: "Impossible de charger les réservations en attente",
            variant: "destructive"
          });
        }
        
        // Fetch accepted reservations
        try {
          const acceptedReservations = await reservationService.getGPAcceptedReservations(user.id);
          console.log('Fetched accepted reservations:', acceptedReservations);
          setAcceptedReservations(Array.isArray(acceptedReservations) ? acceptedReservations : []);
        } catch (error) {
          console.error('Failed to fetch accepted reservations:', error);
          setAcceptedReservations([]);
          toast({
            title: "Erreur",
            description: "Impossible de charger les réservations acceptées",
            variant: "destructive"
          });
        }
        
        // Fetch rejected reservations
        try {
          const rejectedReservations = await reservationService.getGPRejectedReservations(user.id);
          console.log('Fetched rejected reservations:', rejectedReservations);
          setRejectedReservations(Array.isArray(rejectedReservations) ? rejectedReservations : []);
        } catch (error) {
          console.error('Failed to fetch rejected reservations:', error);
          setRejectedReservations([]);
          toast({
            title: "Erreur",
            description: "Impossible de charger les réservations refusées",
            variant: "destructive"
          });
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        toast({
          title: "Erreur",
          description: "Impossible de charger les données. Veuillez réessayer plus tard.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    
    if (user) {
      fetchData();
    }
  }, [user, toast]);
  
  // Handler for accepting reservations
  const handleAcceptReservation = async (id: string) => {
    try {
      await reservationService.updateReservationStatus(id, { statut: 'ACCEPTE' });
      
      // Remove from pending and add to accepted
      const reservation = pendingReservations.find(r => r.id === id);
      if (reservation) {
        setPendingReservations(prev => prev.filter(r => r.id !== id));
        setAcceptedReservations(prev => [...prev, {...reservation, status: 'ACCEPTE' as const}]);
      }
      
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
  
  // Handler for rejecting reservations
  const handleRejectReservation = async (id: string) => {
    try {
      await reservationService.updateReservationStatus(id, { statut: 'REFUSE' });
      
      // Remove from pending and add to rejected
      const reservation = pendingReservations.find(r => r.id === id);
      if (reservation) {
        setPendingReservations(prev => prev.filter(r => r.id !== id));
        setRejectedReservations(prev => [...prev, {...reservation, status: 'REFUSE' as const}]);
      }
      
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
  
  // Handler for changing status back to pending
  const handleSetPending = async (id: string, currentStatus: 'ACCEPTE' | 'REFUSE') => {
    try {
      await reservationService.updateReservationStatus(id, { statut: 'EN_ATTENTE' });
      
      // Move reservation from current list to pending list
      if (currentStatus === 'ACCEPTE') {
        const reservation = acceptedReservations.find(r => r.id === id);
        if (reservation) {
          setAcceptedReservations(prev => prev.filter(r => r.id !== id));
          setPendingReservations(prev => [...prev, {...reservation, status: 'EN_ATTENTE' as const}]);
        }
      } else {
        const reservation = rejectedReservations.find(r => r.id === id);
        if (reservation) {
          setRejectedReservations(prev => prev.filter(r => r.id !== id));
          setPendingReservations(prev => [...prev, {...reservation, status: 'EN_ATTENTE' as const}]);
        }
      }
      
      toast({
        title: "Statut modifié",
        description: "La réservation est maintenant en attente de décision"
      });
    } catch (error) {
      console.error('Error setting reservation to pending:', error);
      toast({
        title: "Erreur",
        description: "Impossible de modifier le statut de la réservation",
        variant: "destructive"
      });
    }
  };
  
  // Handler for deleting reservations
  const handleDeleteReservation = async (id: string, status: 'EN_ATTENTE' | 'ACCEPTE' | 'REFUSE') => {
    try {
      await reservationService.deleteReservation(id);
      
      // Update the correct state array based on status
      if (status === 'EN_ATTENTE') {
        setPendingReservations(prev => prev.filter(r => r.id !== id));
      } else if (status === 'ACCEPTE') {
        setAcceptedReservations(prev => prev.filter(r => r.id !== id));
      } else if (status === 'REFUSE') {
        setRejectedReservations(prev => prev.filter(r => r.id !== id));
      }
      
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
  
  // Handler for form input changes
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  // Handler for creating new trip
  const handleCreateTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    if (
      !formData.destination ||
      !formData.departureDate ||
      !formData.arrivalDate ||
      !formData.pricePerKg ||
      !formData.availableKg
    ) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs obligatoires",
        variant: "destructive"
      });
      return;
    }
    
    if (Number(formData.pricePerKg) <= 0 || Number(formData.availableKg) <= 0) {
      toast({
        title: "Erreur",
        description: "Le prix et le poids disponible doivent être supérieurs à 0",
        variant: "destructive"
      });
      return;
    }
    
    // Check if departure date is before arrival date
    if (formData.departureDate > formData.arrivalDate) {
      toast({
        title: "Erreur",
        description: "La date de départ doit être antérieure à la date d'arrivée",
        variant: "destructive"
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Ensure user name is available for the gpName field
      if (!user.name) {
        throw new Error("Nom d'utilisateur manquant. Veuillez compléter votre profil.");
      }
      
      // Create event with API
      const eventRequestData = {
        destination: formData.destination,
        departureDate: formData.departureDate.toISOString(),
        arrivalDate: formData.arrivalDate.toISOString(),
        pricePerKg: Number(formData.pricePerKg),
        totalKg: Number(formData.availableKg),
        availableKg: Number(formData.availableKg),
        gpId: user.id,
        gpName: user.name,
        description: formData.description
      };
      
      console.log('Sending event request data:', eventRequestData);
      
      const createdEvent = await eventService.createEvent(eventRequestData);
      console.log('Created event:', createdEvent);
      
      // Update local state with the new event
      setActiveTrips(prev => [...prev, createdEvent]);
      
      toast({
        title: "Voyage créé",
        description: `Votre voyage vers ${formData.destination} a été ajouté avec succès`
      });
      
      // Reset form and close dialog
      setFormData({
        destination: '',
        departureDate: undefined,
        arrivalDate: undefined,
        pricePerKg: '',
        availableKg: '',
        description: ''
      });
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Error creating event:', error);
      toast({
        title: "Erreur",
        description: error instanceof Error 
          ? error.message 
          : "Impossible de créer le voyage. Veuillez réessayer plus tard.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Calculer les statistiques
  const totalKg = acceptedReservations.reduce((sum, r) => sum + r.kgReserved, 0);
  const totalEarnings = acceptedReservations.reduce((sum, r) => sum + r.totalPrice, 0);
  
  return (
    <PageLayout>
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Tableau de bord GP</h1>
            <p className="text-muted-foreground">
              Gérez vos voyages et demandes de réservation
            </p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="mt-4 md:mt-0">
                <Plus className="mr-2 h-4 w-4" />
                Ajouter un voyage
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[525px] w-[95%] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Ajouter un nouveau voyage</DialogTitle>
                <DialogDescription>
                  Renseignez les détails de votre prochain voyage pour recevoir des demandes de colis.
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleCreateTrip} className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="destination">Destination</Label>
                  <Input
                    id="destination"
                    name="destination"
                    placeholder="ex: Abidjan"
                    value={formData.destination}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Date de départ</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !formData.departureDate && "text-muted-foreground"
                          )}
                        >
                          {formData.departureDate ? (
                            format(formData.departureDate, "PPP", { locale: fr })
                          ) : (
                            "Sélectionnez une date"
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={formData.departureDate}
                          onSelect={(date) => setFormData(prev => ({ ...prev, departureDate: date }))}
                          initialFocus
                          fromDate={new Date()}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Date d'arrivée</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !formData.arrivalDate && "text-muted-foreground"
                          )}
                        >
                          {formData.arrivalDate ? (
                            format(formData.arrivalDate, "PPP", { locale: fr })
                          ) : (
                            "Sélectionnez une date"
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={formData.arrivalDate}
                          onSelect={(date) => setFormData(prev => ({ ...prev, arrivalDate: date }))}
                          initialFocus
                          fromDate={formData.departureDate || new Date()}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pricePerKg">Prix par kg (€)</Label>
                    <Input
                      id="pricePerKg"
                      name="pricePerKg"
                      type="number"
                      min="1"
                      placeholder="ex: 20"
                      value={formData.pricePerKg}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="availableKg">Kg disponibles</Label>
                    <Input
                      id="availableKg"
                      name="availableKg"
                      type="number"
                      min="1"
                      placeholder="ex: 10"
                      value={formData.availableKg}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description (facultatif)</Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Informations supplémentaires sur le voyage..."
                    value={formData.description}
                    onChange={handleInputChange}
                  />
                </div>
                
                <DialogFooter className="pt-4">
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Création en cours...
                      </>
                    ) : (
                      'Créer le voyage'
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatsCard
                title="Réservations en attente"
                value={pendingReservations.length.toString()}
                icon={<Clock className="h-4 w-4 text-blue-600" />}
                description="Nécessitent votre attention"
                color="bg-blue-50"
              />
              <StatsCard
                title="Réservations acceptées"
                value={acceptedReservations.length.toString()}
                icon={<Users className="h-4 w-4 text-green-600" />}
                description="Clients confirmés"
                color="bg-green-50"
              />
              <StatsCard
                title="Kg réservés"
                value={`${totalKg} kg`}
                icon={<Package className="h-4 w-4 text-amber-600" />}
                description="Sur l'ensemble de vos voyages"
                color="bg-amber-50"
              />
              <StatsCard
                title="Revenus"
                value={`${totalEarnings} €`}
                icon={<ArrowUp className="h-4 w-4 text-emerald-600" />}
                description="Total des réservations acceptées"
                color="bg-emerald-50"
              />
            </div>
            
            {/* Active Trips */}
            <h2 className="text-xl font-semibold mb-4">Mes voyages actifs</h2>
            <div className="mb-10">
              {activeTrips.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {activeTrips.map(trip => (
                    <TripCard key={trip.id} trip={trip} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 bg-white rounded-xl shadow-sm glass">
                  <p className="text-muted-foreground">
                    Vous n'avez pas encore créé de voyage ou tous vos voyages sont terminés
                  </p>
                  <Button 
                    onClick={() => setIsDialogOpen(true)} 
                    variant="link" 
                    className="mt-2"
                  >
                    Ajouter un voyage
                  </Button>
                </div>
              )}
            </div>
            
            {/* Reservation Tabs */}
            <h2 className="text-xl font-semibold mb-4">Gestion des réservations</h2>
            <Tabs 
              defaultValue="pending" 
              value={activeTab}
              onValueChange={setActiveTab}
              className="mb-8"
            >
              <TabsList className="mb-6">
                <TabsTrigger value="pending" className="relative">
                  En attente
                  {pendingReservations.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {pendingReservations.length}
                    </span>
                  )}
                </TabsTrigger>
                <TabsTrigger value="accepted">Acceptées</TabsTrigger>
                <TabsTrigger value="rejected">Refusées</TabsTrigger>
              </TabsList>
              
              {/* Pending Reservations Tab */}
              <TabsContent value="pending" className="space-y-6">
                {pendingReservations.length > 0 ? (
                  pendingReservations.map(reservation => (
                    <div key={reservation.id} className="relative">
                      <ReservationCard
                        reservation={reservation}
                        onAccept={() => handleAcceptReservation(reservation.id)}
                        onReject={() => handleRejectReservation(reservation.id)}
                      />
                      <div className="absolute top-4 right-4">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Supprimer cette réservation ?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Cette action est irréversible. La réservation sera définitivement supprimée
                                de votre tableau de bord.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Annuler</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => handleDeleteReservation(reservation.id, 'EN_ATTENTE')} 
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Supprimer
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 bg-white rounded-xl shadow-sm glass">
                    <p className="text-muted-foreground">
                      Aucune demande de réservation en attente
                    </p>
                  </div>
                )}
              </TabsContent>
              
              {/* Accepted Reservations Tab */}
              <TabsContent value="accepted" className="space-y-6">
                {acceptedReservations.length > 0 ? (
                  acceptedReservations.map(reservation => (
                    <div key={reservation.id} className="relative">
                      <ReservationCard reservation={reservation} />
                      <div className="absolute top-4 right-4 flex gap-2">
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="h-8 w-8 bg-orange-50 hover:bg-orange-100 text-orange-500"
                          onClick={() => handleSetPending(reservation.id, 'ACCEPTE')}
                          title="Mettre en attente"
                        >
                          <Clock className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="h-8 w-8 bg-red-50 hover:bg-red-100 text-red-500"
                          onClick={() => handleRejectReservation(reservation.id)}
                          title="Refuser"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Supprimer cette réservation ?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Cette action est irréversible. La réservation sera définitivement supprimée
                                de votre tableau de bord.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Annuler</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => handleDeleteReservation(reservation.id, 'ACCEPTE')} 
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Supprimer
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 bg-white rounded-xl shadow-sm glass">
                    <p className="text-muted-foreground">
                      Aucune réservation acceptée pour le moment
                    </p>
                  </div>
                )}
              </TabsContent>
              
              {/* Rejected Reservations Tab */}
              <TabsContent value="rejected" className="space-y-6">
                {rejectedReservations.length > 0 ? (
                  rejectedReservations.map(reservation => (
                    <div key={reservation.id} className="relative">
                      <ReservationCard reservation={reservation} />
                      <div className="absolute top-4 right-4 flex gap-2">
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="h-8 w-8 bg-orange-50 hover:bg-orange-100 text-orange-500"
                          onClick={() => handleSetPending(reservation.id, 'REFUSE')}
                          title="Mettre en attente"
                        >
                          <Clock className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="h-8 w-8 bg-green-50 hover:bg-green-100 text-green-500"
                          onClick={() => handleAcceptReservation(reservation.id)}
                          title="Accepter"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Supprimer cette réservation ?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Cette action est irréversible. La réservation sera définitivement supprimée
                                de votre tableau de bord.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Annuler</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => handleDeleteReservation(reservation.id, 'REFUSE')} 
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Supprimer
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 bg-white rounded-xl shadow-sm glass">
                    <p className="text-muted-foreground">
                      Aucune réservation refusée pour le moment
                    </p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </PageLayout>
  );
};

// Stats Card Component
interface StatsCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  description: string;
  color: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon, description, color }) => (
  <Card className="glass">
    <CardHeader className="pb-2">
      <div className="flex justify-between items-center">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={`p-2 rounded-full ${color}`}>
          {icon}
        </div>
      </div>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      <CardDescription>{description}</CardDescription>
    </CardContent>
  </Card>
);

// Trip Card Component
interface TripCardProps {
  trip: GP;
}

const TripCard: React.FC<TripCardProps> = ({ trip }) => (
  <Card className="glass">
    <CardHeader className="pb-2">
      <div className="flex justify-between items-center">
        <CardTitle>{trip.destination}</CardTitle>
        <div className="text-sm font-medium text-white px-3 py-1 rounded-full bg-primary">
          {trip.pricePerKg}€/kg
        </div>
      </div>
      <CardDescription>
        {format(new Date(trip.departureDate), 'PPP', { locale: fr })}
        {' → '}
        {format(new Date(trip.arrivalDate), 'PPP', { locale: fr })}
      </CardDescription>
    </CardHeader>
    <CardContent>
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Capacité:</span>
          <span className="font-medium">{trip.availableKg} kg</span>
        </div>
        {trip.description && (
          <p className="text-sm text-muted-foreground mt-2 border-t border-gray-100 pt-2">
            {trip.description}
          </p>
        )}
      </div>
    </CardContent>
  </Card>
);

export default DashboardPage;
