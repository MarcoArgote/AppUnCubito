export interface Trip {
  id: string;
  date: string;
  clientName: string;
  address: string;
  material: string;
  cubes: number;
  price: number;
}

export interface Expense {
  id: string;
  date: string;
  category: 'Fuel' | 'Maintenance' | 'Tolls' | 'Other';
  amount: number;
  notes?: string;
}
