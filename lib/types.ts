export interface TransactionItem {
  itemId: string;
  name: string;
  price: number;
  category: "مطبخ" | "كافتيريا";
  quantity: number;
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  description: string;
  category: string;
  type: "income" | "expense";
  items?: TransactionItem[];
}

export interface Item {
  id: string;
  name: string;
  price: number;
  category: "مطبخ" | "كافتيريا";
  initialStock?: number;
}

export interface InventoryItem {
  itemId: string;
  name: string;
  category: "مطبخ" | "كافتيريا";
  initialStock: number;
  sold: number;
  returned: number;
  finalStock: number;
  totalRevenue: number;
}

export interface DailyInventory {
  id: string;
  date: string;
  items: InventoryItem[];
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  closed: boolean;
  closedAt?: string;
}

export interface DayEndSummary {
  date: string;
  inventory: DailyInventory;
  topItems: InventoryItem[];
  lowStockItems: InventoryItem[];
  profitMargin: number;
}
