import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardAPI } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle } from 'lucide-react';

const PharmacistInventory = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const { data: inventoryData, isLoading } = useQuery({
    queryKey: ['pharmacist-inventory', searchTerm],
    queryFn: () => dashboardAPI.getInventory({ search: searchTerm }),
    refetchInterval: 30000, // Refetch every 30 seconds for real-time updates
  });

  const { data: lowStockAlerts } = useQuery({
    queryKey: ['pharmacist-low-stock'],
    queryFn: () => dashboardAPI.getLowStockAlerts(),
  });

  const lowStockIds = new Set(lowStockAlerts?.items?.map(item => item.id) || []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Inventory Management</h1>
        <p className="text-muted-foreground">Real-time inventory view</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="search">Search Inventory</Label>
        <Input
          id="search"
          placeholder="Search by name, SKU, or category..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account Inventory</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Loading...</p>
          ) : inventoryData?.items?.length > 0 ? (
            <div className="space-y-4">
              {inventoryData.items.map((item) => {
                const isLowStock = lowStockIds.has(item.id);
                const stockPercentage = (item.quantity / item.maximumStock) * 100;

                return (
                  <div
                    key={item.id}
                    className={`border rounded-lg p-4 ${
                      isLowStock ? 'border-destructive bg-destructive/5' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{item.name}</p>
                        {isLowStock ? (
                          <Badge variant="destructive" className="flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            Low Stock
                          </Badge>
                        ) : (
                          <Badge variant="default" className="flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" />
                            In Stock
                          </Badge>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-medium">SKU: {item.sku}</p>
                        <p className="text-sm text-muted-foreground">{item.category}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mt-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Current Stock</p>
                        <p className="text-lg font-bold">{item.quantity}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Minimum Stock</p>
                        <p className="text-lg font-bold">{item.minimumStock}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Maximum Stock</p>
                        <p className="text-lg font-bold">{item.maximumStock}</p>
                      </div>
                    </div>

                    {/* Stock Level Bar */}
                    <div className="mt-4">
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>Stock Level</span>
                        <span>{stockPercentage.toFixed(0)}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            isLowStock
                              ? 'bg-destructive'
                              : stockPercentage > 50
                              ? 'bg-green-500'
                              : 'bg-yellow-500'
                          }`}
                          style={{ width: `${Math.min(stockPercentage, 100)}%` }}
                        />
                      </div>
                    </div>

                    {item.location && (
                      <p className="text-sm text-muted-foreground mt-2">
                        Location: {item.location}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-muted-foreground">No inventory items found</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PharmacistInventory;

