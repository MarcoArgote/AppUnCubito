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

export default function TripsPage() {
  return (
    <>
      <PageHeader 
        title="Viajes"
        description="Registre y administre todos sus viajes completados."
        actions={
          <div className="flex gap-2">
            <Button variant="outline">
              <FileDown className="mr-2 h-4 w-4" />
              Exportar
            </Button>
            <Dialog>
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
                <TripForm />
              </DialogContent>
            </Dialog>
          </div>
        }
      />
      <TripsTable />
    </>
  );
}
