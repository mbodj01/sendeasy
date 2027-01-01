import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { reservationService } from '@/api/reservationService';
import { GP } from '@/types';

const FIELDS = [
  ['senderName', 'Nom du client', true, 'text'],
  ['senderPhone', 'Téléphone du client', true, 'tel'],
  ['kgReserved', 'Nombre de kg', true, 'number'],
  ['description', 'Contenu du colis', false, 'text'],
  ['adresseRecuperation', 'Adresse de récupération', false, 'text'],
  ['nomReceveur', 'Nom du destinataire', false, 'text'],
  ['numeroReceveur', 'Téléphone du destinataire', false, 'tel'],
] as const;

interface Props {
  trip: GP | null;
  onClose: () => void;
  onAdded: () => void;
}

const ManualParcelDialog: React.FC<Props> = ({ trip, onClose, onAdded }) => {
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  if (!trip) return null;

  const close = () => {
    setValues({});
    onClose();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const kgReserved = Number(values.kgReserved);
    if (!values.senderName?.trim() || !values.senderPhone?.trim() || !(kgReserved > 0) || kgReserved > trip.availableKg) {
      toast({ title: 'Erreur', description: `Indiquez le nom, le téléphone et un poids de ${trip.availableKg} kg au plus`, variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      await reservationService.addManualParcel({ ...values, eventId: trip.id, kgReserved });
      toast({ title: 'Colis ajouté', description: `${values.senderName} - ${kgReserved} kg` });
      close();
      onAdded();
    } catch (error) {
      toast({ title: 'Erreur', description: error instanceof Error ? error.message : "Impossible d'ajouter le colis", variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={open => !open && close()}>
      <DialogContent className="sm:max-w-[425px] w-[calc(100%-1.5rem)] max-h-[90dvh] overflow-y-auto rounded-lg p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>Ajouter un colis</DialogTitle>
          <DialogDescription>
            Pour un client qui vous a contacté directement. {trip.destination} : {trip.availableKg} kg libres.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          {FIELDS.map(([name, label, required, type]) => (
            <div key={name} className="space-y-1">
              <Label htmlFor={`manual-${name}`}>{label}{required ? '' : ' (facultatif)'}</Label>
              <Input
                id={`manual-${name}`}
                type={type}
                inputMode={type === 'number' ? 'decimal' : undefined}
                step={type === 'number' ? 'any' : undefined}
                required={required}
                value={values[name] || ''}
                onChange={e => setValues(prev => ({ ...prev, [name]: e.target.value }))}
              />
            </div>
          ))}
          <Button type="submit" className="w-full" disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Ajouter le colis
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ManualParcelDialog;
