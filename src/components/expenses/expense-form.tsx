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
import { useEffect, useState } from 'react';
import type { VoiceEntryExpenseDetailsOutput } from '@/ai/flows/voice-entry-expense-details';
import { VoiceEntryModal } from '../voice-entry-modal';
import type { Expense } from '@/lib/types';
import { format } from 'date-fns';
import { useUser } from '@/firebase';
import { DatePicker } from '../ui/date-picker';

export function ExpenseForm({ expense, onSave, onCancel }: { expense?: Expense | null, onSave: (expense: Omit<Expense, 'id'> | Expense) => void, onCancel: () => void }) {
  const { toast } = useToast();
  const { user } = useUser();
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [category, setCategory] = useState<string | undefined>(expense?.category);
  
  const getInitialDate = () => {
    if (expense?.date) {
      const datePart = expense.date.split('T')[0];
      const [year, month, day] = datePart.split('-').map(Number);
      return new Date(year, month - 1, day);
    }
    return new Date();
  };

  const [date, setDate] = useState<Date | undefined>(getInitialDate());

  useEffect(() => {
    if (expense) {
      setCategory(expense.category);
      setDate(getInitialDate());
    } else {
      setCategory(undefined);
      setDate(new Date());
    }
  }, [expense]);


  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
     if (!user) {
      toast({ title: "Error", description: "Debes iniciar sesión para registrar un gasto.", variant: "destructive"});
      return;
    }
    if (!date) {
      toast({ title: "Error", description: "Por favor, seleccione una fecha.", variant: "destructive"});
      return;
    }

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    
    const newExpense: Expense = {
        id: expense?.id || new Date().getTime().toString(),
        date: format(date, 'yyyy-MM-dd'),
        category: data.category as 'Fuel' | 'Maintenance' | 'Tolls' | 'Other',
        amount: Number(data.amount),
        description: data.description as string,
        userId: user.uid,
    }

    onSave(newExpense);

    toast({
      title: expense ? 'Gasto Actualizado' : 'Gasto Registrado',
      description: 'El gasto ha sido guardado exitosamente.',
    });
    onCancel(); // Close dialog
  };
  
  const handleVoiceData = (data: VoiceEntryExpenseDetailsOutput) => {
    const form = document.getElementById('expense-form') as HTMLFormElement;
    if (form) {
      (form.elements.namedItem('amount') as HTMLInputElement).value = data.amount.toString();
      (form.elements.namedItem('description') as HTMLTextAreaElement).value = data.notes || '';
      const formattedCategory = data.category.charAt(0).toUpperCase() + data.category.slice(1);
      setCategory(formattedCategory);
    }
  };


  return (
    <>
      <form id="expense-form" onSubmit={handleSubmit} className="grid gap-4 py-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="date">Fecha</Label>
            <DatePicker date={date} setDate={setDate} />
          </div>
           <div className="space-y-2">
            <Label htmlFor="category">Categoría</Label>
            <Select name="category" value={category} onValueChange={setCategory} defaultValue={expense?.category} required>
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
           <Label htmlFor="amount">Monto (BOB)</Label>
           <Input id="amount" name="amount" type="number" step="0.01" placeholder="150.00" defaultValue={expense?.amount} required/>
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">Notas</Label>
          <Textarea id="description" name="description" placeholder="Notas opcionales sobre el gasto" defaultValue={expense?.description} />
        </div>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 pt-4">
           <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>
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
