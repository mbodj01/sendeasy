import React, { useState } from 'react';
import { Camera, Image as ImageIcon, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { reservationService } from '@/api/reservationService';
import { whatsappShareUrl } from '@/lib/share';
import { Reservation } from '@/types';

// Réduit la photo avant l'envoi : quelques Mo deviennent environ 150 Ko
const compress = async (file: File) => {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.7);
  } finally {
    URL.revokeObjectURL(url);
  }
};

interface Props {
  reservation: Reservation;
  canUpload: boolean;
  onChange?: () => void;
}

const ParcelExtras: React.FC<Props> = ({ reservation, canUpload, onChange }) => {
  const { toast } = useToast();
  const [photo, setPhoto] = useState<string | null>(null);
  const [hasPhoto, setHasPhoto] = useState(reservation.hasPhoto);
  const [saving, setSaving] = useState(false);
  const { trackingToken } = reservation;

  const fail = (error: unknown) => toast({
    title: 'Erreur',
    description: error instanceof Error ? error.message : 'Action impossible',
    variant: 'destructive',
  });

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setSaving(true);
    try {
      const image = await compress(file);
      await reservationService.savePhoto(reservation.id, image);
      setPhoto(image);
      setHasPhoto(true);
      toast({ title: 'Photo enregistrée' });
      onChange?.();
    } catch (error) {
      fail(error);
    } finally {
      setSaving(false);
    }
  };

  const show = async () => {
    try {
      setPhoto((await reservationService.getPhoto(reservation.id)).image);
    } catch (error) {
      fail(error);
    }
  };

  if (!canUpload && !hasPhoto && !trackingToken) return null;

  return (
    <div className="mt-4 space-y-2">
      <div className="flex flex-wrap gap-2">
        {canUpload && (
          <Button asChild size="sm" variant="outline">
            <label className={saving ? 'pointer-events-none opacity-50' : 'cursor-pointer'}>
              <Camera className="mr-2 h-4 w-4" />
              {hasPhoto ? 'Reprendre la photo' : 'Photo du colis'}
              <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={upload} />
            </label>
          </Button>
        )}
        {hasPhoto && !photo && (
          <Button size="sm" variant="outline" onClick={show}>
            <ImageIcon className="mr-2 h-4 w-4" />Voir la photo
          </Button>
        )}
        {trackingToken && (
          <Button asChild size="sm" variant="outline">
            <a target="_blank" rel="noopener noreferrer"
              href={whatsappShareUrl(`Suivez votre colis vers ${reservation.destination} : ${window.location.origin}/suivi/${trackingToken}`)}>
              <Send className="mr-2 h-4 w-4" />Lien de suivi
            </a>
          </Button>
        )}
      </div>
      {photo && <img src={photo} alt="Colis à la récupération" className="max-h-64 rounded-lg border" />}
    </div>
  );
};

export default ParcelExtras;
