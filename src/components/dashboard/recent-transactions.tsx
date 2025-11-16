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
import { allTrips, allExpenses } from '@/lib/data';

const getMonthName = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleString('es-CO', { month: 'long' });
}

export function RecentTransactions({ selectedMonth }: { selectedMonth: string }) {

  const recentTrips = useMemo(() => {
    return allTrips.filter(trip => getMonthName(trip.date) === selectedMonth.toLowerCase());
  }, [selectedMonth]);

  const recentExpenses = useMemo(() => {
    return allExpenses.filter(expense => getMonthName(expense.date) === selectedMonth.toLowerCase());
  }, [selectedMonth]);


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
              {recentTrips.length > 0 ? recentTrips.map((trip, index) => (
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
              {recentExpenses.length > 0 ? recentExpenses.map((expense, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <div className="font-medium">{expense.category}</div>
                     {expense.notes && <div className="text-sm text-muted-foreground">{expense.notes}</div>}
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
