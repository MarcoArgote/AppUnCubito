'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useMemo } from 'react';

const monthlyData = {
  octubre: [
    { name: 'Sem 1', income: 4000, expenses: 2400 },
    { name: 'Sem 2', income: 3000, expenses: 1398 },
    { name: 'Sem 3', income: 9800, expenses: 2000 },
    { name: 'Sem 4', income: 3908, expenses: 2780 },
  ],
  noviembre: [
    { name: 'Sem 1', income: 4500, expenses: 2300 },
    { name: 'Sem 2', income: 3200, expenses: 1500 },
    { name: 'Sem 3', income: 8800, expenses: 2100 },
    { name: 'Sem 4', income: 4200, expenses: 3100 },
  ],
  diciembre: [
    { name: 'Sem 1', income: 5000, expenses: 2800 },
    { name: 'Sem 2', income: 3500, expenses: 1800 },
    { name: 'Sem 3', income: 10500, expenses: 2400 },
    { name: 'Sem 4', income: 4800, expenses: 3500 },
  ],
};


export function OverviewChart({ selectedMonth }: { selectedMonth: string }) {
  const data = useMemo(() => {
    const monthKey = selectedMonth.toLowerCase() as keyof typeof monthlyData;
    return monthlyData[monthKey] || [];
  }, [selectedMonth]);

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
