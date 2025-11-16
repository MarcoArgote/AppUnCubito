'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import type { VoiceEntryExpenseDetailsOutput } from '@/ai/flows/voice-entry-expense-details';
import { VoiceEntryModal } from '../voice-entry-modal';

export function ExpenseForm() {
  const { toast } = useToast();
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  
  // Need to manage select value for programmatic update
  const [category, setCategory] = useState<string | undefined>();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    console.log('Expense logged:', data);

    toast({
      title: 'Gasto Registrado',
      description: 'Su gasto ha sido guardado exitosamente.',
    });
    // Close dialog
  };
  
  const handleVoiceData = (data: VoiceEntryExpenseDetailsOutput) => {
    const form = document.getElementById('expense-form') as HTMLFormElement;
    if (form) {
      (form.elements.namedItem('amount') as HTMLInputElement).value = data.amount.toString();
      (form.elements.namedItem('notes') as HTMLTextAreaElement).value = data.notes || '';
      // Capitalize category for matching SelectItem value
      const formattedCategory = data.category.charAt(0).toUpperCase() + data.category.slice(1);
      setCategory(formattedCategory);
    }
  };


  return (
    <>
      <form id="expense-form" onSubmit={handleSubmit} className="grid gap-4 py-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Monto (BOB)</Label>
            <Input id="amount" name="amount" type="number" step="0.01" placeholder="150.00" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Categoría</Label>
            <Select name="category" value={category} onValueChange={setCategory}>
              <SelectTrigger id="category">
                <SelectValue placeholder="Seleccione una categoría" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Fuel">Combustible</SelectItem>
                <SelectItem value="Maintenance">Mantenimiento</SelectItem>
                <SelectItem value="Tolls">Peajes</SelectItem>
                <SelectItem value="Other">Otro</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="notes">Notas</Label>
          <Textarea id="notes" name="notes" placeholder="Notas opcionales sobre el gasto" />
        </div>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 pt-4">
          <Button type="button" variant="outline" onClick={() => setIsVoiceModalOpen(true)}>
            Usar Entrada de Voz
          </Button>
          <Button type="submit">Guardar Gasto</Button>
        </div>
      </form>
       <VoiceEntryModal
        isOpen={isVoiceModalOpen}
        setIsOpen={setIsVoiceModalOpen}
        entryType="expense"
        onDataExtracted={handleVoiceData}
      />
    </>
  );
}
