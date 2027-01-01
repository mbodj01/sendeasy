import React, { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import PageLayout from '@/components/layout/PageLayout';
import { useAuth } from '@/context/AuthContext';
import { Reservation, GP } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, Users, Clock, Package, ArrowUp, X, Share2, Copy, Pencil } from 'lucide-react';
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { DateField } from '@/components/ui/date-field';
import { formatFcfa, formatPrice, toFcfa, Currency } from '@/lib/money';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import ReservationCard from '@/components/reservations/ReservationCard';
import { eventService } from '@/api/eventService';
import TripHistory from '@/components/dashboard/TripHistory';
import TodayPanel from '@/components/dashboard/TodayPanel';
import TripDetailsDialog from '@/components/dashboard/TripDetailsDialog';
import ManualParcelDialog from '@/components/dashboard/ManualParcelDialog';
import { tripMessage, whatsappShareUrl } from '@/lib/share';
import { reservationService } from '@/api/reservationService';

const DashboardPage = () => {
  const { user, latestNotificationId } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [pendingReservations, setPendingReservations] = useState<Reservation[]>([]);
  const [acceptedReservations, setAcceptedReservations] = useState<Reservation[]>([]);
  const [rejectedReservations, setRejectedReservations] = useState<Reservation[]>([]);
  const [activeTrips, setActiveTrips] = useState<GP[]>([]);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    lieuDepart: 'Dakar',
    destination: '',
    departureDate: undefined as Date | undefined,
    arrivalDate: undefined as Date | undefined,
    pricePerKg: '',
    currency: 'XOF' as Currency,
    availableKg: '',
    description: '',
    depotLimite: undefined as Date | undefined,
    dateRetrait: undefined as Date | undefined,
    bagagesAutorises: '',
    bagagesInterdits: ''
  });
  const [pastTrips, setPastTrips] = useState<GP[]>([]);
  // Voyage en cours de modification ; null quand on en crée un
  const [editingId, setEditingId] = useState<string | null>(null);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [parcelTripId, setParcelTripId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey(k => k + 1);
  const [activeTab, setActiveTab] = useState("pending");
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (user && user.role !== 'GP') {
    return <Navigate to="/search" replace />;
  }
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!user || !user.id) {
          console.error('User ID is undefined, cannot fetch data');
          setLoading(false);
          return;
        }

        try {
          const events = await eventService.getGPEvents(user.id);
          console.log('Fetched events from API:', events);
          
          if (Array.isArray(events)) {
            const now = new Date();
            now.setHours(0, 0, 0, 0);
            // Un voyage en transit reste affiché jusqu'à ce qu'il soit marqué arrivé
            const isActive = (event: GP) => !event.cancelled &&
              (event.tripStatus === 'EN_TRANSIT' || new Date(event.arrivalDate) >= now);
            const userActiveEvents = events.filter(event => event && isActive(event));
            setPastTrips(events.filter(event => event && !isActive(event)));
            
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
  }, [user, toast, latestNotificationId, refreshKey]);
  
  const handleAcceptReservation = async (id: string) => {
    try {
      const accepted = await reservationService.updateReservationStatus(id, { status: 'ACCEPTE' });
      
      const reservation = pendingReservations.find(r => r.id === id);
      if (reservation) {
        setPendingReservations(prev => prev.filter(r => r.id !== id));
        setAcceptedReservations(prev => [...prev, {
          ...reservation,
          status: 'ACCEPTE' as const,
          // Le contact n'est renvoyé par l'API qu'après acceptation
          expediteurPhone: accepted?.expediteurPhone,
          adresseRecuperation: accepted?.adresseRecuperation
        }]);
      }
      refresh();
      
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
  
  const handleCancelReservation = async (id: string) => {
    try {
      await reservationService.cancelReservation(id);
      setAcceptedReservations(prev => prev.filter(r => r.id !== id));
      toast({ title: "Réservation annulée", description: "Les kilos sont de nouveau disponibles" });
      refresh();
    } catch (error) {
      console.error('Error cancelling reservation:', error);
      toast({ title: "Erreur", description: "Impossible d'annuler la réservation", variant: "destructive" });
    }
  };
  
  const handlePaid = async (id: string, paid: boolean) => {
    try {
      await reservationService.updatePayment(id, paid);
      refresh();
    } catch (error) {
      console.error('Error updating payment:', error);
      toast({ title: "Erreur", description: "Impossible de mettre à jour le paiement", variant: "destructive" });
    }
  };
  
  const handleCancelTrip = async (trip: GP) => {
    if (!window.confirm(`Annuler le voyage vers ${trip.destination} ? Toutes ses réservations seront annulées et les clients prévenus.`)) return;
    try {
      await eventService.cancelEvent(trip.id);
      toast({ title: 'Voyage annulé', description: 'Les clients inscrits sont prévenus' });
      refresh();
    } catch (error) {
      toast({ title: 'Erreur', description: error instanceof Error ? error.message : "Impossible d'annuler le voyage", variant: 'destructive' });
    }
  };
  
  const handleEdit = (trip: GP) => {
    setFormData({
      lieuDepart: trip.lieuDepart || 'Dakar',
      destination: trip.destination,
      departureDate: new Date(trip.departureDate),
      arrivalDate: new Date(trip.arrivalDate),
      pricePerKg: String(trip.pricePerKg),
      currency: trip.currency || 'EUR',
      availableKg: String(trip.totalKg),
      description: trip.description || '',
      depotLimite: trip.depotLimite ? parseISO(trip.depotLimite) : undefined,
      dateRetrait: trip.dateRetrait ? parseISO(trip.dateRetrait) : undefined,
      bagagesAutorises: trip.bagagesAutorises || '',
      bagagesInterdits: trip.bagagesInterdits || ''
    });
    setEditingId(trip.id);
    setIsDialogOpen(true);
  };
  
  const emptyForm = () => ({
    lieuDepart: 'Dakar',
    destination: '',
    departureDate: undefined as Date | undefined,
    arrivalDate: undefined as Date | undefined,
    pricePerKg: '',
    currency: formData.currency,
    availableKg: '',
    description: '',
    depotLimite: undefined as Date | undefined,
    dateRetrait: undefined as Date | undefined,
    bagagesAutorises: '',
    bagagesInterdits: ''
  });
  
  // Reprend un voyage dans le formulaire ; seules les dates restent à choisir
  const handleDuplicate = (trip: GP) => {
    setEditingId(null);
    setFormData({
      lieuDepart: trip.lieuDepart || 'Dakar',
      destination: trip.destination,
      departureDate: undefined,
      arrivalDate: undefined,
      pricePerKg: String(trip.pricePerKg),
      currency: trip.currency || 'EUR',
      availableKg: String(trip.totalKg),
      description: trip.description || '',
      depotLimite: undefined,
      dateRetrait: undefined,
      bagagesAutorises: trip.bagagesAutorises || '',
      bagagesInterdits: trip.bagagesInterdits || ''
    });
    setIsDialogOpen(true);
  };
  
  const handleTripStatus = async (id: string, next: 'EN_TRANSIT' | 'ARRIVE') => {
    const question = next === 'EN_TRANSIT'
      ? 'Confirmer le départ ? Les demandes sans réponse seront refusées.'
      : "Confirmer l'arrivée ?";
    if (!window.confirm(question)) return;
    try {
      await eventService.updateTripStatus(id, next);
      toast({ title: 'Voyage mis à jour', description: 'Les expéditeurs sont notifiés' });
      refresh();
    } catch (error) {
      console.error('Error updating trip status:', error);
      toast({
        title: 'Erreur',
        description: error instanceof Error ? error.message : 'Impossible de mettre à jour le voyage',
        variant: 'destructive'
      });
    }
  };
  
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleCreateTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (
      !formData.lieuDepart ||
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
    
    if (formData.departureDate > formData.arrivalDate) {
      toast({
        title: "Erreur",
        description: "La date de départ doit être antérieure à la date d'arrivée",
        variant: "destructive"
      });
      return;
    }
    
    if (formData.depotLimite && formData.depotLimite > formData.departureDate) {
      toast({ title: "Erreur", description: "La limite de dépôt doit précéder le départ", variant: "destructive" });
      return;
    }
    if (formData.dateRetrait && formData.dateRetrait < formData.arrivalDate) {
      toast({ title: "Erreur", description: "La date de retrait doit suivre l'arrivée", variant: "destructive" });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      if (!user.name) {
        throw new Error("Nom d'utilisateur manquant. Veuillez compléter votre profil.");
      }
      
      const eventRequestData = {
        lieuDepart: formData.lieuDepart,
        destination: formData.destination,
        departureDate: format(formData.departureDate, "yyyy-MM-dd'T'HH:mm:ss"),
        arrivalDate: format(formData.arrivalDate, "yyyy-MM-dd'T'HH:mm:ss"),
        pricePerKg: Number(formData.pricePerKg),
        currency: formData.currency,
        totalKg: Number(formData.availableKg),
        description: formData.description,
        depotLimite: formData.depotLimite && format(formData.depotLimite, 'yyyy-MM-dd'),
        dateRetrait: formData.dateRetrait && format(formData.dateRetrait, 'yyyy-MM-dd'),
        bagagesAutorises: formData.bagagesAutorises,
        bagagesInterdits: formData.bagagesInterdits
      };
      
      console.log('Sending event request data:', eventRequestData);
      
      if (editingId) {
        await eventService.updateEvent(editingId, eventRequestData);
        toast({ title: 'Voyage modifié', description: 'Les clients sont prévenus si les dates, le prix ou le lieu changent' });
        setFormData(emptyForm());
        setEditingId(null);
        setIsDialogOpen(false);
        refresh();
        return;
      }
      
      const createdEvent = await eventService.createEvent(eventRequestData);
      console.log('Created event:', createdEvent);
      
      setActiveTrips(prev => [...prev, createdEvent]);
      
      toast({
        title: "Voyage créé",
        description: `Votre voyage vers ${formData.destination} a été ajouté avec succès`
      });
      
      setFormData({
        lieuDepart: 'Dakar',
        destination: '',
        departureDate: undefined,
        arrivalDate: undefined,
        pricePerKg: '',
        currency: formData.currency,
        availableKg: '',
        description: '',
        depotLimite: undefined,
        dateRetrait: undefined,
        bagagesAutorises: '',
        bagagesInterdits: ''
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
  
  const totalKg = acceptedReservations.reduce((sum, r) => sum + r.kgReserved, 0);
  const totalEarnings = acceptedReservations.reduce((sum, r) => sum + toFcfa(r.totalPrice, r.currency), 0);
  
  return (
    <PageLayout>
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Tableau de bord GP</h1>
            <p className="text-muted-foreground">
              Gérez vos voyages et demandes de réservation
            </p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            // Fermer une modification ne doit pas pré-remplir le prochain voyage
            if (!open && editingId) {
              setEditingId(null);
              setFormData(emptyForm());
            }
          }}>
            <DialogTrigger asChild>
              <Button className="mt-4 w-full md:mt-0 md:w-auto">
                <Plus className="mr-2 h-4 w-4" />
                Ajouter un voyage
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[525px] w-[calc(100%-1.5rem)] max-h-[90dvh] overflow-y-auto rounded-lg p-4 sm:p-6">
              <DialogHeader>
                <DialogTitle>{editingId ? 'Modifier le voyage' : 'Ajouter un nouveau voyage'}</DialogTitle>
                <DialogDescription>
                  Renseignez les détails de votre prochain voyage pour recevoir des demandes de colis.
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleCreateTrip} className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="lieuDepart">Lieu de départ</Label>
                  <Input
                    id="lieuDepart"
                    name="lieuDepart"
                    value={formData.lieuDepart}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="destination">Destination</Label>
                  <Input
                    id="destination"
                    name="destination"
                    placeholder="ex: Abidjan"
                    value={formData.destination}
                    onChange={handleInputChange}
                    disabled={!!editingId}
                    required
                  />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Date de départ</Label>
                    <DateField
                      value={formData.departureDate}
                      onChange={(date) => setFormData(prev => ({ ...prev, departureDate: date }))}
                      fromDate={new Date()}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Date d'arrivée</Label>
                    <DateField
                      value={formData.arrivalDate}
                      onChange={(date) => setFormData(prev => ({ ...prev, arrivalDate: date }))}
                      fromDate={formData.departureDate || new Date()}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pricePerKg">Prix par kg</Label>
                    <div className="flex gap-2">
                    <Input
                      id="pricePerKg"
                      name="pricePerKg"
                      type="number"
                      inputMode="decimal"
                      min="1"
                      placeholder={formData.currency === 'XOF' ? 'ex: 5000' : 'ex: 8'}
                      value={formData.pricePerKg}
                      onChange={handleInputChange}
                      required
                    />
                    <select
                      aria-label="Monnaie"
                      className="h-10 shrink-0 rounded-md border border-input bg-background px-2 text-base md:text-sm"
                      value={formData.currency}
                      onChange={(e) => setFormData(prev => ({ ...prev, currency: e.target.value as Currency }))}
                    >
                      <option value="XOF">FCFA</option>
                      <option value="EUR">€</option>
                    </select>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="availableKg">Kg disponibles</Label>
                    <Input
                      id="availableKg"
                      name="availableKg"
                      type="number"
                      inputMode="decimal"
                      min="1"
                      placeholder="ex: 10"
                      value={formData.availableKg}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Limite de dépôt (facultatif)</Label>
                    <DateField
                      value={formData.depotLimite}
                      onChange={(date) => setFormData(prev => ({ ...prev, depotLimite: date }))}
                      fromDate={new Date()}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Date de retrait (facultatif)</Label>
                    <DateField
                      value={formData.dateRetrait}
                      onChange={(date) => setFormData(prev => ({ ...prev, dateRetrait: date }))}
                      fromDate={formData.arrivalDate || new Date()}
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="bagagesAutorises">Bagages autorisés (facultatif)</Label>
                  <Input id="bagagesAutorises" name="bagagesAutorises" placeholder="ex: vêtements, documents"
                    value={formData.bagagesAutorises} onChange={handleInputChange} />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="bagagesInterdits">Bagages interdits (facultatif)</Label>
                  <Input id="bagagesInterdits" name="bagagesInterdits" placeholder="ex: liquides, médicaments"
                    value={formData.bagagesInterdits} onChange={handleInputChange} />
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
                      editingId ? 'Enregistrer' : 'Créer le voyage'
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
            <TodayPanel
              trips={activeTrips}
              pending={pendingReservations}
              accepted={acceptedReservations}
              onShowTrip={setDetailsId}
              onShowTab={(tab) => {
                setActiveTab(tab);
                document.getElementById('gestion')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mb-8">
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
                value={formatFcfa(totalEarnings)}
                icon={<ArrowUp className="h-4 w-4 text-emerald-600" />}
                description="Total des réservations acceptées"
                color="bg-emerald-50"
              />
            </div>
            
            <h2 className="text-xl font-semibold mb-4">Mes voyages actifs</h2>
            <div className="mb-10">
              {activeTrips.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {activeTrips.map(trip => (
                    <TripCard
                      key={trip.id}
                      trip={trip}
                      onStatusChange={handleTripStatus}
                      onDetails={setDetailsId}
                      onAddParcel={setParcelTripId}
                      onDuplicate={handleDuplicate}
                      onEdit={handleEdit}
                      onCancel={handleCancelTrip}
                    />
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
            
            <TripHistory trips={pastTrips} parcels={acceptedReservations} />
            
            <h2 id="gestion" className="text-xl font-semibold mb-4 scroll-mt-20">Gestion des réservations</h2>
            <Tabs 
              defaultValue="pending" 
              value={activeTab}
              onValueChange={setActiveTab}
              className="mb-8"
            >
              <TabsList className="mb-6 grid w-full grid-cols-3 sm:inline-grid sm:w-auto">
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
              
              <TabsContent value="pending" className="space-y-6">
                {pendingReservations.length > 0 ? (
                  pendingReservations.map(reservation => (
                    <div key={reservation.id} className="relative">
                      <ReservationCard
                        reservation={reservation}
                        onAccept={() => handleAcceptReservation(reservation.id)}
                        onReject={() => handleRejectReservation(reservation.id)}
                      />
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
              
              <TabsContent value="accepted" className="space-y-6">
                {acceptedReservations.length > 0 ? (
                  acceptedReservations.map(reservation => (
                    <div key={reservation.id} className="relative">
                      <ReservationCard reservation={reservation} onParcelChange={refresh} />
                      {reservation.status === 'ACCEPTE' &&
                        (reservation.parcelStatus || 'EN_ATTENTE_RECUPERATION') === 'EN_ATTENTE_RECUPERATION' && (
                      <div className="mt-2 flex justify-end">
                        <Button variant="outline" size="sm" onClick={() => handleCancelReservation(reservation.id)}>
                          <X className="mr-2 h-4 w-4" />
                          Annuler la réservation
                        </Button>
                      </div>
                      )}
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
              
              <TabsContent value="rejected" className="space-y-6">
                {rejectedReservations.length > 0 ? (
                  rejectedReservations.map(reservation => (
                    <div key={reservation.id} className="relative">
                      <ReservationCard reservation={reservation} />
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
        
        <TripDetailsDialog
          trip={activeTrips.find(t => t.id === detailsId) || null}
          parcels={acceptedReservations.filter(r => r.eventId === detailsId)}
          pendingCount={pendingReservations.filter(r => r.eventId === detailsId).length}
          onClose={() => setDetailsId(null)}
          onPaid={handlePaid}
          onAddParcel={(trip) => { setDetailsId(null); setParcelTripId(trip.id); }}
        />
        <ManualParcelDialog
          trip={activeTrips.find(t => t.id === parcelTripId) || null}
          onClose={() => setParcelTripId(null)}
          onAdded={refresh}
        />
      </div>
    </PageLayout>
  );
};

interface StatsCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  description: string;
  color: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon, description, color }) => (
  <Card className="glass">
    <CardHeader className="p-4 pb-2 md:p-6 md:pb-2">
      <div className="flex justify-between items-center gap-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={`p-2 rounded-full ${color}`}>
          {icon}
        </div>
      </div>
    </CardHeader>
    <CardContent className="p-4 pt-0 md:p-6 md:pt-0">
      <div className="text-2xl font-bold">{value}</div>
      <CardDescription>{description}</CardDescription>
    </CardContent>
  </Card>
);

interface TripCardProps {
  trip: GP;
  onStatusChange: (id: string, next: 'EN_TRANSIT' | 'ARRIVE') => void;
  onDetails: (id: string) => void;
  onAddParcel: (id: string) => void;
  onDuplicate: (trip: GP) => void;
  onEdit: (trip: GP) => void;
  onCancel: (trip: GP) => void;
}

const TripCard: React.FC<TripCardProps> = ({ trip, onStatusChange, onDetails, onAddParcel, onDuplicate, onEdit, onCancel }) => (
  <Card className="glass">
    <CardHeader className="pb-2">
      <div className="flex justify-between items-center">
        <CardTitle className="min-w-0 break-words">{trip.destination}</CardTitle>
        <div className="shrink-0 text-sm font-medium text-white px-3 py-1 rounded-full bg-primary">
          {formatPrice(trip.pricePerKg, trip.currency)}/kg
        </div>
      </div>
      <CardDescription>
        <span className="block font-medium text-foreground">{trip.lieuDepart || 'Dakar'} → {trip.destination}</span>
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
        <div className="grid grid-cols-2 gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onDetails(trip.id)}>
            <Package className="mr-2 h-4 w-4" />Voir les colis
          </Button>
          <Button variant="outline" size="sm" disabled={!!trip.tripStatus} onClick={() => onAddParcel(trip.id)}>
            <Plus className="mr-2 h-4 w-4" />Colis
          </Button>
          {!trip.tripStatus && (
            <Button asChild size="sm">
              <a href={whatsappShareUrl(tripMessage(trip))} target="_blank" rel="noopener noreferrer">
                <Share2 className="mr-2 h-4 w-4" />Partager
              </a>
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => onDuplicate(trip)}>
            <Copy className="mr-2 h-4 w-4" />Dupliquer
          </Button>
        </div>
        {!trip.tripStatus && (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" onClick={() => onEdit(trip)}>
              <Pencil className="mr-2 h-4 w-4" />Modifier
            </Button>
            <Button variant="outline" size="sm" className="text-destructive" onClick={() => onCancel(trip)}>
              <X className="mr-2 h-4 w-4" />Annuler
            </Button>
          </div>
        )}
        {trip.tripStatus === 'ARRIVE' ? (
          <p className="pt-2 text-center text-sm font-medium text-green-700">Arrivé à destination</p>
        ) : (
          <Button
            className="w-full mt-2"
            variant={trip.tripStatus ? 'default' : 'outline'}
            onClick={() => onStatusChange(trip.id, trip.tripStatus ? 'ARRIVE' : 'EN_TRANSIT')}
          >
            {trip.tripStatus ? 'Marquer arrivé' : 'Marquer en transit'}
          </Button>
        )}
      </div>
    </CardContent>
  </Card>
);

export default DashboardPage;
