'use client';

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle, FileDown } from "lucide-react";
import { TripsTable } from "@/components/trips/trips-table";
import { TripForm } from "@/components/trips/trip-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Trip } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import papaparse from "papaparse";
import { useUser, useFirestore, useCollection, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';

const getMonthName = (dateStr: string) => {
    const date = new Date(`${dateStr}T00:00:00Z`);
    return date.toLocaleString('es-CO', { month: 'long', timeZone: 'UTC' });
}

export default function TripsPage() {
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toLocaleString('es-CO', { month: 'long' })
  );
  const [isNewTripDialogOpen, setIsNewTripDialogOpen] = useState(false);
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const tripsCollection = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, `users/${user.uid}/trips`);
  }, [firestore, user]);

  const { data: tripsData } = useCollection<Trip>(tripsCollection);

  const handleSaveTrip = (trip: Trip) => {
    if(user) {
        const tripRef = doc(firestore, `users/${user.uid}/trips/${trip.id}`);
        setDocumentNonBlocking(tripRef, trip, { merge: false });
    }
    setIsNewTripDialogOpen(false);
  };
  
  const handleExport = () => {
    const monthTrips = (tripsData || []).filter(trip => getMonthName(trip.date) === selectedMonth.toLowerCase());
    
    if (monthTrips.length === 0) {
      toast({
        title: "No hay datos para exportar",
        description: `No hay viajes registrados en ${selectedMonth}.`,
        variant: "destructive"
      });
      return;
    }

    const dataToExport = monthTrips.map(t => ({
      ID: t.id,
      Fecha: t.date,
      Cliente: t.clientName,
      Direccion: t.address,
      Material: t.material,
      "Metros Cubicos": t.cubicMeters,
      Precio: t.price
    }));

    const csv = papaparse.unparse(dataToExport);
    const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `viajes_${selectedMonth}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const months = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
  ];
  
  return (
    <>
      <PageHeader 
        title="Viajes"
        description="Registre y administre todos sus viajes completados."
        actions={
          <div className="flex gap-2">
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Seleccione un mes" />
                </SelectTrigger>
                <SelectContent>
                  {months.map(month => (
                    <SelectItem key={month} value={month}>
                      {month.charAt(0).toUpperCase() + month.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            <Button variant="outline" onClick={handleExport}>
              <FileDown className="mr-2 h-4 w-4" />
              Exportar
            </Button>
            <Dialog open={isNewTripDialogOpen} onOpenChange={setIsNewTripDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-accent hover:bg-accent/90">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Registrar Viaje
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Registrar un Nuevo Viaje</DialogTitle>
                  <DialogDescription>
                    Complete los detalles del viaje. Haga clic en guardar cuando haya terminado.
                  </DialogDescription>
                </DialogHeader>
                <TripForm onSave={handleSaveTrip} onCancel={() => setIsNewTripDialogOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>
        }
      />
      <TripsTable selectedMonth={selectedMonth} />
    </>
  );
}
