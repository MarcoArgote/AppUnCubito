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
import { Badge } from '@/components/ui/badge';
import type { Trip, Expense } from '@/lib/types';
import { ScrollArea } from '../ui/scroll-area';

const recentTrips: Omit<Trip, 'id'>[] = [
    { clientName: "Constructora XYZ", address: "Av. Siempreviva 742", material: "Arena", cubes: 12, price: 350, date: "2023-10-26" },
    { clientName: "Obras Civiles SAS", address: "Calle Falsa 123", material: "Grava", cubes: 10, price: 300, date: "2023-10-26" },
    { clientName: "Constructora XYZ", address: "Av. Siempreviva 742", material: "Cemento", cubes: 8, price: 500, date: "2023-10-25" },
];

const recentExpenses: Omit<Expense, 'id'>[] = [
    { category: "Combustible", amount: 150, date: "2023-10-26" },
    { category: "Mantenimiento", amount: 300, date: "2023-10-25", notes: "Cambio de aceite" },
    { category: "Peajes", amount: 25, date: "2023-10-24" },
];

export function RecentTransactions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Actividad Reciente</CardTitle>
        <CardDescription>Un vistazo rápido a sus últimos viajes y gastos.</CardDescription>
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
              {recentTrips.map((trip, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <div className="font-medium">{trip.clientName}</div>
                    <div className="text-sm text-muted-foreground">{trip.material}</div>
                  </TableCell>
                  <TableCell className="text-right">
                    {trip.price.toLocaleString('es-CO', { style: 'currency', currency: 'COP' })}
                  </TableCell>
                </TableRow>
              ))}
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
              {recentExpenses.map((expense, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <div className="font-medium">{expense.category}</div>
                     {expense.notes && <div className="text-sm text-muted-foreground">{expense.notes}</div>}
                  </TableCell>
                  <TableCell className="text-right">
                    - {expense.amount.toLocaleString('es-CO', { style: 'currency', currency: 'COP' })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
