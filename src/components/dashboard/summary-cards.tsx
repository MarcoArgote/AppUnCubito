'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Truck, Wallet } from "lucide-react";
import { useMemo } from 'react';
import { allTrips, allExpenses } from '@/lib/data';

const getMonthName = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleString('es-CO', { month: 'long' });
}

export function SummaryCards({ selectedMonth }: { selectedMonth: string }) {

  const { totalIncome, totalExpenses, totalTrips, netBalance } = useMemo(() => {
    const filteredTrips = allTrips.filter(trip => getMonthName(trip.date) === selectedMonth.toLowerCase());
    const filteredExpenses = allExpenses.filter(expense => getMonthName(expense.date) === selectedMonth.toLowerCase());

    const totalIncome = filteredTrips.reduce((sum, trip) => sum + trip.price, 0);
    const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const totalTrips = filteredTrips.length;
    const netBalance = totalIncome - totalExpenses;
    
    return { totalIncome, totalExpenses, totalTrips, netBalance };
  }, [selectedMonth]);


  const summaries = [
    {
      title: "Ingresos Totales",
      amount: totalIncome.toLocaleString('es-CO', { style: 'currency', currency: 'COP' }),
      description: `en ${selectedMonth}`,
      icon: DollarSign,
    },
    {
      title: "Gastos Totales",
      amount: totalExpenses.toLocaleString('es-CO', { style: 'currency', currency: 'COP' }),
      description: `en ${selectedMonth}`,
      icon: Wallet,
    },
    {
      title: "Viajes Totales",
      amount: totalTrips.toString(),
      description: `en ${selectedMonth}`,
      icon: Truck,
    },
    {
      title: "Saldo Neto",
      amount: netBalance.toLocaleString('es-CO', { style: 'currency', currency: 'COP' }),
      description: `en ${selectedMonth}`,
      icon: DollarSign,
      isAccent: true,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {summaries.map((summary) => (
        <Card key={summary.title} className={summary.isAccent ? "bg-primary text-primary-foreground" : ""}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{summary.title}</CardTitle>
            <summary.icon className={`h-4 w-4 ${summary.isAccent ? "text-primary-foreground" : "text-muted-foreground"}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.amount}</div>
            <p className={`text-xs ${summary.isAccent ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{summary.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
