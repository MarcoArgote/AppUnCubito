export interface Trip {
  id: string;
  date: string;
  clientName: string;
  address: string;
  material: string;
  cubicMeters: number;
  price: number;
  userId?: string;
}

export interface Expense {
  id: string;
  date: string;
  category: 'Fuel' | 'Maintenance' | 'Tolls' | 'Other';
  amount: number;
  description?: string;
  userId?: string;
}
