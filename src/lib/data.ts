import type { Trip, Expense } from '@/lib/types';

export const allTrips: Trip[] = [
  // Octubre
  { id: '1', clientName: "Constructora XYZ", address: "Av. Siempreviva 742", material: "Arena", cubes: 12, price: 350, date: "2023-10-26" },
  { id: '2', clientName: "Obras Civiles SAS", address: "Calle Falsa 123", material: "Grava", cubes: 10, price: 300, date: "2023-10-26" },
  { id: '3', clientName: "Constructora XYZ", address: "Av. Siempreviva 742", material: "Cemento", cubes: 8, price: 500, date: "2023-10-25" },
  { id: '4', clientName: "Pedro Pérez", address: "Finca La Esperanza", material: "Tierra Negra", cubes: 15, price: 450, date: "2023-10-24" },
  { id: '5', clientName: "Obras Civiles SAS", address: "Calle Falsa 123", material: "Grava", cubes: 10, price: 300, date: "2023-10-23" },
  // Noviembre
  { id: '6', clientName: "Ferretería El Tornillo", address: "Cra 5 # 45-12", material: "Ladrillo", cubes: 20, price: 600, date: "2023-11-05" },
  { id: '7', clientName: "Constructora XYZ", address: "Av. Siempreviva 742", material: "Arena", cubes: 15, price: 400, date: "2023-11-10" },
  { id: '8', clientName: "Pedro Pérez", address: "Finca La Esperanza", material: "Tierra", cubes: 12, price: 420, date: "2023-11-15" },
  // Diciembre
  { id: '9', clientName: "Obras Civiles SAS", address: "Calle Falsa 123", material: "Cemento", cubes: 25, price: 750, date: "2023-12-02" },
  { id: '10', clientName: "Ferretería El Tornillo", address: "Cra 5 # 45-12", material: "Grava", cubes: 18, price: 550, date: "2023-12-08" },
];

export const allExpenses: Expense[] = [
    // Octubre
    { id: '1', category: "Fuel", amount: 150, date: "2023-10-26" },
    { id: '2', category: "Maintenance", amount: 300, date: "2023-10-25", notes: "Cambio de aceite" },
    { id: '3', category: "Tolls", amount: 25, date: "2023-10-24" },
    { id: '4', category: "Fuel", amount: 145, date: "2023-10-23" },
    { id: '5', category: "Other", amount: 75, date: "2023-10-22", notes: "Tarifa de parqueo" },
    // Noviembre
    { id: '6', category: "Fuel", amount: 160, date: "2023-11-04" },
    { id: '7', category: "Tolls", amount: 30, date: "2023-11-10" },
    { id: '8', category: "Maintenance", amount: 450, date: "2023-11-20", notes: "Llantas nuevas" },
    // Diciembre
    { id: '9', category: "Fuel", amount: 180, date: "2023-12-01" },
    { id: '10', category: "Other", amount: 100, date: "2023-12-05", notes: "Limpieza volqueta" },
];
