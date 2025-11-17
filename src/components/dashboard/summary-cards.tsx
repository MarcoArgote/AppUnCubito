'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Truck, Wallet } from "lucide-react";
import { useMemo } from 'react';
import type { Trip, Expense } from '@/lib/types';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

const getMonthName = (dateStr: string) => {
  const date = new Date(`${dateStr}T00:00:00Z`);
  return date.toLocaleString('es-CO', { month: 'long', timeZone: 'UTC' });
}

export function SummaryCards({ selectedMonth }: { selectedMonth: string }) {
  const { user } = useUser();
  const firestore = useFirestore();

  const tripsCollection = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, `users/${user.uid}/trips`);
  }, [firestore, user]);
  const { data: allTrips } = useCollection<Trip>(tripsCollection);

  const expensesCollection = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, `users/${user.uid}/expenses`);
  }, [firestore, user]);
  const { data: allExpenses } = useCollection<Expense>(expensesCollection);


  const { totalIncome, totalExpenses, totalTrips, netBalance } = useMemo(() => {
    const filteredTrips = (allTrips || []).filter(trip => getMonthName(trip.date) === selectedMonth.toLowerCase());
    const filteredExpenses = (allExpenses || []).filter(expense => getMonthName(expense.date) === selectedMonth.toLowerCase());

    const totalIncome = filteredTrips.reduce((sum, trip) => sum + trip.price, 0);
    const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const totalTrips = filteredTrips.length;
    const netBalance = totalIncome - totalExpenses;
    
    return { totalIncome, totalExpenses, totalTrips, netBalance };
  }, [selectedMonth, allTrips, allExpenses]);


  const summaries = [
    {
      title: "Ingresos Totales",
      amount: totalIncome.toLocaleString('es-BO', { style: 'currency', currency: 'BOB' }),
      description: `en ${selectedMonth}`,
      icon: DollarSign,
    },
    {
      title: "Gastos Totales",
      amount: totalExpenses.toLocaleString('es-BO', { style: 'currency', currency: 'BOB' }),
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
      amount: netBalance.toLocaleString('es-BO', { style: 'currency', currency: 'BOB' }),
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
