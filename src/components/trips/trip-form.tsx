'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import type { VoiceEntryForTripDetailsOutput } from '@/ai/flows/voice-entry-trip-details';
import { VoiceEntryModal } from '../voice-entry-modal';

export function TripForm() {
  const { toast } = useToast();
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    console.log('Trip logged:', data);

    toast({
      title: 'Viaje Registrado',
      description: 'Su viaje ha sido guardado exitosamente.',
      variant: 'default',
    });
    // Here you would typically close the dialog after submission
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
          <Label htmlFor="clientName">Nombre del Cliente</Label>
          <Input id="clientName" name="clientName" placeholder="Constructora XYZ" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="address">Dirección</Label>
          <Input id="address" name="address" placeholder="Av. Siempreviva 742" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="material">Material / Trabajo</Label>
          <Input id="material" name="material" placeholder="Arena" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="cubes">Metros Cúbicos (m³)</Label>
            <Input id="cubes" name="cubes" type="number" step="0.1" placeholder="12" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="price">Precio (BOB)</Label>
            <Input id="price" name="price" type="number" step="0.01" placeholder="350" />
          </div>
        </div>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 pt-4">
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
