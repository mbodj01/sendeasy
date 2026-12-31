
import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface SearchFormProps {
  onSearch: (filters: {
    destination: string;
    date?: Date;
    minAvailableKg?: number;
    maxPricePerKg?: number;
  }) => void;
}

const popularDestinations = [
  'Abidjan', 'Dakar', 'Conakry', 'Lomé', 'Bamako', 
  'Cotonou', 'Ouagadougou', 'Libreville', 'Douala', 'Yaoundé'
];

const SearchForm: React.FC<SearchFormProps> = ({ onSearch }) => {
  const [destination, setDestination] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [showCalendar, setShowCalendar] = useState(false);
  const [minKg, setMinKg] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const filters = {
      destination,
      date: selectedDate,
      minAvailableKg: minKg ? parseInt(minKg) : undefined,
      maxPricePerKg: maxPrice ? parseInt(maxPrice) : undefined
    };
    
    onSearch(filters);
  };

  const handleDestinationSelect = (value: string) => {
    setDestination(value);
  };

  return (
    <div className="w-full bg-white rounded-xl shadow-sm p-6 glass">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Destination */}
            <div className="space-y-2">
              <label htmlFor="destination" className="text-sm font-medium">
                Destination
              </label>
              <div className="relative">
                <Select
                  value={destination}
                  onValueChange={handleDestinationSelect}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez une destination" />
                  </SelectTrigger>
                  <SelectContent>
                    {popularDestinations.map((dest) => (
                      <SelectItem key={dest} value={dest}>
                        {dest}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Date */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Date de départ</label>
              <Popover open={showCalendar} onOpenChange={setShowCalendar}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !selectedDate && "text-muted-foreground"
                    )}
                  >
                    {selectedDate ? (
                      format(selectedDate, "PPP", { locale: fr })
                    ) : (
                      "Sélectionnez une date"
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => {
                      setSelectedDate(date);
                      setShowCalendar(false);
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Search Button */}
            <div className="space-y-2">
              <label className="text-sm font-medium opacity-0">Rechercher</label>
              <Button type="submit" className="w-full">
                <Search className="mr-2 h-4 w-4" />
                Rechercher
              </Button>
            </div>
          </div>

          {/* Advanced Filters */}
          <div className="pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground"
              onClick={() => setShowAdvanced(!showAdvanced)}
            >
              {showAdvanced ? 'Masquer les filtres avancés' : 'Afficher les filtres avancés'}
            </Button>
          </div>

          {showAdvanced && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 animate-fade-in">
              <div className="space-y-2">
                <label htmlFor="minKg" className="text-sm font-medium">
                  Kg minimum disponible
                </label>
                <Input
                  id="minKg"
                  type="number"
                  min="0"
                  placeholder="Minimum kg"
                  value={minKg}
                  onChange={(e) => setMinKg(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="maxPrice" className="text-sm font-medium">
                  Prix maximum par kg (FCFA)
                </label>
                <Input
                  id="maxPrice"
                  type="number"
                  min="1"
                  placeholder="Prix maximum"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

export default SearchForm;
