'use client';

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle, FileDown, Share2, MoreVertical } from "lucide-react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState, useEffect } from "react";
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
  const [isShareApiSupported, setIsShareApiSupported] = useState(false);
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  useEffect(() => {
    if (navigator.share && navigator.canShare) {
      setIsShareApiSupported(true);
    }
  }, []);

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
  
  const generateCsvBlob = () => {
    const monthTrips = (tripsData || []).filter(trip => getMonthName(trip.date) === selectedMonth.toLowerCase());
    
    if (monthTrips.length === 0) {
      toast({
        title: "No hay datos para exportar",
        description: `No hay viajes registrados en ${selectedMonth}.`,
        variant: "destructive"
      });
      return null;
    }

    const dataToExport = monthTrips.map(({ userId, ...t }) => ({
      Fecha: t.date,
      Cliente: t.clientName,
      Direccion: t.address,
      Material: t.material,
      "Metros Cubicos": t.cubicMeters,
      Precio: t.price
    }));

    const csv = papaparse.unparse(dataToExport);
    return new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
  };

  const handleExport = () => {
    const blob = generateCsvBlob();
    if (!blob) return;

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

  const handleShare = async () => {
    const blob = generateCsvBlob();
    if (!blob) return;

    const fileName = `viajes_${selectedMonth}.csv`;
    const file = new File([blob], fileName, { type: 'text/csv' });
    
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: `Viajes de ${selectedMonth}`,
          text: `Aquí están los viajes para ${selectedMonth}.`,
        });
      } catch (error) {
        console.error('Error al compartir:', error);
        toast({
          title: "Error al compartir",
          description: "No se pudo compartir el archivo.",
          variant: "destructive"
        });
      }
    } else {
       toast({
        title: "No se puede compartir",
        description: "Tu navegador no soporta compartir este tipo de archivo.",
        variant: "destructive"
      });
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
          <div className="flex items-center gap-2">
             <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-full sm:w-[180px]">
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
            <Dialog open={isNewTripDialogOpen} onOpenChange={setIsNewTripDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-accent hover:bg-accent/90">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  <span className="hidden sm:inline">Registrar Viaje</span>
                  <span className="inline sm:hidden">Viaje</span>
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
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                 <Button variant="ghost" size="icon" className="shrink-0">
                    <MoreVertical className="h-5 w-5" />
                    <span className="sr-only">Más acciones</span>
                  </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleExport}>
                  <FileDown className="mr-2 h-4 w-4" />
                  Exportar
                </DropdownMenuItem>
                {isShareApiSupported && (
                  <DropdownMenuItem onClick={handleShare}>
                    <Share2 className="mr-2 h-4 w-4" />
                    Compartir
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        }
      />
      <TripsTable selectedMonth={selectedMonth} />
    </>
  );
}
