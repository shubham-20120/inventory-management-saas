import React, { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { PageHeader } from '../components/PageHeader';
import { SearchBar } from '../components/SearchBar';
import { DataTable, Column } from '../components/DataTable';
import { getInventory, getInventoryLocations, getLocations } from '../services/dataService';
import type { InventoryItem, InventoryLocation, Location } from '../types';
import { MapPin, Download } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';

interface LocationResult {
  itemId: string;
  itemName: string;
  sku: string;
  warehouse: string;
  rack: string;
  shelf: string;
  bin: string;
  locationCode: string;
  quantity: number;
  unit: string;
}

export function LocationFinderPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [allResults, setAllResults] = useState<LocationResult[]>([]);
  const [filteredResults, setFilteredResults] = useState<LocationResult[]>([]);

  useEffect(() => {
    loadAllLocations();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const filtered = allResults.filter(
        (result) =>
          result.itemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          result.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
          result.locationCode.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredResults(filtered);
    } else {
      setFilteredResults(allResults);
    }
  }, [searchQuery, allResults]);

  const loadAllLocations = async () => {
    const inventory = await getInventory();
    const inventoryLocations = await getInventoryLocations();
    const locations = await getLocations();

    const results: LocationResult[] = [];

    inventoryLocations.forEach((invLoc) => {
      const item = inventory.find((i) => i.id === invLoc.itemId);
      const location = locations.find((l) => l.id === invLoc.locationId);

      if (item && location) {
        results.push({
          itemId: item.id,
          itemName: item.name,
          sku: item.sku,
          warehouse: location.warehouse,
          rack: location.rack,
          shelf: location.shelf,
          bin: location.bin,
          locationCode: location.locationCode,
          quantity: invLoc.quantity,
          unit: item.unit,
        });
      }
    });

    setAllResults(results);
  };

  const handleExport = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredResults);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Locations');
    XLSX.writeFile(workbook, `inventory_locations_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Location data exported successfully');
  };

  const columns: Column<LocationResult>[] = [
    {
      key: 'itemName',
      header: 'Item Name',
      width: '25%',
    },
    {
      key: 'sku',
      header: 'SKU',
      width: '12%',
    },
    {
      key: 'warehouse',
      header: 'Warehouse',
      width: '10%',
    },
    {
      key: 'rack',
      header: 'Rack',
      width: '8%',
    },
    {
      key: 'shelf',
      header: 'Shelf',
      width: '8%',
    },
    {
      key: 'bin',
      header: 'Bin',
      width: '8%',
    },
    {
      key: 'locationCode',
      header: 'Location Code',
      width: '12%',
      render: (result) => (
        <Badge variant="outline" className="font-mono">
          {result.locationCode}
        </Badge>
      ),
    },
    {
      key: 'quantity',
      header: 'Quantity',
      width: '12%',
      render: (result) => `${result.quantity} ${result.unit}`,
    },
  ];

  return (
    <Layout>
      <PageHeader
        title="Location Finder"
        description="Search and find the location of any inventory item"
      />

      <div className="mb-6 flex gap-4">
        <div className="flex-1">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by item name, SKU, or location code..."
          />
        </div>
        <Button variant="outline" onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      {searchQuery && (
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-2">
          <MapPin className="h-5 w-5 text-blue-600" />
          <p className="text-blue-800">
            {filteredResults.length > 0
              ? `Found ${filteredResults.length} location${filteredResults.length !== 1 ? 's' : ''} for "${searchQuery}"`
              : `No locations found for "${searchQuery}"`}
          </p>
        </div>
      )}

      <DataTable data={filteredResults} columns={columns} idKey="locationCode" />

      {!searchQuery && allResults.length > 0 && (
        <div className="mt-4 text-center text-sm text-gray-500">
          Showing all {allResults.length} inventory locations. Use search to filter results.
        </div>
      )}
    </Layout>
  );
}
