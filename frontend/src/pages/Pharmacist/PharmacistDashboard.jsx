import { useQuery } from '@tanstack/react-query';
import { dashboardAPI } from '@/services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Pill, AlertTriangle, Package } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const PharmacistDashboard = () => {
  const { data: inventoryData } = useQuery({
    queryKey: ['pharmacist-inventory'],
    queryFn: () => dashboardAPI.getInventory(),
  });

  const { data: lowStockAlerts } = useQuery({
    queryKey: ['pharmacist-low-stock'],
    queryFn: () => dashboardAPI.getLowStockAlerts(),
  });

  const stats = [
    {
      title: 'Total Products',
      value: inventoryData?.totalProducts || 0,
      icon: Package,
      description: 'In inventory',
    },
    {
      title: 'Low Stock Items',
      value: lowStockAlerts?.count || 0,
      icon: AlertTriangle,
      description: 'Need restocking',
      variant: lowStockAlerts?.count > 0 ? 'destructive' : 'default',
    },
    {
      title: 'Available Items',
      value: inventoryData?.availableItems || 0,
      icon: Pill,
      description: 'Ready to dispense',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Pharmacist Dashboard</h1>
        <p className="text-muted-foreground">Inventory management and dispensing</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.variant === 'destructive' ? 'text-destructive' : 'text-muted-foreground'}`} />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${stat.variant === 'destructive' ? 'text-destructive' : ''}`}>
                  {stat.value}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Low Stock Alerts */}
      {lowStockAlerts?.items?.length > 0 && (
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Low Stock Alerts</CardTitle>
            <CardDescription>Items that need immediate attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {lowStockAlerts.items.slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-center justify-between border-b pb-2">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Current: {item.quantity} | Minimum: {item.minimumStock}
                    </p>
                  </div>
                  <Badge variant="destructive">Low Stock</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PharmacistDashboard;

