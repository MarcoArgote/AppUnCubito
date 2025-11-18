'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { Expense } from '@/lib/types';
import { ExpenseForm } from './expense-form';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useCollection, useMemoFirebase, setDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';


const categoryTranslations: {[key: string]: string} = {
  "Fuel": "Combustible",
  "Maintenance": "Mantenimiento",
  "Tolls": "Peajes",
  "Other": "Otro"
}

const getMonthName = (dateStr: string) => {
  const date = new Date(`${dateStr}T00:00:00Z`);
  return date.toLocaleString('es-CO', { month: 'long', timeZone: 'UTC' });
}

export function ExpensesTable({ selectedMonth }: { selectedMonth: string }) {
  const { user } = useUser();
  const firestore = useFirestore();

  const expensesCollection = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, `users/${user.uid}/expenses`);
  }, [firestore, user]);
  
  const { data: expensesData, isLoading } = useCollection<Expense>(expensesCollection);

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const { toast } = useToast();

  const expenses = useMemo(() => {
    if(!expensesData) return [];
    return expensesData.filter(expense => getMonthName(expense.date) === selectedMonth.toLowerCase());
  }, [selectedMonth, expensesData]);

  const handleEdit = (expense: Expense) => {
    setSelectedExpense(expense);
    setIsEditDialogOpen(true);
  };

  const handleDelete = (expense: Expense) => {
    setSelectedExpense(expense);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (selectedExpense && user) {
      const expenseRef = doc(firestore, `users/${user.uid}/expenses/${selectedExpense.id}`);
      deleteDocumentNonBlocking(expenseRef);
      setIsDeleteDialogOpen(false);
      setSelectedExpense(null);
      toast({
        title: "Gasto Eliminado",
        description: "El gasto ha sido eliminado exitosamente.",
      });
    }
  };

  const handleSave = (expense: Expense) => {
    if(user) {
      const expenseRef = doc(firestore, `users/${user.uid}/expenses/${expense.id}`);
      setDocumentNonBlocking(expenseRef, expense, { merge: true });
    }
    setIsEditDialogOpen(false);
  };
  
  const formatDate = (dateString: string) => {
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return format(date, 'dd/MM/yy', { locale: es });
  };


  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Historial de Gastos</CardTitle>
          <CardDescription>Un registro de sus gastos para {selectedMonth.charAt(0).toUpperCase() + selectedMonth.slice(1)}.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead className="hidden md:table-cell">Notas</TableHead>
                <TableHead className="text-right">Monto</TableHead>
                <TableHead>
                  <span className="sr-only">Acciones</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24">
                    Cargando...
                  </TableCell>
                </TableRow>
              ) : expenses.length > 0 ? expenses.map((expense) => (
                <TableRow key={expense.id}>
                  <TableCell>{formatDate(expense.date)}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{categoryTranslations[expense.category] || expense.category}</Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{expense.description || 'N/A'}</TableCell>
                  <TableCell className="text-right">{expense.amount.toLocaleString('es-BO', { style: 'currency', currency: 'BOB' })}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Alternar menú</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleEdit(expense)}>Editar</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(expense)}>Eliminar</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24">
                    No hay gastos para este mes.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Editar Gasto</DialogTitle>
            <DialogDescription>
              Actualice los detalles del gasto. Haga clic en guardar cuando haya terminado.
            </DialogDescription>
          </DialogHeader>
          <ExpenseForm
            expense={selectedExpense}
            onSave={handleSave}
            onCancel={() => setIsEditDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Está seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Esto eliminará permanentemente el gasto
              de sus registros.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
