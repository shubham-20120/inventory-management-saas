import React, { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { PageHeader } from '../components/PageHeader';
import { DashboardCard } from '../components/DashboardCard';
import { DataTable, Column } from '../components/DataTable';
import { Package, DollarSign, AlertTriangle, Users, ShoppingCart } from 'lucide-react';
import { getDashboardStats, getInventory, getActivityLogs } from '../services/dataService';
import { mockUsers } from '../data/mockData';
import type { DashboardStats, InventoryItem, ActivityLog } from '../types';
import { Badge } from '../components/ui/badge';
import { format } from 'date-fns';

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentInventory, setRecentInventory] = useState<InventoryItem[]>([]);
  const [recentActivity, setRecentActivity] = useState<ActivityLog[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    const dashboardStats = await getDashboardStats();
    setStats(dashboardStats);

    const inventory = await getInventory();
    const sorted = [...inventory].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    setRecentInventory(sorted.slice(0, 5));

    const logs = await getActivityLogs();
    setRecentActivity(logs.slice(0, 5));
  };

  const inventoryColumns: Column<InventoryItem>[] = [
    {
      key: 'name',
      header: 'Item Name',
    },
    {
      key: 'sku',
      header: 'SKU',
    },
    {
      key: 'category',
      header: 'Category',
    },
    {
      key: 'currentQuantity',
      header: 'Quantity',
      render: (item) => (
        <span className={item.currentQuantity <= item.minQuantity ? 'text-red-600 font-medium' : ''}>
          {item.currentQuantity} {item.unit}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
        item.currentQuantity <= item.minQuantity ? (
          <Badge variant="destructive">Low Stock</Badge>
        ) : (
          <Badge variant="default" className="bg-green-500">In Stock</Badge>
        )
      ),
    },
  ];

  const activityColumns: Column<ActivityLog>[] = [
    {
      key: 'itemName',
      header: 'Item',
      render: (log) => {
        const item = recentInventory.find(i => i.id === log.itemId);
        return item?.name || 'Unknown Item';
      },
    },
    {
      key: 'action',
      header: 'Action',
      render: (log) => (
        <Badge variant="outline" className="capitalize">
          {log.action.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      key: 'quantityChange',
      header: 'Change',
      render: (log) => (
        <span className={log.quantityChange > 0 ? 'text-green-600' : 'text-red-600'}>
          {log.quantityChange > 0 ? '+' : ''}{log.quantityChange}
        </span>
      ),
    },
    {
      key: 'user',
      header: 'User',
      render: (log) => {
        const user = mockUsers.find(u => u.id === log.userId);
        return user?.name || 'Unknown User';
      },
    },
    {
      key: 'timestamp',
      header: 'Time',
      render: (log) => format(new Date(log.timestamp), 'MMM dd, HH:mm'),
    },
  ];

  return (
    <Layout>
      <PageHeader
        title="Dashboard"
        description="Overview of your inventory management system"
      />

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <DashboardCard
            title="Total Inventory Value"
            value={`$${stats.totalInventoryValue.toLocaleString()}`}
            icon={DollarSign}
            description="Total purchase value"
          />
          <DashboardCard
            title="Total Items"
            value={stats.totalItems}
            icon={Package}
            description="Unique items in inventory"
          />
          <DashboardCard
            title="Low Stock Alerts"
            value={stats.lowStockCount}
            icon={AlertTriangle}
            description="Items below minimum"
          />
          <DashboardCard
            title="Total Vendors"
            value={stats.totalVendors}
            icon={Users}
            description="Active suppliers"
          />
          <DashboardCard
            title="Total Purchases"
            value={stats.totalPurchases}
            icon={ShoppingCart}
            description="Purchase orders"
          />
        </div>
      )}

      {/* Recent Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recently Updated Inventory */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recently Updated Inventory</h2>
          <DataTable
            data={recentInventory}
            columns={inventoryColumns}
          />
        </div>

        {/* Recent Activity */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <DataTable
            data={recentActivity}
            columns={activityColumns}
          />
        </div>
      </div>
    </Layout>
  );
}
