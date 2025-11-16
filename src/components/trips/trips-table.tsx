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
import { allTrips } from '@/lib/data';
import { format } from 'date-fns';
import type { Trip } from '@/lib/types';
import { TripForm } from './trip-form';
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

const getMonthName = (dateStr: string) => {
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleString('es-CO', { month: 'long', timeZone: 'UTC' });
}

export function TripsTable({ selectedMonth, onTripsUpdate, tripsData }: { selectedMonth: string, onTripsUpdate: () => void, tripsData: Trip[] }) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const { toast } = useToast();

  const trips = useMemo(() => {
    return tripsData.filter(trip => getMonthName(trip.date) === selectedMonth.toLowerCase());
  }, [selectedMonth, tripsData]);

  const handleEdit = (trip: Trip) => {
    setSelectedTrip(trip);
    setIsEditDialogOpen(true);
  };

  const handleDelete = (trip: Trip) => {
    setSelectedTrip(trip);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (selectedTrip) {
      const index = allTrips.findIndex(t => t.id === selectedTrip.id);
      if (index > -1) {
        allTrips.splice(index, 1);
      }
      onTripsUpdate();
      setIsDeleteDialogOpen(false);
      setSelectedTrip(null);
      toast({
        title: "Viaje Eliminado",
        description: "El viaje ha sido eliminado exitosamente.",
      });
    }
  };

  const handleSave = (trip: Trip) => {
    const index = allTrips.findIndex(t => t.id === trip.id);
    if (index > -1) {
      allTrips[index] = trip;
    }
    onTripsUpdate();
  };

  return (
    <>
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
                        <DropdownMenuItem onClick={() => handleEdit(trip)}>Editar</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(trip)}>Eliminar</DropdownMenuItem>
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
      
      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Editar Viaje</DialogTitle>
            <DialogDescription>
              Actualice los detalles del viaje. Haga clic en guardar cuando haya terminado.
            </DialogDescription>
          </DialogHeader>
          <TripForm
            trip={selectedTrip}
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
              Esta acción no se puede deshacer. Esto eliminará permanentemente el viaje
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
