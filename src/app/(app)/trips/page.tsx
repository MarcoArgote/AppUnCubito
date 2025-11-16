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
        title="Trips"
        description="Log and manage all your completed trips."
        actions={
          <div className="flex gap-2">
            <Button variant="outline">
              <FileDown className="mr-2 h-4 w-4" />
              Export
            </Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-accent hover:bg-accent/90">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Log Trip
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Log a New Trip</DialogTitle>
                  <DialogDescription>
                    Fill in the details of the trip. Click save when you're done.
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
