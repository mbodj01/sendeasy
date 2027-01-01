
import { toFcfa } from '@/lib/money';
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import PageLayout from '@/components/layout/PageLayout';
import { useAuth } from '@/context/AuthContext';
import SearchForm from '@/components/search/SearchForm';
import GPCard from '@/components/search/GPCard';
import DestinationAlerts from '@/components/search/DestinationAlerts';
import { GP } from '@/types';
import { Loader2 } from 'lucide-react';
import { eventService } from '@/api/eventService';
import { useToast } from '@/hooks/use-toast';

const SearchPage = () => {
  const { user } = useAuth();
  const [gps, setGps] = useState<GP[]>([]);
  const [filteredGps, setFilteredGps] = useState<GP[]>([]);
  const [loading, setLoading] = useState(true);
  const [searched, setSearched] = useState(false);
  const { toast } = useToast();

  // useEffect pour charger les événements au chargement de la page
  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const events = (await eventService.getEvents()).filter(e => !e.tripStatus && !e.cancelled);
        setGps(events);
        setFilteredGps(events);
      } catch (error) {
        console.error('Error fetching events:', error);
        toast({
          title: "Erreur",
          description: "Impossible de charger les voyages. Veuillez réessayer plus tard.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchEvents();
    }
  }, [user, toast]);

  const handleSearch = async (filters: {
    destination: string;
    date?: Date;
    minAvailableKg?: number;
    maxPricePerKg?: number;
  }) => {
    setLoading(true);
    setSearched(true);
    
    try {
      // Récupérer les événements filtrés par destination depuis l'API
      let filteredEvents = (await eventService.getEvents(filters.destination)).filter(e => !e.tripStatus && !e.cancelled);
      
      // Filtres supplémentaires côté client
      if (filters.date) {
        filteredEvents = filteredEvents.filter(event => {
          const eventDate = new Date(event.departureDate);
          const filterDate = filters.date as Date;
          
          return (
            eventDate.getFullYear() === filterDate.getFullYear() &&
            eventDate.getMonth() === filterDate.getMonth() &&
            eventDate.getDate() === filterDate.getDate()
          );
        });
      }
      
      if (filters.minAvailableKg !== undefined) {
        filteredEvents = filteredEvents.filter(event => 
          event.availableKg >= (filters.minAvailableKg as number)
        );
      }
      
      if (filters.maxPricePerKg !== undefined) {
        filteredEvents = filteredEvents.filter(event => 
          toFcfa(event.pricePerKg, event.currency) <= (filters.maxPricePerKg as number)
        );
      }
      
      setFilteredGps(filteredEvents);
    } catch (error) {
      console.error('Error searching events:', error);
      toast({
        title: "Erreur",
        description: "Impossible de rechercher des voyages. Veuillez réessayer plus tard.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Redirect if not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <PageLayout>
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto mb-8">
          <h1 className="text-3xl font-bold mb-6">Rechercher un GP</h1>
          <SearchForm onSearch={handleSearch} />
          {user && <DestinationAlerts />}
        </div>
        
        <div className="max-w-4xl mx-auto">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : searched && filteredGps.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium mb-2">Aucun résultat trouvé</h3>
              <p className="text-muted-foreground">
                Essayez de modifier vos critères de recherche.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredGps.map((gp) => (
                <GPCard key={gp.id} gp={gp} />
              ))}
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
};

export default SearchPage;
