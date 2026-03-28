import React, { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { PageHeader } from '../components/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { getInventory, getPurchases, getVendors } from '../services/dataService';
import type { InventoryItem, Purchase, Vendor } from '../types';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { MultiSelect } from '../components/ui/multi-select';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';

export function ReportsPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedVendors, setSelectedVendors] = useState<string[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [lowStockFilter, setLowStockFilter] = useState<string>('all');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [inventoryData, purchaseData, vendorData] = await Promise.all([
      getInventory(),
      getPurchases(),
      getVendors(),
    ]);
    setInventory(inventoryData);
    setPurchases(purchaseData);
    setVendors(vendorData);
  };

  // Apply Filters
  const filteredInventory = inventory.filter(item => {
    // Category filter
    if (selectedCategories.length > 0 && !selectedCategories.includes(item.category)) {
      return false;
    }
    
    // Low stock filter
    if (lowStockFilter === 'low_stock' && item.currentQuantity > item.minQuantity) {
      return false;
    }
    if (lowStockFilter === 'in_stock' && item.currentQuantity <= item.minQuantity) {
      return false;
    }
    
    // Item filter
    if (selectedItems.length > 0 && !selectedItems.includes(item.id)) {
      return false;
    }
    
    return true;
  });

  const filteredPurchases = purchases.filter(purchase => {
    // Date range filter
    if (dateRange.start && new Date(purchase.purchaseDate) < new Date(dateRange.start)) {
      return false;
    }
    if (dateRange.end && new Date(purchase.purchaseDate) > new Date(dateRange.end)) {
      return false;
    }
    
    // Vendor filter
    if (selectedVendors.length > 0 && !selectedVendors.includes(purchase.vendorId)) {
      return false;
    }
    
    // Item filter
    if (selectedItems.length > 0 && !selectedItems.includes(purchase.itemId)) {
      return false;
    }
    
    return true;
  });

  const categories = Array.from(new Set(inventory.map(item => item.category)));
  const itemOptions = inventory.map(item => ({ label: item.name, value: item.id }));
  const vendorOptions = vendors.map(vendor => ({ label: vendor.name, value: vendor.id }));

  // Stock Status Data
  const stockStatusData = [
    {
      name: 'In Stock',
      value: filteredInventory.filter((item) => item.currentQuantity > item.minQuantity).length,
      color: '#10b981',
    },
    {
      name: 'Low Stock',
      value: filteredInventory.filter((item) => item.currentQuantity <= item.minQuantity).length,
      color: '#ef4444',
    },
  ];

  // Category Distribution Data
  const categoryData = Object.entries(
    filteredInventory.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // Purchase Trend Data (by vendor)
  const vendorPurchaseData = vendors.map((vendor) => {
    const vendorPurchases = filteredPurchases.filter((p) => p.vendorId === vendor.id);
    return {
      name: vendor.name,
      purchases: vendorPurchases.length,
      total: vendorPurchases.reduce((sum, p) => sum + p.price, 0),
    };
  }).filter(v => v.purchases > 0).slice(0, 5); // Top 5 vendors

  // Low Stock Items
  const lowStockItems = filteredInventory
    .filter((item) => item.currentQuantity <= item.minQuantity)
    .map((item) => ({
      name: item.name,
      current: item.currentQuantity,
      minimum: item.minQuantity,
      deficit: item.minQuantity - item.currentQuantity,
    }));

  const handleExportReport = () => {
    const workbook = XLSX.utils.book_new();

    // Inventory Summary
    const inventorySummary = inventory.map((item) => ({
      Name: item.name,
      SKU: item.sku,
      Category: item.category,
      'Current Quantity': item.currentQuantity,
      'Min Quantity': item.minQuantity,
      Unit: item.unit,
      Status: item.currentQuantity <= item.minQuantity ? 'Low Stock' : 'In Stock',
    }));
    const ws1 = XLSX.utils.json_to_sheet(inventorySummary);
    XLSX.utils.book_append_sheet(workbook, ws1, 'Inventory Summary');

    // Low Stock Items
    const ws2 = XLSX.utils.json_to_sheet(lowStockItems);
    XLSX.utils.book_append_sheet(workbook, ws2, 'Low Stock Items');

    // Vendor Performance
    const vendorPerformance = vendorPurchaseData.map((v) => ({
      Vendor: v.name,
      Purchases: v.purchases,
      'Total Value': `$${v.total.toFixed(2)}`,
    }));
    const ws3 = XLSX.utils.json_to_sheet(vendorPerformance);
    XLSX.utils.book_append_sheet(workbook, ws3, 'Vendor Performance');

    XLSX.writeFile(workbook, `inventory_report_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Report exported successfully');
  };

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#6366f1'];

  return (
    <Layout>
      <PageHeader
        title="Reports"
        description="Analytics and insights about your inventory"
        action={{
          label: 'Export Report',
          onClick: handleExportReport,
          icon: <Download className="h-4 w-4 mr-2" />,
        }}
      />

      <div className="space-y-6">
        {/* Filters Section */}
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <div className="space-y-2">
                <Label>Date Range Start</Label>
                <Input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Date Range End</Label>
                <Input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Categories</Label>
                <MultiSelect
                  options={categories.map(cat => ({ label: cat, value: cat }))}
                  selected={selectedCategories}
                  onChange={setSelectedCategories}
                  placeholder="All Categories"
                />
              </div>
              <div className="space-y-2">
                <Label>Vendors</Label>
                <MultiSelect
                  options={vendorOptions}
                  selected={selectedVendors}
                  onChange={setSelectedVendors}
                  placeholder="All Vendors"
                />
              </div>
              <div className="space-y-2">
                <Label>Low Stock Status</Label>
                <Select value={lowStockFilter} onValueChange={setLowStockFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Items</SelectItem>
                    <SelectItem value="low_stock">Low Stock Only</SelectItem>
                    <SelectItem value="in_stock">In Stock Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="mt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setDateRange({ start: '', end: '' });
                  setSelectedCategories([]);
                  setSelectedVendors([]);
                  setSelectedItems([]);
                  setLowStockFilter('all');
                }}
              >
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Stock Status */}
          <Card>
            <CardHeader>
              <CardTitle>Stock Status Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={stockStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {stockStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Category Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Inventory by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Vendor Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Top Vendors by Purchase Count</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={vendorPurchaseData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="purchases" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Low Stock Items */}
          <Card>
            <CardHeader>
              <CardTitle>Low Stock Items Deficit</CardTitle>
            </CardHeader>
            <CardContent>
              {lowStockItems.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={lowStockItems.slice(0, 5)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="deficit" fill="#ef4444" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  No low stock items
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-gray-600">Total Items</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{inventory.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-gray-600">Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{categoryData.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-gray-600">Total Purchases</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{purchases.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-gray-600">Total Vendors</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{vendors.length}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}