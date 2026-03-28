export type UserRole = 'admin' | 'manager' | 'staff';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit: string;
  currentQuantity: number;
  minQuantity: number;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Location {
  id: string;
  warehouse: string;
  rack: string;
  shelf: string;
  bin: string;
  locationCode: string;
}

export interface InventoryLocation {
  id: string;
  itemId: string;
  locationId: string;
  quantity: number;
}

export interface Vendor {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  createdAt: string;
}

export interface Purchase {
  id: string;
  vendorId: string;
  itemId: string;
  quantity: number;
  price: number;
  purchaseDate: string;
  createdAt: string;
}

export interface ItemRelationship {
  id: string;
  parentItemId: string;
  relatedItemId: string;
  relationshipType: 'component' | 'substitute' | 'parent';
  quantity?: number;
}

export interface Notification {
  id: string;
  type: 'low_stock' | 'update' | 'system';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

export interface ActivityLog {
  id: string;
  itemId: string;
  action: 'added' | 'removed' | 'updated' | 'quantity_changed';
  quantityChange: number;
  userId: string;
  timestamp: string;
  description: string;
}

export interface DashboardStats {
  totalInventoryValue: number;
  totalItems: number;
  lowStockCount: number;
  totalVendors: number;
  totalPurchases: number;
}