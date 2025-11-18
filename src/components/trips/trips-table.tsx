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
import { useUser, useFirestore, useCollection, useMemoFirebase, setDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';

const getMonthName = (dateStr: string) => {
    const date = new Date(`${dateStr}T00:00:00Z`);
    return date.toLocaleString('es-CO', { month: 'long', timeZone: 'UTC' });
}

export function TripsTable({ selectedMonth }: { selectedMonth: string }) {
  const { user } = useUser();
  const firestore = useFirestore();
  
  const tripsCollection = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, `users/${user.uid}/trips`);
  }, [firestore, user]);

  const { data: tripsData, isLoading } = useCollection<Trip>(tripsCollection);

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const { toast } = useToast();

  const trips = useMemo(() => {
    if (!tripsData) return [];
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
    if (selectedTrip && user) {
      const tripRef = doc(firestore, `users/${user.uid}/trips/${selectedTrip.id}`);
      deleteDocumentNonBlocking(tripRef);
      setIsDeleteDialogOpen(false);
      setSelectedTrip(null);
      toast({
        title: "Viaje Eliminado",
        description: "El viaje ha sido eliminado exitosamente.",
      });
    }
  };

  const handleSave = (trip: Trip) => {
    if(user) {
      const tripRef = doc(firestore, `users/${user.uid}/trips/${trip.id}`);
      setDocumentNonBlocking(tripRef, trip, { merge: true });
    }
    setIsEditDialogOpen(false);
  };

  const formatDate = (dateString: string) => {
    // The date is stored as 'YYYY-MM-DD'. We need to parse it correctly,
    // assuming UTC to avoid timezone shifts.
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return format(date, 'dd/MM/yy', { locale: es });
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Historial de Viajes</CardTitle>
          <CardDescription>Un registro de sus viajes para {selectedMonth.charAt(0).toUpperCase() + selectedMonth.slice(1)}.</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Mobile View */}
          <div className="md:hidden">
             {isLoading ? (
                <div className="text-center p-4">Cargando...</div>
              ) : trips.length > 0 ? (
                <div className="space-y-4">
                {trips.map((trip) => (
                  <div key={trip.id} className="border rounded-lg p-4 space-y-3">
                     <div className="flex justify-between items-start">
                        <div>
                           <div className="font-medium text-lg">{trip.clientName}</div>
                           <div className="text-sm text-muted-foreground">{formatDate(trip.date)}</div>
                        </div>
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
                     </div>
                     <div className="text-sm border-t border-dashed pt-3 space-y-2">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Dirección:</span>
                            <span className="font-medium text-right text-wrap">{trip.address}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Material:</span>
                             <Badge variant="secondary">{trip.material}</Badge>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Volumen:</span>
                            <span className="font-medium">{trip.cubicMeters} m³</span>
                        </div>
                     </div>
                     <div className="text-right font-bold text-lg text-primary pt-3 border-t">
                        {trip.price.toLocaleString('es-BO', { style: 'currency', currency: 'BOB' })}
                     </div>
                  </div>
                ))}
                </div>
              ) : (
                <div className="text-center p-4 text-muted-foreground">No hay viajes para este mes.</div>
              )}
          </div>
          
          {/* Desktop View */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Dirección</TableHead>
                  <TableHead>Material</TableHead>
                  <TableHead className="text-right">m³</TableHead>
                  <TableHead className="text-right">Precio</TableHead>
                  <TableHead>
                    <span className="sr-only">Acciones</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center h-24">
                      Cargando...
                    </TableCell>
                  </TableRow>
                ) : trips.length > 0 ? trips.map((trip) => (
                  <TableRow key={trip.id}>
                    <TableCell>{formatDate(trip.date)}</TableCell>
                    <TableCell className="font-medium">{trip.clientName}</TableCell>
                    <TableCell>{trip.address}</TableCell>
                    <TableCell>
                        <Badge variant="secondary">{trip.material}</Badge>
                    </TableCell>
                    <TableCell className="text-right">{trip.cubicMeters}</TableCell>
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
                    <TableCell colSpan={7} className="text-center h-24">
                      No hay viajes para este mes.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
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
