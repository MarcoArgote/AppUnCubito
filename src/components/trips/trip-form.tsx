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


export function TripForm({ trip, onSave, onCancel }: { trip?: Trip | null, onSave: (trip: Omit<Trip, 'id'> | Trip) => void, onCancel: () => void }) {
  const { toast } = useToast();
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [date, setDate] = useState(trip?.date ? format(new Date(`${trip.date}T00:00:00`), 'yyyy-MM-dd') : new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (trip) {
      setDate(format(new Date(`${trip.date}T00:00:00`), 'yyyy-MM-dd'));
    } else {
      setDate(new Date().toISOString().split('T')[0]);
    }
  }, [trip]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    
    const newTrip = {
      ...trip,
      id: trip?.id || new Date().toISOString(),
      date: data.date as string,
      clientName: data.clientName as string,
      address: data.address as string,
      material: data.material as string,
      cubes: Number(data.cubes),
      price: Number(data.price),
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
      (form.elements.namedItem('cubes') as HTMLInputElement).value = data.cubes.toString();
      (form.elements.namedItem('price') as HTMLInputElement).value = data.price.toString();
    }
  };

  return (
    <>
      <form id="trip-form" onSubmit={handleSubmit} className="grid gap-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="date">Fecha</Label>
          <Input id="date" name="date" type="date" value={date} onChange={e => setDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="clientName">Nombre del Cliente</Label>
          <Input id="clientName" name="clientName" placeholder="Constructora XYZ" defaultValue={trip?.clientName} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="address">Dirección</Label>
          <Input id="address" name="address" placeholder="Av. Siempreviva 742" defaultValue={trip?.address} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="material">Material / Trabajo</Label>
          <Input id="material" name="material" placeholder="Arena" defaultValue={trip?.material} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="cubes">Metros Cúbicos (m³)</Label>
            <Input id="cubes" name="cubes" type="number" step="0.1" placeholder="12" defaultValue={trip?.cubes} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="price">Precio (BOB)</Label>
            <Input id="price" name="price" type="number" step="0.01" placeholder="350" defaultValue={trip?.price} />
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
