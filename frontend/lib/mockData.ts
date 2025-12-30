import { InventoryItem, SalesForecast, User, InventoryLog } from './types';

export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Maria Rodriguez',
    email: 'maria@supplysync.com',
    role: 'Admin',
    avatar: 'https://i.pravatar.cc/150?u=maria'
  },
  {
    id: 'u2',
    name: 'Carlos Mendez',
    email: 'carlos@supplysync.com',
    role: 'Editor',
    avatar: 'https://i.pravatar.cc/150?u=carlos'
  },
  {
    id: 'u3',
    name: 'Sarah Johnson',
    email: 'sarah@supplysync.com',
    role: 'Viewer',
    avatar: 'https://i.pravatar.cc/150?u=sarah'
  }
];

export const MOCK_INVENTORY: InventoryItem[] = [
  {
    id: 'i1',
    name: 'Titanium Screw Type A',
    location: 'China',
    type: 'Part',
    quantity: 5000,
    reorderThreshold: 1000,
    unitCost: 0.50,
    lastUpdated: '2023-10-25T10:00:00Z'
  },
  {
    id: 'i2',
    name: 'Titanium Screw Type A',
    location: 'Mexico',
    type: 'Part',
    quantity: 200,
    reorderThreshold: 500,
    unitCost: 0.55,
    lastUpdated: '2023-10-26T14:30:00Z'
  },
  {
    id: 'i3',
    name: 'Device Model X',
    location: 'Mexico',
    type: 'Product',
    quantity: 45,
    reorderThreshold: 100,
    unitCost: 150.00,
    lastUpdated: '2023-10-27T09:15:00Z'
  },
  {
    id: 'i4',
    name: 'Device Model X',
    location: 'US_DC',
    type: 'Product',
    quantity: 120,
    reorderThreshold: 50,
    unitCost: 165.00,
    lastUpdated: '2023-10-24T16:45:00Z'
  },
  {
    id: 'i5',
    name: 'Device Model Y',
    location: 'Private_Storage',
    type: 'Product',
    quantity: 15,
    reorderThreshold: 10,
    unitCost: 120.00,
    lastUpdated: '2023-10-20T11:20:00Z'
  },
  {
    id: 'i6',
    name: 'Plastic Casing V2',
    location: 'InTransit',
    type: 'Part',
    quantity: 2000,
    reorderThreshold: 0,
    unitCost: 2.50,
    notes: 'Expected arrival Nov 5 via Sea Freight',
    lastUpdated: '2023-10-22T08:00:00Z'
  }
];

export const MOCK_FORECASTS: SalesForecast[] = [
  {
    id: 'f1',
    productId: 'i3', // Device Model X (Mexico) - conceptually linking to the product line
    productName: 'Device Model X',
    period: '2023-11',
    targetUnits: 200,
    status: 'Active'
  },
  {
    id: 'f2',
    productId: 'i5', // Device Model Y
    productName: 'Device Model Y',
    period: '2023-11',
    targetUnits: 50,
    status: 'Active'
  }
];

export const MOCK_LOGS: InventoryLog[] = [
  {
    id: 'l1',
    itemId: 'i2',
    itemName: 'Titanium Screw Type A',
    userId: 'u2',
    userName: 'Carlos Mendez',
    action: 'Update',
    previousQuantity: 250,
    newQuantity: 200,
    timestamp: '2023-10-26T14:30:00Z',
    note: 'Used for assembly of Batch #402'
  },
  {
    id: 'l2',
    itemId: 'i3',
    itemName: 'Device Model X',
    userId: 'u2',
    userName: 'Carlos Mendez',
    action: 'Update',
    previousQuantity: 0,
    newQuantity: 45,
    timestamp: '2023-10-27T09:15:00Z',
    note: 'Completed assembly Batch #402'
  }
];
