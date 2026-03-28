import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Calculator } from 'lucide-react';

export function InventoryCalculator() {
  const [reorderPoint, setReorderPoint] = useState({
    avgDailyUsage: '',
    leadTime: '',
    safetyStock: '',
    result: null as number | null,
  });

  const [eoq, setEoq] = useState({
    annualDemand: '',
    orderingCost: '',
    holdingCost: '',
    result: null as number | null,
  });

  const calculateReorderPoint = () => {
    const avg = parseFloat(reorderPoint.avgDailyUsage);
    const lead = parseFloat(reorderPoint.leadTime);
    const safety = parseFloat(reorderPoint.safetyStock);
    
    if (!isNaN(avg) && !isNaN(lead) && !isNaN(safety)) {
      const result = (avg * lead) + safety;
      setReorderPoint({ ...reorderPoint, result });
    }
  };

  const calculateEOQ = () => {
    const demand = parseFloat(eoq.annualDemand);
    const ordering = parseFloat(eoq.orderingCost);
    const holding = parseFloat(eoq.holdingCost);
    
    if (!isNaN(demand) && !isNaN(ordering) && !isNaN(holding) && holding !== 0) {
      const result = Math.sqrt((2 * demand * ordering) / holding);
      setEoq({ ...eoq, result });
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Reorder Point Calculator */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Reorder Point Calculator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Average Daily Usage</Label>
            <Input
              type="number"
              placeholder="10"
              value={reorderPoint.avgDailyUsage}
              onChange={(e) => setReorderPoint({ ...reorderPoint, avgDailyUsage: e.target.value })}
            />
          </div>
          <div>
            <Label>Lead Time (days)</Label>
            <Input
              type="number"
              placeholder="7"
              value={reorderPoint.leadTime}
              onChange={(e) => setReorderPoint({ ...reorderPoint, leadTime: e.target.value })}
            />
          </div>
          <div>
            <Label>Safety Stock</Label>
            <Input
              type="number"
              placeholder="20"
              value={reorderPoint.safetyStock}
              onChange={(e) => setReorderPoint({ ...reorderPoint, safetyStock: e.target.value })}
            />
          </div>
          <Button onClick={calculateReorderPoint} className="w-full">
            Calculate
          </Button>
          {reorderPoint.result !== null && (
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-600">Reorder Point</p>
              <p className="text-2xl font-semibold text-blue-600">
                {reorderPoint.result.toFixed(2)} units
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Economic Order Quantity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Economic Order Quantity (EOQ)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Annual Demand</Label>
            <Input
              type="number"
              placeholder="1000"
              value={eoq.annualDemand}
              onChange={(e) => setEoq({ ...eoq, annualDemand: e.target.value })}
            />
          </div>
          <div>
            <Label>Ordering Cost per Order ($)</Label>
            <Input
              type="number"
              placeholder="50"
              value={eoq.orderingCost}
              onChange={(e) => setEoq({ ...eoq, orderingCost: e.target.value })}
            />
          </div>
          <div>
            <Label>Annual Holding Cost per Unit ($)</Label>
            <Input
              type="number"
              placeholder="5"
              value={eoq.holdingCost}
              onChange={(e) => setEoq({ ...eoq, holdingCost: e.target.value })}
            />
          </div>
          <Button onClick={calculateEOQ} className="w-full">
            Calculate
          </Button>
          {eoq.result !== null && (
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-gray-600">Optimal Order Quantity</p>
              <p className="text-2xl font-semibold text-green-600">
                {eoq.result.toFixed(2)} units
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
