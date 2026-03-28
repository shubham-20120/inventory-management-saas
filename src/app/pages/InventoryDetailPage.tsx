import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Layout } from '../components/Layout';
import { getInventoryItem, getItemLocations, getPurchases, getVendor } from '../services/dataService';
import type { InventoryItem, InventoryLocation, Location, Vendor } from '../types';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { ArrowLeft, MapPin, Package, Truck } from 'lucide-react';
import { DataTable, Column } from '../components/DataTable';

export function InventoryDetailPage() {
  const { id: rawId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<InventoryItem | null>(null);
  const [locations, setLocations] = useState<Array<InventoryLocation & { location: Location }>>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);

  // Extract ID from the format: "15-bearing-6205" -> "15"
  const id = rawId?.split('-')[0];

  useEffect(() => {
    loadItemDetails();
  }, [id]);

  const loadItemDetails = async () => {
    if (!id) return;

    const itemData = await getInventoryItem(id);
    setItem(itemData);

    const locationData = await getItemLocations(id);
    setLocations(locationData);

    // Find vendors that have supplied this item via purchases
    const purchases = await getPurchases();
    const itemPurchases = purchases.filter(p => p.itemId === id);
    const uniqueVendorIds = [...new Set(itemPurchases.map(p => p.vendorId))];
    const vendorDetails = await Promise.all(uniqueVendorIds.map(vid => getVendor(vid)));
    setVendors(vendorDetails.filter((v): v is Vendor => v !== null));
  };

  if (!item) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-gray-500">Item not found</p>
        </div>
      </Layout>
    );
  }

  const locationColumns: Column<InventoryLocation & { location: Location }>[] = [
    {
      key: 'warehouse',
      header: 'Warehouse',
      render: (loc) => loc.location.warehouse,
    },
    {
      key: 'rack',
      header: 'Rack',
      render: (loc) => loc.location.rack,
    },
    {
      key: 'shelf',
      header: 'Shelf',
      render: (loc) => loc.location.shelf,
    },
    {
      key: 'bin',
      header: 'Bin',
      render: (loc) => loc.location.bin,
    },
    {
      key: 'locationCode',
      header: 'Location Code',
      render: (loc) => (
        <Badge variant="outline">{loc.location.locationCode}</Badge>
      ),
    },
    {
      key: 'quantity',
      header: 'Quantity',
      render: (loc) => `${loc.quantity} ${item.unit}`,
    },
  ];

  return (
    <Layout>
      <div className="mb-6">
        <Button variant="ghost" onClick={() => navigate('/inventory')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Inventory
        </Button>
      </div>

      <div className="space-y-6">
        {/* Item Details */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">{item.name}</CardTitle>
                <p className="text-gray-500 mt-1">SKU: {item.sku}</p>
              </div>
              {item.currentQuantity <= item.minQuantity ? (
                <Badge variant="destructive" className="text-base px-4 py-2">Low Stock</Badge>
              ) : (
                <Badge variant="default" className="bg-green-500 text-base px-4 py-2">In Stock</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-gray-500 mb-1">Category</p>
                <p className="font-medium">{item.category}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Current Quantity</p>
                <p className="font-medium text-lg">
                  {item.currentQuantity} {item.unit}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Minimum Quantity</p>
                <p className="font-medium text-lg">
                  {item.minQuantity} {item.unit}
                </p>
              </div>
              <div className="md:col-span-3">
                <p className="text-sm text-gray-500 mb-1">Description</p>
                <p className="text-gray-700">{item.description || 'No description available'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Created</p>
                <p className="text-gray-700">{new Date(item.createdAt).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Last Updated</p>
                <p className="text-gray-700">{new Date(item.updatedAt).toLocaleDateString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Vendor Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Truck className="h-5 w-5 mr-2" />
              Sourced From (Vendors)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {vendors.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {vendors.map((vendor) => (
                  <div key={vendor.id} className="border border-gray-200 rounded-lg p-4">
                    <p className="font-semibold text-gray-900">{vendor.name}</p>
                    <p className="text-sm text-gray-500 mt-1">{vendor.email}</p>
                    <p className="text-sm text-gray-500">{vendor.phone}</p>
                    <p className="text-xs text-gray-400 mt-2">{vendor.address}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Truck className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No vendor data available for this item</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Location Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <MapPin className="h-5 w-5 mr-2" />
              Storage Locations
            </CardTitle>
          </CardHeader>
          <CardContent>
            {locations.length > 0 ? (
              <DataTable data={locations} columns={locationColumns} />
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No location data available for this item</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}