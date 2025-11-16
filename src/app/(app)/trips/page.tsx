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
import { useState, useCallback } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Trip } from "@/lib/types";
import { allTrips } from "@/lib/data";

export default function TripsPage() {
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toLocaleString('es-CO', { month: 'long' })
  );
  const [isNewTripDialogOpen, setIsNewTripDialogOpen] = useState(false);
  const [tripsData, setTripsData] = useState<Trip[]>(allTrips);
  
  const forceUpdate = useCallback(() => {
    setTripsData([...allTrips]);
  }, []);

  const handleSaveTrip = (trip: Trip) => {
    const index = allTrips.findIndex(t => t.id === trip.id);
    if (index > -1) {
      allTrips[index] = trip;
    } else {
      allTrips.unshift(trip);
    }
    forceUpdate();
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
            <Button variant="outline">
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
      <TripsTable selectedMonth={selectedMonth} onTripsUpdate={forceUpdate} tripsData={tripsData} />
    </>
  );
}
