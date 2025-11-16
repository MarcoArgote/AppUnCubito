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
import type { Trip } from '@/lib/types';

const trips: Trip[] = [
  { id: '1', clientName: "Constructora XYZ", address: "Av. Siempreviva 742", material: "Arena", cubes: 12, price: 350, date: "2023-10-26" },
  { id: '2', clientName: "Obras Civiles SAS", address: "Calle Falsa 123", material: "Grava", cubes: 10, price: 300, date: "2023-10-26" },
  { id: '3', clientName: "Constructora XYZ", address: "Av. Siempreviva 742", material: "Cemento", cubes: 8, price: 500, date: "2023-10-25" },
  { id: '4', clientName: "Pedro Pérez", address: "Finca La Esperanza", material: "Tierra Negra", cubes: 15, price: 450, date: "2023-10-24" },
  { id: '5', clientName: "Obras Civiles SAS", address: "Calle Falsa 123", material: "Grava", cubes: 10, price: 300, date: "2023-10-23" },
];

export function TripsTable() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Historial de Viajes</CardTitle>
        <CardDescription>Un registro completo de sus viajes.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead className="hidden md:table-cell">Material</TableHead>
              <TableHead className="hidden md:table-cell text-right">Metros Cúbicos (m³)</TableHead>
              <TableHead className="text-right">Precio</TableHead>
              <TableHead>
                <span className="sr-only">Acciones</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {trips.map((trip) => (
              <TableRow key={trip.id}>
                <TableCell>{new Date(trip.date).toLocaleDateString()}</TableCell>
                <TableCell className="font-medium">{trip.clientName}</TableCell>
                <TableCell className="hidden md:table-cell">
                    <Badge variant="secondary">{trip.material}</Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell text-right">{trip.cubes}</TableCell>
                <TableCell className="text-right">{trip.price.toLocaleString('es-CO', { style: 'currency', currency: 'COP' })}</TableCell>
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
