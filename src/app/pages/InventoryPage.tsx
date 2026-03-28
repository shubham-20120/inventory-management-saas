import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Layout } from '../components/Layout';
import { PageHeader } from '../components/PageHeader';
import { DataTable, Column } from '../components/DataTable';
import { SearchBar } from '../components/SearchBar';
import { Plus, Download, Filter } from 'lucide-react';
import { getInventory, createInventory, updateInventory, deleteInventory } from '../services/dataService';
import type { InventoryItem } from '../types';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/ui/alert-dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';
import { MultiSelect } from '../components/ui/multi-select';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';

export function InventoryPage() {
  const navigate = useNavigate();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [filteredInventory, setFilteredInventory] = useState<InventoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategories, setFilterCategories] = useState<string[]>([]);
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<InventoryItem | null>(null);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    unit: 'pcs',
    currentQuantity: 0,
    minQuantity: 0,
    description: '',
  });

  useEffect(() => {
    loadInventory();
  }, []);

  useEffect(() => {
    filterInventory();
  }, [inventory, searchQuery, filterCategories, showLowStockOnly]);

  const loadInventory = async () => {
    const data = await getInventory();
    setInventory(data);
  };

  const filterInventory = () => {
    let filtered = [...inventory];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filter
    if (filterCategories.length > 0) {
      filtered = filtered.filter((item) => filterCategories.includes(item.category));
    }

    // Low stock filter
    if (showLowStockOnly) {
      filtered = filtered.filter((item) => item.currentQuantity <= item.minQuantity);
    }

    setFilteredInventory(filtered);
  };

  const categories = Array.from(new Set(inventory.map((item) => item.category)));

  const handleOpenDialog = (item?: InventoryItem) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        name: item.name,
        sku: item.sku,
        category: item.category,
        unit: item.unit,
        currentQuantity: item.currentQuantity,
        minQuantity: item.minQuantity,
        description: item.description,
      });
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        sku: '',
        category: '',
        unit: 'pcs',
        currentQuantity: 0,
        minQuantity: 0,
        description: '',
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingItem) {
        await updateInventory(editingItem.id, formData);
        toast.success('Inventory item updated successfully');
      } else {
        await createInventory(formData);
        toast.success('Inventory item created successfully');
      }
      setIsDialogOpen(false);
      loadInventory();
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const handleDelete = async (item: InventoryItem) => {
    setItemToDelete(item);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    
    try {
      await deleteInventory(itemToDelete.id);
      toast.success('Inventory item deleted successfully');
      setDeleteDialogOpen(false);
      setItemToDelete(null);
      loadInventory();
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const createSlug = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  };

  const handleExport = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredInventory);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventory');
    XLSX.writeFile(workbook, `inventory_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Inventory exported successfully');
  };

  const columns: Column<InventoryItem>[] = [
    {
      key: 'name',
      header: 'Item Name',
      width: '20%',
      render: (item) => (
        <button
          className="text-blue-600 hover:underline font-medium text-left"
          onClick={() => navigate(`/inventory/${item.id}-${createSlug(item.name)}`)}
        >
          {item.name}
        </button>
      ),
    },
    {
      key: 'sku',
      header: 'SKU',
      width: '12%',
    },
    {
      key: 'category',
      header: 'Category',
      width: '15%',
    },
    {
      key: 'currentQuantity',
      header: 'Quantity',
      width: '12%',
      render: (item) => (
        <span className={item.currentQuantity <= item.minQuantity ? 'text-red-600 font-medium' : ''}>
          {item.currentQuantity} {item.unit}
        </span>
      ),
    },
    {
      key: 'minQuantity',
      header: 'Min. Qty',
      width: '12%',
      render: (item) => `${item.minQuantity} ${item.unit}`,
    },
    {
      key: 'status',
      header: 'Status',
      width: '12%',
      render: (item) =>
        item.currentQuantity <= item.minQuantity ? (
          <Badge variant="destructive">Low Stock</Badge>
        ) : (
          <Badge variant="default" className="bg-green-500">In Stock</Badge>
        ),
    },
  ];

  return (
    <Layout>
      <PageHeader
        title="Inventory Management"
        description="Manage your spare parts inventory"
        action={{
          label: 'Add Item',
          onClick: () => handleOpenDialog(),
          icon: <Plus className="h-4 w-4 mr-2" />,
        }}
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="flex-1 min-w-[300px]">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by name, SKU, or category..."
          />
        </div>
        <MultiSelect
          options={categories.map(cat => ({ label: cat, value: cat }))}
          selected={filterCategories}
          onChange={setFilterCategories}
          placeholder="All Categories"
          className="w-[250px]"
        />
        <Button
          variant={showLowStockOnly ? 'default' : 'outline'}
          onClick={() => setShowLowStockOnly(!showLowStockOnly)}
        >
          Low Stock Only
        </Button>
        <Button variant="outline" onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Data Table */}
      <DataTable
        data={filteredInventory}
        columns={columns}
        onView={(item) => navigate(`/inventory/${item.id}-${createSlug(item.name)}`)}
        onEdit={handleOpenDialog}
        onDelete={handleDelete}
      />

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Inventory Item' : 'Add Inventory Item'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Item Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sku">SKU *</Label>
                <Input
                  id="sku"
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="unit">Unit *</Label>
                <Select value={formData.unit} onValueChange={(value) => setFormData({ ...formData, unit: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pcs">Pieces (pcs)</SelectItem>
                    <SelectItem value="kg">Kilograms (kg)</SelectItem>
                    <SelectItem value="meter">Meters (m)</SelectItem>
                    <SelectItem value="liters">Liters (L)</SelectItem>
                    <SelectItem value="pairs">Pairs</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="currentQuantity">Current Quantity *</Label>
                <Input
                  id="currentQuantity"
                  type="number"
                  value={formData.currentQuantity}
                  onChange={(e) => setFormData({ ...formData, currentQuantity: Number(e.target.value) })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minQuantity">Minimum Quantity *</Label>
                <Input
                  id="minQuantity"
                  type="number"
                  value={formData.minQuantity}
                  onChange={(e) => setFormData({ ...formData, minQuantity: Number(e.target.value) })}
                  required
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingItem ? 'Update' : 'Create'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the inventory item.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}