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
import { useMemo } from 'react';
import { allExpenses } from '@/lib/data';
import { format } from 'date-fns';

const categoryTranslations: {[key: string]: string} = {
  "Fuel": "Combustible",
  "Maintenance": "Mantenimiento",
  "Tolls": "Peajes",
  "Other": "Otro"
}

const getMonthName = (dateStr: string) => {
  // Add timezone to prevent hydration errors
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleString('es-CO', { month: 'long', timeZone: 'UTC' });
}


export function ExpensesTable({ selectedMonth }: { selectedMonth: string }) {
  const expenses = useMemo(() => {
    return allExpenses.filter(expense => getMonthName(expense.date) === selectedMonth.toLowerCase());
  }, [selectedMonth]);

  return (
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
            {expenses.length > 0 ? expenses.map((expense) => (
              <TableRow key={expense.id}>
                <TableCell>{format(new Date(`${expense.date}T00:00:00`), 'dd/MM/yyyy')}</TableCell>
                <TableCell>
                  <Badge variant="outline">{categoryTranslations[expense.category] || expense.category}</Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell">{expense.notes || 'N/A'}</TableCell>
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
                      <DropdownMenuItem>Editar</DropdownMenuItem>
                      <DropdownMenuItem>Eliminar</DropdownMenuItem>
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
  );
}
