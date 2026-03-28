import React, { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { PageHeader } from '../components/PageHeader';
import { DataTable, Column } from '../components/DataTable';
import { SearchBar } from '../components/SearchBar';
import { Plus, Download } from 'lucide-react';
import { getPurchases, getVendors, getInventory, createPurchase } from '../services/dataService';
import type { Purchase, Vendor, InventoryItem } from '../types';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import { format } from 'date-fns';

interface PurchaseWithDetails extends Purchase {
  vendorName: string;
  itemName: string;
}

export function PurchasesPage() {
  const [purchases, setPurchases] = useState<PurchaseWithDetails[]>([]);
  const [filteredPurchases, setFilteredPurchases] = useState<PurchaseWithDetails[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    vendorId: '',
    itemId: '',
    quantity: 0,
    price: 0,
    purchaseDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const filtered = purchases.filter(
        (purchase) =>
          purchase.vendorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          purchase.itemName.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredPurchases(filtered);
    } else {
      setFilteredPurchases(purchases);
    }
  }, [searchQuery, purchases]);

  const loadData = async () => {
    const [purchaseData, vendorData, inventoryData] = await Promise.all([
      getPurchases(),
      getVendors(),
      getInventory(),
    ]);

    setVendors(vendorData);
    setInventory(inventoryData);

    const purchasesWithDetails = purchaseData.map((purchase) => ({
      ...purchase,
      vendorName: vendorData.find((v) => v.id === purchase.vendorId)?.name || 'Unknown',
      itemName: inventoryData.find((i) => i.id === purchase.itemId)?.name || 'Unknown',
    }));

    setPurchases(purchasesWithDetails);
  };

  const handleOpenDialog = () => {
    setFormData({
      vendorId: '',
      itemId: '',
      quantity: 0,
      price: 0,
      purchaseDate: new Date().toISOString().split('T')[0],
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await createPurchase(formData);
      toast.success('Purchase recorded successfully');
      setIsDialogOpen(false);
      loadData();
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const handleExport = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredPurchases);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Purchases');
    XLSX.writeFile(workbook, `purchases_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Purchases exported successfully');
  };

  const columns: Column<PurchaseWithDetails>[] = [
    {
      key: 'vendorName',
      header: 'Vendor',
      width: '20%',
    },
    {
      key: 'itemName',
      header: 'Item',
      width: '25%',
    },
    {
      key: 'quantity',
      header: 'Quantity',
      width: '12%',
    },
    {
      key: 'price',
      header: 'Price',
      width: '15%',
      render: (purchase) => `$${purchase.price.toFixed(2)}`,
    },
    {
      key: 'purchaseDate',
      header: 'Purchase Date',
      width: '15%',
      render: (purchase) => format(new Date(purchase.purchaseDate), 'MMM dd, yyyy'),
    },
  ];

  return (
    <Layout>
      <PageHeader
        title="Purchase History"
        description="Track all inventory purchases and orders"
        action={{
          label: 'Record Purchase',
          onClick: handleOpenDialog,
          icon: <Plus className="h-4 w-4 mr-2" />,
        }}
      />

      <div className="flex gap-4 mb-6">
        <div className="flex-1">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search purchases by vendor or item..."
          />
        </div>
        <Button variant="outline" onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      <DataTable data={filteredPurchases} columns={columns} />

      {/* Add Purchase Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Record Purchase</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="vendorId">Vendor *</Label>
                <Select value={formData.vendorId} onValueChange={(value) => setFormData({ ...formData, vendorId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select vendor" />
                  </SelectTrigger>
                  <SelectContent>
                    {vendors.map((vendor) => (
                      <SelectItem key={vendor.id} value={vendor.id}>
                        {vendor.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="itemId">Item *</Label>
                <Select value={formData.itemId} onValueChange={(value) => setFormData({ ...formData, itemId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select item" />
                  </SelectTrigger>
                  <SelectContent>
                    {inventory.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name} ({item.sku})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity *</Label>
                <Input
                  id="quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                  required
                  min="1"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price ($) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                  required
                  min="0"
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="purchaseDate">Purchase Date *</Label>
                <Input
                  id="purchaseDate"
                  type="date"
                  value={formData.purchaseDate}
                  onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Record Purchase</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
