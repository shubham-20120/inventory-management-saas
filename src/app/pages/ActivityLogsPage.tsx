import React, { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { PageHeader } from '../components/PageHeader';
import { DataTable, Column } from '../components/DataTable';
import { SearchBar } from '../components/SearchBar';
import { Download } from 'lucide-react';
import { getActivityLogs, getInventory } from '../services/dataService';
import { mockUsers } from '../data/mockData';
import type { ActivityLog, InventoryItem } from '../types';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface ActivityLogWithDetails extends ActivityLog {
  itemName: string;
  userName: string;
}

export function ActivityLogsPage() {
  const [logs, setLogs] = useState<ActivityLogWithDetails[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<ActivityLogWithDetails[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAction, setFilterAction] = useState<string>('all');

  useEffect(() => {
    loadLogs();
  }, []);

  useEffect(() => {
    filterLogs();
  }, [logs, searchQuery, filterAction]);

  const loadLogs = async () => {
    const [logData, inventoryData] = await Promise.all([
      getActivityLogs(),
      getInventory(),
    ]);

    const logsWithDetails = logData.map((log) => ({
      ...log,
      itemName: inventoryData.find((i) => i.id === log.itemId)?.name || 'Unknown Item',
      userName: mockUsers.find((u) => u.id === log.userId)?.name || 'Unknown User',
    }));

    setLogs(logsWithDetails);
  };

  const filterLogs = () => {
    let filtered = [...logs];

    if (searchQuery) {
      filtered = filtered.filter(
        (log) =>
          log.itemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          log.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          log.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterAction && filterAction !== 'all') {
      filtered = filtered.filter((log) => log.action === filterAction);
    }

    setFilteredLogs(filtered);
  };

  const handleExport = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredLogs);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Activity Logs');
    XLSX.writeFile(workbook, `activity_logs_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Activity logs exported successfully');
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'added':
        return 'bg-green-500';
      case 'removed':
        return 'bg-red-500';
      case 'updated':
        return 'bg-blue-500';
      case 'quantity_changed':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const columns: Column<ActivityLogWithDetails>[] = [
    {
      key: 'itemName',
      header: 'Item',
      width: '20%',
    },
    {
      key: 'action',
      header: 'Action',
      width: '15%',
      render: (log) => (
        <Badge variant="default" className={`capitalize ${getActionColor(log.action)}`}>
          {log.action.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      key: 'quantityChange',
      header: 'Quantity Change',
      width: '12%',
      render: (log) => (
        <span className={log.quantityChange > 0 ? 'text-green-600 font-medium' : log.quantityChange < 0 ? 'text-red-600 font-medium' : ''}>
          {log.quantityChange > 0 ? '+' : ''}{log.quantityChange}
        </span>
      ),
    },
    {
      key: 'userName',
      header: 'User',
      width: '15%',
    },
    {
      key: 'description',
      header: 'Description',
      width: '25%',
    },
    {
      key: 'timestamp',
      header: 'Timestamp',
      width: '13%',
      render: (log) => format(new Date(log.timestamp), 'MMM dd, yyyy HH:mm'),
    },
  ];

  return (
    <Layout>
      <PageHeader
        title="Activity Logs"
        description="Track all inventory changes and updates"
      />

      <div className="flex gap-4 mb-6">
        <div className="flex-1">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search logs by item, user, or description..."
          />
        </div>
        <Select value={filterAction} onValueChange={setFilterAction}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by action" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Actions</SelectItem>
            <SelectItem value="added">Added</SelectItem>
            <SelectItem value="removed">Removed</SelectItem>
            <SelectItem value="updated">Updated</SelectItem>
            <SelectItem value="quantity_changed">Quantity Changed</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      <DataTable data={filteredLogs} columns={columns} />

      {filteredLogs.length > 0 && (
        <div className="mt-4 text-sm text-gray-500 text-center">
          Showing {filteredLogs.length} of {logs.length} activity logs
        </div>
      )}
    </Layout>
  );
}
