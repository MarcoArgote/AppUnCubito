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
    { category: "Fuel", amount: 150, date: "2023-10-26" },
    { category: "Maintenance", amount: 300, date: "2023-10-25", notes: "Oil change" },
    { category: "Tolls", amount: 25, date: "2023-10-24" },
];

export function RecentTransactions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>A quick look at your latest trips and expenses.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[350px]">
          <h3 className="mb-4 text-sm font-semibold text-primary">Recent Trips</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead className="text-right">Amount</TableHead>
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
                    {trip.price.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <h3 className="my-4 pt-4 border-t text-sm font-semibold text-accent">Recent Expenses</h3>
           <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Amount</TableHead>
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
                    - {expense.amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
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
