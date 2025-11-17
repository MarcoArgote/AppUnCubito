'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { Trip, Expense } from '@/lib/types';
import { ScrollArea } from '../ui/scroll-area';
import { useMemo } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';


const getMonthName = (dateStr: string) => {
  const date = new Date(`${dateStr}T00:00:00Z`);
  return date.toLocaleString('es-CO', { month: 'long', timeZone: 'UTC' });
}

export function RecentTransactions({ selectedMonth }: { selectedMonth: string }) {

  const { user } = useUser();
  const firestore = useFirestore();

  const tripsCollection = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, `users/${user.uid}/trips`);
  }, [firestore, user]);
  const { data: allTrips, isLoading: isLoadingTrips } = useCollection<Trip>(tripsCollection);

  const expensesCollection = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, `users/${user.uid}/expenses`);
  }, [firestore, user]);
  const { data: allExpenses, isLoading: isLoadingExpenses } = useCollection<Expense>(expensesCollection);


  const recentTrips = useMemo(() => {
    return (allTrips || []).filter(trip => getMonthName(trip.date) === selectedMonth.toLowerCase());
  }, [selectedMonth, allTrips]);

  const recentExpenses = useMemo(() => {
    return (allExpenses || []).filter(expense => getMonthName(expense.date) === selectedMonth.toLowerCase());
  }, [selectedMonth, allExpenses]);


  return (
    <Card>
      <CardHeader>
        <CardTitle>Actividad Reciente</CardTitle>
        <CardDescription>
          Vistazo a los viajes y gastos de {selectedMonth.charAt(0).toUpperCase() + selectedMonth.slice(1)}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[350px]">
          <h3 className="mb-4 text-sm font-semibold text-primary">Viajes Recientes</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead className="text-right">Monto</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingTrips ? (
                <TableRow><TableCell colSpan={2} className="text-center">Cargando...</TableCell></TableRow>
              ) : recentTrips.length > 0 ? recentTrips.map((trip, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <div className="font-medium">{trip.clientName}</div>
                    <div className="text-sm text-muted-foreground">{trip.material}</div>
                  </TableCell>
                  <TableCell className="text-right">
                    {trip.price.toLocaleString('es-BO', { style: 'currency', currency: 'BOB' })}
                  </TableCell>
                </TableRow>
              )) : <TableRow><TableCell colSpan={2} className="text-center text-muted-foreground">No hay viajes este mes.</TableCell></TableRow>}
            </TableBody>
          </Table>

          <h3 className="my-4 pt-4 border-t text-sm font-semibold text-accent">Gastos Recientes</h3>
           <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Categoría</TableHead>
                <TableHead className="text-right">Monto</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingExpenses ? (
                <TableRow><TableCell colSpan={2} className="text-center">Cargando...</TableCell></TableRow>
              ) : recentExpenses.length > 0 ? recentExpenses.map((expense, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <div className="font-medium">{expense.category}</div>
                     {expense.description && <div className="text-sm text-muted-foreground">{expense.description}</div>}
                  </TableCell>
                  <TableCell className="text-right">
                    - {expense.amount.toLocaleString('es-BO', { style: 'currency', currency: 'BOB' })}
                  </TableCell>
                </TableRow>
              )) : <TableRow><TableCell colSpan={2} className="text-center text-muted-foreground">No hay gastos este mes.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
