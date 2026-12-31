import { useState } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface DateFieldProps {
  value: Date | undefined;
  onChange: (date: Date) => void;
  fromDate?: Date;
}

// Bouton + calendrier qui se referme dès qu'une date est choisie
export const DateField = ({ value, onChange, fromDate }: DateFieldProps) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className={cn('w-full justify-start text-left font-normal', !value && 'text-muted-foreground')}
        >
          {value ? format(value, 'PPP', { locale: fr }) : 'Sélectionnez une date'}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          locale={fr}
          selected={value}
          fromDate={fromDate}
          initialFocus
          onSelect={(date) => {
            // Recliquer sur la date choisie la conserve
            if (date) onChange(date);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
};
