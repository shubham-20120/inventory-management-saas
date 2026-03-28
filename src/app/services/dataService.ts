import { dbConfig } from '../config/database.config';
import type {
  InventoryItem,
  Vendor,
  Location,
  InventoryLocation,
  Purchase,
  ActivityLog,
  DashboardStats,
  User,
  ItemRelationship,
} from '../types';
import {
  mockInventoryItems,
  mockVendors,
  mockLocations,
  mockInventoryLocations,
  mockPurchases,
  mockActivityLogs,
  mockUsers,
  mockItemRelationships,
} from '../data/mockData';

// In-memory storage for mock data mode
let inventoryData = [...mockInventoryItems];
let vendorData = [...mockVendors];
let locationData = [...mockLocations];
let inventoryLocationData = [...mockInventoryLocations];
let purchaseData = [...mockPurchases];
let activityLogData = [...mockActivityLogs];
let userData = [...mockUsers];
let itemRelationshipData = [...mockItemRelationships];

// Helper to check if database is enabled
const isDatabaseEnabled = (): boolean => {
  return dbConfig.DB_ENABLED && !!dbConfig.DB_URL && !!dbConfig.DB_USERNAME;
};

// Generate unique ID
const generateId = (): string => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

// ============================================
// INVENTORY OPERATIONS
// ============================================

export const getInventory = async (): Promise<InventoryItem[]> => {
  if (isDatabaseEnabled()) {
    // TODO: Implement database query
    // Example: return await db.query('SELECT * FROM inventory_items');
    console.log('Database mode: Fetching inventory from database');
    return inventoryData;
  }
  return inventoryData;
};

export const getInventoryItem = async (id: string): Promise<InventoryItem | null> => {
  if (isDatabaseEnabled()) {
    // TODO: Implement database query
    console.log('Database mode: Fetching inventory item from database');
  }
  return inventoryData.find(item => item.id === id) || null;
};

export const createInventory = async (item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<InventoryItem> => {
  const newItem: InventoryItem = {
    ...item,
    id: generateId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (isDatabaseEnabled()) {
    // TODO: Implement database insert
    console.log('Database mode: Creating inventory item in database');
  }

  inventoryData.push(newItem);
  return newItem;
};

export const updateInventory = async (id: string, updates: Partial<InventoryItem>): Promise<InventoryItem | null> => {
  if (isDatabaseEnabled()) {
    // TODO: Implement database update
    console.log('Database mode: Updating inventory item in database');
  }

  const index = inventoryData.findIndex(item => item.id === id);
  if (index === -1) return null;

  inventoryData[index] = {
    ...inventoryData[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  return inventoryData[index];
};

export const deleteInventory = async (id: string): Promise<boolean> => {
  if (isDatabaseEnabled()) {
    // TODO: Implement database delete
    console.log('Database mode: Deleting inventory item from database');
  }

  const index = inventoryData.findIndex(item => item.id === id);
  if (index === -1) return false;

  inventoryData.splice(index, 1);
  return true;
};

// ============================================
// VENDOR OPERATIONS
// ============================================

export const getVendors = async (): Promise<Vendor[]> => {
  if (isDatabaseEnabled()) {
    console.log('Database mode: Fetching vendors from database');
  }
  return vendorData;
};

export const getVendor = async (id: string): Promise<Vendor | null> => {
  if (isDatabaseEnabled()) {
    console.log('Database mode: Fetching vendor from database');
  }
  return vendorData.find(vendor => vendor.id === id) || null;
};

export const createVendor = async (vendor: Omit<Vendor, 'id' | 'createdAt'>): Promise<Vendor> => {
  const newVendor: Vendor = {
    ...vendor,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };

  if (isDatabaseEnabled()) {
    console.log('Database mode: Creating vendor in database');
  }

  vendorData.push(newVendor);
  return newVendor;
};

export const updateVendor = async (id: string, updates: Partial<Vendor>): Promise<Vendor | null> => {
  if (isDatabaseEnabled()) {
    console.log('Database mode: Updating vendor in database');
  }

  const index = vendorData.findIndex(vendor => vendor.id === id);
  if (index === -1) return null;

  vendorData[index] = { ...vendorData[index], ...updates };
  return vendorData[index];
};

export const deleteVendor = async (id: string): Promise<boolean> => {
  if (isDatabaseEnabled()) {
    console.log('Database mode: Deleting vendor from database');
  }

  const index = vendorData.findIndex(vendor => vendor.id === id);
  if (index === -1) return false;

  vendorData.splice(index, 1);
  return true;
};

// ============================================
// LOCATION OPERATIONS
// ============================================

export const getLocations = async (): Promise<Location[]> => {
  if (isDatabaseEnabled()) {
    console.log('Database mode: Fetching locations from database');
  }
  return locationData;
};

export const getInventoryLocations = async (): Promise<InventoryLocation[]> => {
  if (isDatabaseEnabled()) {
    console.log('Database mode: Fetching inventory locations from database');
  }
  return inventoryLocationData;
};

export const getItemLocations = async (itemId: string): Promise<Array<InventoryLocation & { location: Location }>> => {
  if (isDatabaseEnabled()) {
    console.log('Database mode: Fetching item locations from database');
  }

  const itemLocs = inventoryLocationData.filter(il => il.itemId === itemId);
  return itemLocs.map(il => ({
    ...il,
    location: locationData.find(l => l.id === il.locationId)!,
  }));
};

export const createInventoryLocation = async (
  data: Omit<InventoryLocation, 'id'>
): Promise<InventoryLocation> => {
  const newInventoryLocation: InventoryLocation = {
    ...data,
    id: generateId(),
  };

  if (isDatabaseEnabled()) {
    console.log('Database mode: Creating inventory location in database');
  }

  inventoryLocationData.push(newInventoryLocation);
  return newInventoryLocation;
};

export const updateInventoryLocation = async (
  id: string,
  updates: Partial<InventoryLocation>
): Promise<InventoryLocation | null> => {
  if (isDatabaseEnabled()) {
    console.log('Database mode: Updating inventory location in database');
  }

  const index = inventoryLocationData.findIndex(il => il.id === id);
  if (index === -1) return null;

  inventoryLocationData[index] = { ...inventoryLocationData[index], ...updates };
  return inventoryLocationData[index];
};

// ============================================
// PURCHASE OPERATIONS
// ============================================

export const getPurchases = async (): Promise<Purchase[]> => {
  if (isDatabaseEnabled()) {
    console.log('Database mode: Fetching purchases from database');
  }
  return purchaseData;
};

export const createPurchase = async (purchase: Omit<Purchase, 'id' | 'createdAt'>): Promise<Purchase> => {
  const newPurchase: Purchase = {
    ...purchase,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };

  if (isDatabaseEnabled()) {
    console.log('Database mode: Creating purchase in database');
  }

  purchaseData.push(newPurchase);
  return newPurchase;
};

// ============================================
// ACTIVITY LOG OPERATIONS
// ============================================

export const getActivityLogs = async (): Promise<ActivityLog[]> => {
  if (isDatabaseEnabled()) {
    console.log('Database mode: Fetching activity logs from database');
  }
  return activityLogData.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const createActivityLog = async (log: Omit<ActivityLog, 'id'>): Promise<ActivityLog> => {
  const newLog: ActivityLog = {
    ...log,
    id: generateId(),
  };

  if (isDatabaseEnabled()) {
    console.log('Database mode: Creating activity log in database');
  }

  activityLogData.push(newLog);
  return newLog;
};

// ============================================
// DASHBOARD STATS
// ============================================

export const getDashboardStats = async (): Promise<DashboardStats> => {
  if (isDatabaseEnabled()) {
    console.log('Database mode: Fetching dashboard stats from database');
  }

  const inventory = await getInventory();
  const valuation = await getInventoryValuation();

  const totalInventoryValue = valuation.totalValue;
  const totalItems = inventory.length;
  const lowStockCount = inventory.filter(item => item.currentQuantity <= item.minQuantity).length;
  const totalVendors = vendorData.length;
  const totalPurchases = purchaseData.length;

  return {
    totalInventoryValue,
    totalItems,
    lowStockCount,
    totalVendors,
    totalPurchases,
  };
};

// ============================================
// USER OPERATIONS
// ============================================

export const getUsers = async (): Promise<User[]> => {
  if (isDatabaseEnabled()) {
    console.log('Database mode: Fetching users from database');
  }
  return userData;
};

export const getUserByEmail = async (email: string): Promise<User | null> => {
  if (isDatabaseEnabled()) {
    console.log('Database mode: Fetching user by email from database');
  }
  return userData.find(user => user.email === email) || null;
};

// ============================================
// AI QUERY OPERATIONS
// ============================================

export const processAIQuery = async (query: string): Promise<{
  result: any[];
  type: 'inventory' | 'location' | 'vendor' | 'general';
  message: string;
}> => {
  const lowerQuery = query.toLowerCase();

  // Low stock query
  if (lowerQuery.includes('low stock') || lowerQuery.includes('low in stock')) {
    const inventory = await getInventory();
    const lowStock = inventory.filter(item => item.currentQuantity <= item.minQuantity);
    return {
      result: lowStock,
      type: 'inventory',
      message: `Found ${lowStock.length} items with low stock`,
    };
  }

  // Location query
  if (lowerQuery.includes('where is') || lowerQuery.includes('location of')) {
    const itemName = query.match(/(?:where is|location of)\s+(?:the\s+)?(.+?)(?:\?|$)/i)?.[1] || '';
    const inventory = await getInventory();
    const item = inventory.find(i => i.name.toLowerCase().includes(itemName.toLowerCase()));
    
    if (item) {
      const locations = await getItemLocations(item.id);
      return {
        result: locations.map(l => ({ ...item, ...l.location, quantity: l.quantity })),
        type: 'location',
        message: `Found locations for "${item.name}"`,
      };
    }
  }

  // Quantity threshold query
  const quantityMatch = query.match(/quantity\s*(?:less than|<|below)\s*(\d+)/i);
  if (quantityMatch) {
    const threshold = parseInt(quantityMatch[1]);
    const inventory = await getInventory();
    const filtered = inventory.filter(item => item.currentQuantity < threshold);
    return {
      result: filtered,
      type: 'inventory',
      message: `Found ${filtered.length} items with quantity less than ${threshold}`,
    };
  }

  // Category query
  if (lowerQuery.includes('category')) {
    const categoryMatch = query.match(/category\s+(?:is\s+)?["']?([^"']+)["']?/i);
    if (categoryMatch) {
      const category = categoryMatch[1];
      const inventory = await getInventory();
      const filtered = inventory.filter(item => 
        item.category.toLowerCase().includes(category.toLowerCase())
      );
      return {
        result: filtered,
        type: 'inventory',
        message: `Found ${filtered.length} items in category "${category}"`,
      };
    }
  }

  // Default: return all inventory
  const inventory = await getInventory();
  return {
    result: inventory,
    type: 'inventory',
    message: 'Showing all inventory items',
  };
};

// ============================================
// ITEM RELATIONSHIP OPERATIONS
// ============================================

export const getItemRelationships = async (): Promise<ItemRelationship[]> => {
  if (isDatabaseEnabled()) {
    console.log('Database mode: Fetching item relationships from database');
  }
  return itemRelationshipData;
};

export const getRelatedItems = async (itemId: string): Promise<Array<ItemRelationship & { relatedItem: InventoryItem }>> => {
  if (isDatabaseEnabled()) {
    console.log('Database mode: Fetching related items from database');
  }

  const relationships = itemRelationshipData.filter(
    rel => rel.parentItemId === itemId || rel.relatedItemId === itemId
  );

  return relationships.map(rel => {
    const relatedItemId = rel.parentItemId === itemId ? rel.relatedItemId : rel.parentItemId;
    const relatedItem = inventoryData.find(item => item.id === relatedItemId)!;
    return {
      ...rel,
      relatedItem,
    };
  });
};

export const createItemRelationship = async (
  relationship: Omit<ItemRelationship, 'id'>
): Promise<ItemRelationship> => {
  const newRelationship: ItemRelationship = {
    ...relationship,
    id: generateId(),
  };

  if (isDatabaseEnabled()) {
    console.log('Database mode: Creating item relationship in database');
  }

  itemRelationshipData.push(newRelationship);
  return newRelationship;
};

// ============================================
// INVENTORY VALUATION OPERATIONS
// ============================================

export const getItemAveragePrice = async (itemId: string): Promise<number> => {
  const itemPurchases = purchaseData.filter(p => p.itemId === itemId);
  
  if (itemPurchases.length === 0) return 0;

  // Weighted average: sum(price × quantity) / total quantity
  const totalValue = itemPurchases.reduce((sum, p) => sum + p.price, 0);
  const totalQuantity = itemPurchases.reduce((sum, p) => sum + p.quantity, 0);
  
  return totalValue / totalQuantity;
};

export const getInventoryValuation = async (): Promise<{
  totalValue: number;
  items: Array<{
    item: InventoryItem;
    averagePrice: number;
    totalValue: number;
  }>;
}> => {
  const inventory = await getInventory();
  const items = await Promise.all(
    inventory.map(async (item) => {
      const averagePrice = await getItemAveragePrice(item.id);
      const totalValue = averagePrice * item.currentQuantity;
      return {
        item,
        averagePrice,
        totalValue,
      };
    })
  );

  const totalValue = items.reduce((sum, item) => sum + item.totalValue, 0);

  return {
    totalValue,
    items,
  };
};

export const getInventoryValueByCategory = async (): Promise<Array<{
  category: string;
  value: number;
  itemCount: number;
}>> => {
  const valuation = await getInventoryValuation();
  const categoryMap = new Map<string, { value: number; itemCount: number }>();

  valuation.items.forEach(({ item, totalValue }) => {
    const current = categoryMap.get(item.category) || { value: 0, itemCount: 0 };
    categoryMap.set(item.category, {
      value: current.value + totalValue,
      itemCount: current.itemCount + 1,
    });
  });

  return Array.from(categoryMap.entries()).map(([category, data]) => ({
    category,
    ...data,
  }));
};

// ============================================
// INVENTORY ANALYTICS OPERATIONS
// ============================================

export const calculateInventoryTurnover = async (itemId: string, days: number = 30): Promise<number> => {
  const logs = activityLogData.filter(
    log => log.itemId === itemId && 
           log.action === 'quantity_changed' && 
           log.quantityChange < 0 &&
           new Date(log.timestamp) > new Date(Date.now() - days * 24 * 60 * 60 * 1000)
  );

  const totalUsed = Math.abs(logs.reduce((sum, log) => sum + log.quantityChange, 0));
  const item = await getInventoryItem(itemId);
  
  if (!item || item.currentQuantity === 0) return 0;
  
  return totalUsed / item.currentQuantity;
};

export const calculateStockCoverage = async (itemId: string): Promise<number> => {
  // Calculate average daily usage from last 30 days
  const logs = activityLogData.filter(
    log => log.itemId === itemId && 
           log.action === 'quantity_changed' && 
           log.quantityChange < 0 &&
           new Date(log.timestamp) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  );

  if (logs.length === 0) return Infinity;

  const totalUsed = Math.abs(logs.reduce((sum, log) => sum + log.quantityChange, 0));
  const averageDailyUsage = totalUsed / 30;

  if (averageDailyUsage === 0) return Infinity;

  const item = await getInventoryItem(itemId);
  if (!item) return 0;

  return item.currentQuantity / averageDailyUsage;
};

export const calculateReorderPoint = async (
  averageDailyUsage: number,
  leadTimeDays: number,
  safetyStock: number
): Promise<number> => {
  return (averageDailyUsage * leadTimeDays) + safetyStock;
};