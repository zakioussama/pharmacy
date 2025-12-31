import { useQuery } from '@tanstack/react-query';
import { dashboardAPI } from '@/services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DollarSign, TrendingUp, Users, FileText } from 'lucide-react';

const AdminDashboard = () => {
  const today = new Date().toISOString().split('T')[0];
  
  const { data: financeData } = useQuery({
    queryKey: ['admin-finance', today],
    queryFn: () => dashboardAPI.getDailyFinanceReports(today),
  });

  const { data: profitabilityData } = useQuery({
    queryKey: ['admin-profitability'],
    queryFn: () => dashboardAPI.getProductProfitability('monthly'),
  });

  const { data: attendanceData } = useQuery({
    queryKey: ['admin-attendance', today],
    queryFn: () => dashboardAPI.getAgentAttendance(today),
  });

  const { data: auditLogData } = useQuery({
    queryKey: ['admin-audit'],
    queryFn: () => dashboardAPI.getAuditLog({ limit: 10 }),
  });

  const stats = [
    {
      title: 'Daily Income',
      value: `$${financeData?.income?.toLocaleString() || '0'}`,
      icon: DollarSign,
      description: 'Total income today',
    },
    {
      title: 'Daily Expenses',
      value: `$${financeData?.expenses?.toLocaleString() || '0'}`,
      icon: TrendingUp,
      description: 'Total expenses today',
    },
    {
      title: 'Active Staff',
      value: attendanceData?.activeCount || 0,
      icon: Users,
      description: 'Checked in today',
    },
    {
      title: 'Audit Entries',
      value: auditLogData?.total || 0,
      icon: FileText,
      description: 'Total audit logs',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Overview of clinic operations</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Finance Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Finance</CardTitle>
            <CardDescription>Income vs Expenses</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={financeData?.dailyBreakdown || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="income" fill="#8884d8" name="Income" />
                <Bar dataKey="expenses" fill="#82ca9d" name="Expenses" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Profitability Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Product Profitability</CardTitle>
            <CardDescription>Monthly profit analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={profitabilityData?.products || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="profit" stroke="#8884d8" name="Profit" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Audit Log */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Audit Log</CardTitle>
          <CardDescription>Latest system activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {auditLogData?.logs?.length > 0 ? (
              auditLogData.logs.map((log) => (
                <div key={log.id} className="flex items-center justify-between border-b pb-2">
                  <div>
                    <p className="font-medium">{log.action}</p>
                    <p className="text-sm text-muted-foreground">{log.details}</p>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {new Date(log.timestamp).toLocaleString()}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground">No audit logs found</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;

