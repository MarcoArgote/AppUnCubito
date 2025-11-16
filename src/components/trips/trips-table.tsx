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
import { allTrips } from '@/lib/data';
import { format } from 'date-fns';

const getMonthName = (dateStr: string) => {
  // Add timezone to prevent hydration errors
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleString('es-CO', { month: 'long', timeZone: 'UTC' });
}

export function TripsTable({ selectedMonth }: { selectedMonth: string }) {
  const trips = useMemo(() => {
    return allTrips.filter(trip => getMonthName(trip.date) === selectedMonth.toLowerCase());
  }, [selectedMonth]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Historial de Viajes</CardTitle>
        <CardDescription>Un registro de sus viajes para {selectedMonth.charAt(0).toUpperCase() + selectedMonth.slice(1)}.</CardDescription>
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
            {trips.length > 0 ? trips.map((trip) => (
              <TableRow key={trip.id}>
                <TableCell>{format(new Date(`${trip.date}T00:00:00`), 'dd/MM/yyyy')}</TableCell>
                <TableCell className="font-medium">{trip.clientName}</TableCell>
                <TableCell className="hidden md:table-cell">
                    <Badge variant="secondary">{trip.material}</Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell text-right">{trip.cubes}</TableCell>
                <TableCell className="text-right">{trip.price.toLocaleString('es-BO', { style: 'currency', currency: 'BOB' })}</TableCell>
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
                <TableCell colSpan={6} className="text-center h-24">
                  No hay viajes para este mes.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
