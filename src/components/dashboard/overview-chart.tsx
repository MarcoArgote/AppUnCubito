'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useMemo } from 'react';
import type { Trip, Expense } from '@/lib/types';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { getWeeksInMonth, startOfMonth, getWeek } from 'date-fns';

const getMonthName = (dateStr: string) => {
  const date = new Date(`${dateStr}T00:00:00Z`);
  return date.toLocaleString('es-CO', { month: 'long', timeZone: 'UTC' });
};

const getMonthNumber = (monthName: string) => {
  const months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  return months.indexOf(monthName.toLowerCase());
};

export function OverviewChart({ selectedMonth }: { selectedMonth: string }) {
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
  
  const data = useMemo(() => {
    const monthKey = selectedMonth.toLowerCase();
    const currentYear = new Date().getFullYear();
    const monthNumber = getMonthNumber(monthKey);
    
    if (monthNumber === -1) return [];

    const monthDate = new Date(currentYear, monthNumber, 1);
    const numWeeks = getWeeksInMonth(monthDate);
    const firstDayOfMonth = startOfMonth(monthDate);
    // The week number for the first day of the month, according to ISO 8601.
    // Weeks start on Monday.
    const firstWeekOfMonth = getWeek(firstDayOfMonth, { weekStartsOn: 1 });

    const weeklyData = Array.from({ length: numWeeks }, (_, i) => ({
      name: `Sem ${i + 1}`,
      income: 0,
      expenses: 0,
    }));
    
    (allTrips || []).forEach(trip => {
      const tripDate = new Date(`${trip.date}T00:00:00Z`);
      if (getMonthName(trip.date) === monthKey) {
        const weekOfYear = getWeek(tripDate, { weekStartsOn: 1 });
        const weekIndex = weekOfYear - firstWeekOfMonth;
        if (weekIndex >= 0 && weekIndex < numWeeks) {
          weeklyData[weekIndex].income += trip.price;
        }
      }
    });

    (allExpenses || []).forEach(expense => {
      const expenseDate = new Date(`${expense.date}T00:00:00Z`);
      if (getMonthName(expense.date) === monthKey) {
        const weekOfYear = getWeek(expenseDate, { weekStartsOn: 1 });
        const weekIndex = weekOfYear - firstWeekOfMonth;
        if (weekIndex >= 0 && weekIndex < numWeeks) {
          weeklyData[weekIndex].expenses += expense.amount;
        }
      }
    });

    return weeklyData;
  }, [selectedMonth, allTrips, allExpenses]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resumen Mensual</CardTitle>
        <CardDescription>
          Ingresos vs. Gastos para {selectedMonth.charAt(0).toUpperCase() + selectedMonth.slice(1)}.
        </CardDescription>
      </CardHeader>
      <CardContent className="pl-2">
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={data}>
            <XAxis
              dataKey="name"
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `Bs ${value}`}
            />
            <Tooltip
              cursor={{ fill: 'hsl(var(--muted))' }}
              contentStyle={{
                background: 'hsl(var(--background))',
                borderRadius: 'var(--radius)',
                border: '1px solid hsl(var(--border))',
              }}
            />
            <Bar dataKey="income" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Ingresos" />
            <Bar dataKey="expenses" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} name="Gastos" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
