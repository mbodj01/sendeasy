
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import PageLayout from '@/components/layout/PageLayout';
import { useAuth } from '@/context/AuthContext';
import SearchForm from '@/components/search/SearchForm';
import GPCard from '@/components/search/GPCard';
import { mockGPs } from '@/data/mockData';
import { GP } from '@/types';
import { Loader2 } from 'lucide-react';

const SearchPage = () => {
  const { user } = useAuth();
  const [gps, setGps] = useState<GP[]>([]);
  const [filteredGps, setFilteredGps] = useState<GP[]>([]);
  const [loading, setLoading] = useState(true);
  const [searched, setSearched] = useState(false);

  // Redirect if not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  useEffect(() => {
    // Simulate API call with delay
    const fetchGPs = () => {
      setLoading(true);
      setTimeout(() => {
        setGps(mockGPs);
        setFilteredGps(mockGPs);
        setLoading(false);
      }, 1000);
    };

    fetchGPs();
  }, []);

  const handleSearch = (filters: {
    destination: string;
    date?: Date;
    minAvailableKg?: number;
    maxPricePerKg?: number;
  }) => {
    setLoading(true);
    setSearched(true);
    
    // Filter GPs based on search criteria
    const filtered = gps.filter((gp) => {
      // Filter by destination (required)
      if (filters.destination && gp.destination !== filters.destination) {
        return false;
      }
      
      // Filter by date (optional)
      if (filters.date) {
        const gpDate = new Date(
          gp.departureDate.getFullYear(),
          gp.departureDate.getMonth(),
          gp.departureDate.getDate()
        );
        const filterDate = new Date(
          filters.date.getFullYear(),
          filters.date.getMonth(),
          filters.date.getDate()
        );
        
        if (gpDate.getTime() !== filterDate.getTime()) {
          return false;
        }
      }
      
      // Filter by minimum available kg (optional)
      if (
        filters.minAvailableKg !== undefined &&
        gp.availableKg < filters.minAvailableKg
      ) {
        return false;
      }
      
      // Filter by maximum price per kg (optional)
      if (
        filters.maxPricePerKg !== undefined &&
        gp.pricePerKg > filters.maxPricePerKg
      ) {
        return false;
      }
      
      return true;
    });
    
    // Simulate delay
    setTimeout(() => {
      setFilteredGps(filtered);
      setLoading(false);
    }, 800);
  };

  return (
    <PageLayout>
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto mb-8">
          <h1 className="text-3xl font-bold mb-6">Rechercher un GP</h1>
          <SearchForm onSearch={handleSearch} />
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
