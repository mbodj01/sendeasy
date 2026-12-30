import { Check } from 'lucide-react';
import { ParcelStatus } from '@/types';
import { cn } from '@/lib/utils';

const STEPS: { value: ParcelStatus; label: string }[] = [
  { value: 'EN_ATTENTE_RECUPERATION', label: 'En attente de récupération' },
  { value: 'RECUPERE', label: 'Récupéré par le GP' },
  { value: 'EN_TRANSIT', label: 'En transit' },
  { value: 'ARRIVE', label: 'Arrivé à destination' },
  { value: 'LIVRE', label: 'Remis au destinataire' },
];

// Liste verticale : reste lisible sur un téléphone
const ParcelTracking = ({ status }: { status: ParcelStatus }) => {
  const current = STEPS.findIndex(s => s.value === status);
  return (
    <div className="mt-4 pt-4 border-t border-gray-100">
      <p className="text-sm font-medium mb-2">Suivi du colis</p>
      <ol className="space-y-2">
        {STEPS.map((step, i) => {
          const done = i < current || status === 'LIVRE';
          return (
            <li key={step.value} className="flex items-center gap-2 text-sm">
              <span
                className={cn(
                  'h-5 w-5 shrink-0 rounded-full border flex items-center justify-center',
                  done && 'bg-green-600 border-green-600 text-white',
                  i === current && !done && 'border-primary border-2'
                )}
              >
                {done && <Check className="h-3 w-3" />}
                {i === current && !done && <span className="h-2 w-2 rounded-full bg-primary" />}
              </span>
              <span className={cn(i > current && 'text-muted-foreground', i === current && 'font-semibold')}>
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default ParcelTracking;
