
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { GP } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { reservationService } from '@/api/reservationService';
import { notificationService } from '@/api/notificationService';

interface ReservationFormProps {
  gp: GP;
  onReservationComplete: () => void;
}

const ReservationForm: React.FC<ReservationFormProps> = ({ gp, onReservationComplete }) => {
  const [kgReserved, setKgReserved] = useState<number>(1);
  const [description, setDescription] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Erreur",
        description: "Vous devez être connecté pour effectuer une réservation",
        variant: "destructive"
      });
      navigate('/login');
      return;
    }
    
    if (kgReserved <= 0 || kgReserved > gp.availableKg) {
      toast({
        title: "Erreur",
        description: `Veuillez sélectionner entre 1 et ${gp.availableKg} kg`,
        variant: "destructive"
      });
      return;
    }
    
    if (!description.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez fournir une description de vos bagages",
        variant: "destructive"
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Créer la réservation via l'API
      const reservation = await reservationService.createReservation({
        eventId: gp.id,
        expediteurId: user.id,
        kgReserved,
        description
      });
      
      // Envoyer une notification au GP
      if (gp.userId) {
        await notificationService.sendNotification({
          userId: gp.userId,
          title: "Nouvelle demande de réservation",
          message: `${user.firstName} ${user.lastName} a fait une demande de réservation pour votre voyage vers ${gp.destination}.`
        });
      }
      
      toast({
        title: "Réservation effectuée",
        description: "Votre demande de réservation a été envoyée au GP",
      });
      
      onReservationComplete();
    } catch (error) {
      console.error('Error creating reservation:', error);
      toast({
        title: "Erreur",
        description: "Une erreur s'est produite lors de la réservation",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="kg">Nombre de kilos à réserver ({kgReserved} kg)</Label>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">1 kg</span>
          <Slider
            id="kg"
            value={[kgReserved]}
            min={1}
            max={gp.availableKg}
            step={1}
            onValueChange={(value) => setKgReserved(value[0])}
          />
          <span className="text-sm text-muted-foreground">{gp.availableKg} kg</span>
        </div>
        <p className="text-sm text-muted-foreground">
          Coût total: <span className="font-medium text-primary">{kgReserved * gp.pricePerKg}€</span> ({kgReserved} kg × {gp.pricePerKg}€/kg)
        </p>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="description">Description des bagages</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Décrivez vos bagages (type, dimensions, contenu...)"
          className="min-h-[120px]"
        />
      </div>
      
      <div className="pt-2">
        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Traitement en cours...
            </>
          ) : (
            'Confirmer la réservation'
          )}
        </Button>
      </div>
    </form>
  );
};

export default ReservationForm;
