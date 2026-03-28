import React, { useState } from 'react';
import { Layout } from '../components/Layout';
import { PageHeader } from '../components/PageHeader';
import { DataTable, Column } from '../components/DataTable';
import { processAIQuery } from '../services/dataService';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Sparkles, Send, Lightbulb } from 'lucide-react';
import { toast } from 'sonner';

export function AIQueryPage() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    result: any[];
    type: 'inventory' | 'location' | 'vendor' | 'general';
    message: string;
  } | null>(null);

  const exampleQueries = [
    'Which items are low in stock?',
    'Where is the motor belt located?',
    'Show items with quantity less than 10',
    'Show all items in category Bearings',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      const response = await processAIQuery(query);
      setResult(response);
    } catch (error) {
      toast.error('An error occurred while processing your query');
    } finally {
      setLoading(false);
    }
  };

  const handleExampleClick = (exampleQuery: string) => {
    setQuery(exampleQuery);
  };

  const inventoryColumns: Column<any>[] = [
    {
      key: 'name',
      header: 'Item Name',
      width: '25%',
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

  const locationColumns: Column<any>[] = [
    {
      key: 'name',
      header: 'Item Name',
      width: '25%',
    },
    {
      key: 'warehouse',
      header: 'Warehouse',
      width: '12%',
    },
    {
      key: 'rack',
      header: 'Rack',
      width: '10%',
    },
    {
      key: 'shelf',
      header: 'Shelf',
      width: '10%',
    },
    {
      key: 'bin',
      header: 'Bin',
      width: '10%',
    },
    {
      key: 'locationCode',
      header: 'Location Code',
      width: '15%',
      render: (item) => <Badge variant="outline">{item.locationCode}</Badge>,
    },
    {
      key: 'quantity',
      header: 'Quantity',
      width: '12%',
      render: (item) => `${item.quantity} ${item.unit || ''}`,
    },
  ];

  return (
    <Layout>
      <PageHeader
        title="AI Query"
        description="Ask questions about your inventory in natural language"
      />

      {/* Info Card */}
      <Card className="mb-6 bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <Lightbulb className="h-5 w-5 text-blue-600 mt-1 flex-shrink-0" />
            <div>
              <p className="text-sm text-blue-800 font-medium mb-2">
                Ask questions about your inventory in natural language
              </p>
              <p className="text-xs text-blue-700">
                Note: This AI feature is read-only and cannot modify inventory data. It's designed to help you quickly find and analyze inventory information.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Query Input */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Sparkles className="h-5 w-5 mr-2 text-purple-600" />
            Ask a Question
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex gap-2">
              <Input
                type="text"
                placeholder="e.g., Which items are low in stock?"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1"
              />
              <Button type="submit" disabled={loading}>
                <Send className="h-4 w-4 mr-2" />
                {loading ? 'Processing...' : 'Ask'}
              </Button>
            </div>

            {/* Example Queries */}
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Example queries:</p>
              <div className="flex flex-wrap gap-2">
                {exampleQueries.map((example, index) => (
                  <Button
                    key={index}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleExampleClick(example)}
                    className="text-xs"
                  >
                    {example}
                  </Button>
                ))}
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Results</CardTitle>
              <Badge variant="outline" className="capitalize">
                {result.type}
              </Badge>
            </div>
            <p className="text-sm text-gray-600 mt-2">{result.message}</p>
          </CardHeader>
          <CardContent>
            {result.result.length > 0 ? (
              <DataTable
                data={result.result}
                columns={result.type === 'location' ? locationColumns : inventoryColumns}
              />
            ) : (
              <div className="text-center py-8 text-gray-500">
                No results found for your query
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {!result && (
        <div className="text-center py-12 text-gray-400">
          <Sparkles className="h-16 w-16 mx-auto mb-4 opacity-50" />
          <p>Ask a question to see results</p>
        </div>
      )}
    </Layout>
  );
}
