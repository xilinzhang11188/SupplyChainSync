export type UserRole = 'Admin' | 'Editor' | 'LocationEditor' | 'Viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  assigned_location?: string | null;
}

export type Location = 'China' | 'Mexico' | 'US_DC' | 'US_Factory' | 'Private_Storage' | 'InTransit';
export type ItemType = 'Part' | 'Product';

export interface InventoryItem {
  id: string;
  name: string;
  location: Location;
  type: ItemType;
  quantity: number;
  reorderThreshold: number;
  unitCost: number;
  notes?: string;
  lastUpdated: string;
}

export interface SalesForecast {
  id: string;
  productId: string; // References InventoryItem (Product type)
  productName: string;
  period: string; // e.g., "2023-11"
  targetUnits: number;
  status: 'Active' | 'Archived';
}

export interface InventoryLog {
  id: string;
  itemId: string;
  itemName: string;
  userId: string;
  userName: string;
  action: 'Create' | 'Update' | 'Delete';
  previousQuantity?: number;
  newQuantity?: number;
  timestamp: string;
  note?: string;
}

export interface CostCalculation {
  id: string;
  itemId: string;
  itemName: string;
  unitsShort: number;
  salesPrice: number;
  expediteCost: number;
  clvRisk: number;
  totalCost: number;
  timestamp: string;
}
