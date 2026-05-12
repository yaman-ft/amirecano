import { Transaction, Item, DailyInventory, DayEndSummary } from "./types";

const STORAGE_KEY = "accounting_transactions";
const ITEMS_STORAGE_KEY = "accounting_items";
const INVENTORY_KEY = "daily_inventory";
const DAY_END_SUMMARY_KEY = "day_end_summaries";

// Transactions
export function getTransactions(): Transaction[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveTransactions(transactions: Transaction[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

export function addTransaction(transaction: Transaction): void {
  const transactions = getTransactions();
  transactions.push(transaction);
  saveTransactions(transactions);
}

export function deleteTransaction(id: string): void {
  const transactions = getTransactions().filter((t) => t.id !== id);
  saveTransactions(transactions);
}

export function getTransactionsByDate(date: string): Transaction[] {
  return getTransactions().filter((t) => t.date === date);
}

// Items
export function getItems(): Item[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(ITEMS_STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveItems(items: Item[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(items));
}

export function addItem(item: Item): void {
  const items = getItems();
  items.push(item);
  saveItems(items);
}

export function updateItem(updatedItem: Item): void {
  const items = getItems();
  const index = items.findIndex((item) => item.id === updatedItem.id);
  if (index !== -1) {
    items[index] = updatedItem;
    saveItems(items);
  }
}

export function deleteItem(id: string): void {
  const items = getItems().filter((i) => i.id !== id);
  saveItems(items);
}

// Daily Inventory
export function getCurrentDayInventory(): DailyInventory | null {
  if (typeof window === "undefined") return null;
  const data = localStorage.getItem(INVENTORY_KEY);
  if (!data) return null;
  const inventory = JSON.parse(data);
  const today = new Date().toISOString().split("T")[0];
  return inventory.date === today ? inventory : null;
}

export function saveDayInventory(inventory: DailyInventory): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(INVENTORY_KEY, JSON.stringify(inventory));
}

export function getAllInventories(): DailyInventory[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(DAY_END_SUMMARY_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveDayEndSummary(summary: DailyInventory): void {
  if (typeof window === "undefined") return;
  const inventories = getAllInventories();
  inventories.push(summary);
  localStorage.setItem(DAY_END_SUMMARY_KEY, JSON.stringify(inventories));
}

export function clearCurrentDayInventory(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(INVENTORY_KEY);
}

export function getInventoryByDate(date: string): DailyInventory | null {
  const inventories = getAllInventories();
  return inventories.find((inv) => inv.date === date) || null;
}
