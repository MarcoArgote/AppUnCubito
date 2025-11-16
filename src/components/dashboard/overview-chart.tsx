'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const data = [
  { name: 'Lun', income: 4000, expenses: 2400 },
  { name: 'Mar', income: 3000, expenses: 1398 },
  { name: 'Mié', income: 2000, expenses: 9800 },
  { name: 'Jue', income: 2780, expenses: 3908 },
  { name: 'Vie', income: 1890, expenses: 4800 },
  { name: 'Sáb', income: 2390, expenses: 3800 },
  { name: 'Dom', income: 3490, expenses: 4300 },
];

export function OverviewChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Resumen Semanal</CardTitle>
        <CardDescription>Ingresos vs. Gastos de la semana actual.</CardDescription>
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
              tickFormatter={(value) => `$${value}`}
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
