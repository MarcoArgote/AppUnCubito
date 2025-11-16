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
import type { Expense } from '@/lib/types';

const expenses: Expense[] = [
    { id: '1', category: "Fuel", amount: 150, date: "2023-10-26" },
    { id: '2', category: "Maintenance", amount: 300, date: "2023-10-25", notes: "Cambio de aceite" },
    { id: '3', category: "Tolls", amount: 25, date: "2023-10-24" },
    { id: '4', category: "Fuel", amount: 145, date: "2023-10-23" },
    { id: '5', category: "Other", amount: 75, date: "2023-10-22", notes: "Tarifa de parqueo" },
];

const categoryTranslations: {[key: string]: string} = {
  "Fuel": "Combustible",
  "Maintenance": "Mantenimiento",
  "Tolls": "Peajes",
  "Other": "Otro"
}

export function ExpensesTable() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Historial de Gastos</CardTitle>
        <CardDescription>Un registro completo de sus gastos.</CardDescription>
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
            {expenses.map((expense) => (
              <TableRow key={expense.id}>
                <TableCell>{new Date(expense.date).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge variant="outline">{categoryTranslations[expense.category] || expense.category}</Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell">{expense.notes || 'N/A'}</TableCell>
                <TableCell className="text-right">{expense.amount.toLocaleString('es-CO', { style: 'currency', currency: 'COP' })}</TableCell>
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
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
