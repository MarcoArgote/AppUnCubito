'use client';

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle, FileDown } from "lucide-react";
import { ExpensesTable } from "@/components/expenses/expenses-table";
import { ExpenseForm } from "@/components/expenses/expense-form";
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
import type { Expense } from "@/lib/types";
import { allExpenses } from "@/lib/data";

export default function ExpensesPage() {
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toLocaleString('es-CO', { month: 'long' })
  );
  const [isNewExpenseDialogOpen, setIsNewExpenseDialogOpen] = useState(false);
  const [expensesData, setExpensesData] = useState<Expense[]>(allExpenses);

  const forceUpdate = useCallback(() => {
    setExpensesData([...allExpenses]);
  }, []);

  const handleSaveExpense = (expense: Expense) => {
    const index = allExpenses.findIndex(e => e.id === expense.id);
    if (index > -1) {
      allExpenses[index] = expense;
    } else {
      allExpenses.unshift(expense);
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
        title="Gastos"
        description="Realice un seguimiento de sus gastos para comprender su rentabilidad."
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
            <Dialog open={isNewExpenseDialogOpen} onOpenChange={setIsNewExpenseDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-accent hover:bg-accent/90">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Registrar Gasto
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Registrar un Nuevo Gasto</DialogTitle>
                  <DialogDescription>
                    Complete los detalles del gasto. Haga clic en guardar cuando haya terminado.
                  </DialogDescription>
                </DialogHeader>
                <ExpenseForm onSave={handleSaveExpense} onCancel={() => setIsNewExpenseDialogOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>
        }
      />
      <ExpensesTable selectedMonth={selectedMonth} onExpensesUpdate={forceUpdate} expensesData={expensesData} />
    </>
  );
}
