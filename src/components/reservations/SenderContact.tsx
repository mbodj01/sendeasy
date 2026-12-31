import React from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';

// wa.me exige l'indicatif du pays : sans lui, seuls les mobiles sénégalais sont reconnus
const whatsappNumber = (phone: string): string | null => {
  const value = phone.replace(/[^\d+]/g, '');
  if (value.startsWith('+')) return value.slice(1);
  if (value.startsWith('00')) return value.slice(2);
  if (/^7\d{8}$/.test(value)) return `221${value}`;
  if (/^2217\d{8}$/.test(value)) return value;
  return null;
};

interface SenderContactProps {
  name?: string;
  phone: string;
  address?: string;
}

const SenderContact: React.FC<SenderContactProps> = ({ name, phone, address }) => {
  const whatsapp = whatsappNumber(phone);

  return (
    <div className="mt-4 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
      <p className="font-medium mb-1">Récupération du colis</p>
      <p>{name} · {phone}</p>
      <p className="text-muted-foreground">{address || 'Adresse non renseignée'}</p>
      <div className="mt-3 flex gap-2">
        <Button asChild size="sm" className="flex-1">
          <a href={`tel:${phone.replace(/\s/g, '')}`}>
            <Phone className="mr-2 h-4 w-4" />
            Appeler
          </a>
        </Button>
        {whatsapp && (
          <Button asChild size="sm" variant="outline" className="flex-1">
            <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="mr-2 h-4 w-4" />
              WhatsApp
            </a>
          </Button>
        )}
      </div>
    </div>
  );
};

export default SenderContact;
