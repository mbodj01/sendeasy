
import { formatEquivalent, formatPrice } from '@/lib/money';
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

interface ReservationFormProps {
  gp: GP;
  onReservationComplete: () => void;
}

const ReservationForm: React.FC<ReservationFormProps> = ({ gp, onReservationComplete }) => {
  const [kgReserved, setKgReserved] = useState<number>(1);
  const [description, setDescription] = useState<string>('');
  const [receiver, setReceiver] = useState({ nomReceveur: '', numeroReceveur: '', adresseReceveur: '' });
  const [adresseRecuperation, setAdresseRecuperation] = useState<string>('');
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
    
    if (!receiver.nomReceveur.trim() || !receiver.numeroReceveur.trim() || !receiver.adresseReceveur.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez renseigner le destinataire",
        variant: "destructive"
      });
      return;
    }
    
    if (!adresseRecuperation.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez indiquer où récupérer le colis",
        variant: "destructive"
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Créer la réservation via l'API
      await reservationService.createReservation({
        eventId: gp.id,
        kgReserved,
        description,
        ...receiver,
        adresseRecuperation: adresseRecuperation.trim()
      });
      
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
          Coût total: <span className="font-medium text-primary">{formatPrice(kgReserved * gp.pricePerKg, gp.currency)}</span> ({kgReserved} kg × {formatPrice(gp.pricePerKg, gp.currency)}/kg, {formatEquivalent(kgReserved * gp.pricePerKg, gp.currency)})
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
      
      <div className="space-y-2">
        <Label htmlFor="adresseRecuperation">Adresse de récupération du colis</Label>
        <Input
          id="adresseRecuperation"
          value={adresseRecuperation}
          onChange={(e) => setAdresseRecuperation(e.target.value)}
          placeholder="Quartier, rue, point de repère"
          maxLength={200}
        />
        <p className="text-sm text-muted-foreground">
          Si le GP accepte, il verra cette adresse et votre numéro de téléphone.
        </p>
      </div>
      
      {([
        ['nomReceveur', 'Nom du destinataire'],
        ['numeroReceveur', 'Téléphone du destinataire'],
        ['adresseReceveur', 'Adresse du destinataire'],
      ] as const).map(([field, label]) => (
        <div key={field} className="space-y-2">
          <Label htmlFor={field}>{label}</Label>
          <Input
            id={field}
            value={receiver[field]}
            onChange={(e) => setReceiver(prev => ({ ...prev, [field]: e.target.value }))}
          />
        </div>
      ))}
      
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
