'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import type { VoiceEntryForTripDetailsOutput } from '@/ai/flows/voice-entry-trip-details';
import { VoiceEntryModal } from '../voice-entry-modal';
import type { Trip } from '@/lib/types';
import { format } from 'date-fns';
import { useUser } from '@/firebase';

export function TripForm({ trip, onSave, onCancel }: { trip?: Trip | null, onSave: (trip: Omit<Trip, 'id'> | Trip) => void, onCancel: () => void }) {
  const { toast } = useToast();
  const { user } = useUser();
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  
  const getInitialDate = () => {
    if (trip?.date) {
      // Handles both 'yyyy-MM-dd' and ISO with time
      const datePart = trip.date.split('T')[0];
      // new Date('2023-11-20') can be off by one day due to timezone.
      // new Date(year, monthIndex, day) is safer.
      const [year, month, day] = datePart.split('-').map(Number);
      return format(new Date(year, month - 1, day), 'yyyy-MM-dd');
    }
    return format(new Date(), 'yyyy-MM-dd');
  };

  const [date, setDate] = useState(getInitialDate());

  useEffect(() => {
    setDate(getInitialDate());
  }, [trip]);


  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) {
      toast({ title: "Error", description: "Debes iniciar sesión para registrar un viaje.", variant: "destructive"});
      return;
    }

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    
    const newTrip = {
      ...trip,
      id: trip?.id || new Date().getTime().toString(),
      date: data.date as string,
      clientName: data.clientName as string,
      address: data.address as string,
      material: data.material as string,
      cubicMeters: Number(data.cubicMeters),
      price: Number(data.price),
      userId: user.uid,
    }

    onSave(newTrip);

    toast({
      title: trip ? 'Viaje Actualizado' : 'Viaje Registrado',
      description: 'Su viaje ha sido guardado exitosamente.',
      variant: 'default',
    });
    onCancel();
  };

  const handleVoiceData = (data: VoiceEntryForTripDetailsOutput) => {
    const form = document.getElementById('trip-form') as HTMLFormElement;
    if (form) {
      (form.elements.namedItem('clientName') as HTMLInputElement).value = data.clientName;
      (form.elements.namedItem('address') as HTMLInputElement).value = data.address;
      (form.elements.namedItem('material') as HTMLInputElement).value = data.material;
      (form.elements.namedItem('cubicMeters') as HTMLInputElement).value = data.cubes.toString();
      (form.elements.namedItem('price') as HTMLInputElement).value = data.price.toString();
    }
  };

  return (
    <>
      <form id="trip-form" onSubmit={handleSubmit} className="grid gap-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="date">Fecha</Label>
          <Input id="date" name="date" type="date" value={date} onChange={e => setDate(e.target.value)} required/>
        </div>
        <div className="space-y-2">
          <Label htmlFor="clientName">Nombre del Cliente</Label>
          <Input id="clientName" name="clientName" placeholder="Constructora XYZ" defaultValue={trip?.clientName} required/>
        </div>
        <div className="space-y-2">
          <Label htmlFor="address">Dirección</Label>
          <Input id="address" name="address" placeholder="Av. Siempreviva 742" defaultValue={trip?.address} required/>
        </div>
        <div className="space-y-2">
          <Label htmlFor="material">Material / Trabajo</Label>
          <Input id="material" name="material" placeholder="Arena" defaultValue={trip?.material} required/>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="cubicMeters">Metros Cúbicos (m³)</Label>
            <Input id="cubicMeters" name="cubicMeters" type="number" step="0.1" placeholder="12" defaultValue={trip?.cubicMeters} required/>
          </div>
          <div className="space-y-2">
            <Label htmlFor="price">Precio (BOB)</Label>
            <Input id="price" name="price" type="number" step="0.01" placeholder="350" defaultValue={trip?.price} required/>
          </div>
        </div>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 pt-4">
           <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>
           <Button type="button" variant="outline" onClick={() => setIsVoiceModalOpen(true)}>
            Usar Entrada de Voz
          </Button>
          <Button type="submit">Guardar Viaje</Button>
        </div>
      </form>
      <VoiceEntryModal
        isOpen={isVoiceModalOpen}
        setIsOpen={setIsVoiceModalOpen}
        entryType="trip"
        onDataExtracted={handleVoiceData}
      />
    </>
  );
}
