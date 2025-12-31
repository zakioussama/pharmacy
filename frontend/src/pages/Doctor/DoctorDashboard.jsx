import { useQuery } from '@tanstack/react-query';
import { dashboardAPI } from '@/services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, FileText, Clock } from 'lucide-react';

const DoctorDashboard = () => {
  const { data: queueData } = useQuery({
    queryKey: ['doctor-queue'],
    queryFn: () => dashboardAPI.getPatientQueue(),
  });

  const stats = [
    {
      title: 'Patients in Queue',
      value: queueData?.queueCount || 0,
      icon: Users,
      description: 'Waiting for consultation',
    },
    {
      title: 'Today\'s Consultations',
      value: queueData?.todayCount || 0,
      icon: FileText,
      description: 'Completed today',
    },
    {
      title: 'Average Wait Time',
      value: `${queueData?.avgWaitTime || 0} min`,
      icon: Clock,
      description: 'Current wait time',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Doctor Dashboard</h1>
        <p className="text-muted-foreground">Patient management and consultations</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-3">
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

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="cursor-pointer hover:bg-accent transition-colors">
              <CardHeader>
                <CardTitle className="text-lg">View Patient Queue</CardTitle>
                <CardDescription>See patients waiting for consultation</CardDescription>
              </CardHeader>
            </Card>
            <Card className="cursor-pointer hover:bg-accent transition-colors">
              <CardHeader>
                <CardTitle className="text-lg">Manage Prescriptions</CardTitle>
                <CardDescription>Create and review prescriptions</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DoctorDashboard;

