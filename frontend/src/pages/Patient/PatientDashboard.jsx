import { useQuery } from '@tanstack/react-query';
import { dashboardAPI } from '@/services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, Bell, Calendar } from 'lucide-react';

const PatientDashboard = () => {
  const { data: records } = useQuery({
    queryKey: ['patient-records'],
    queryFn: () => dashboardAPI.getPatientRecords(),
  });

  const { data: activePrescriptions } = useQuery({
    queryKey: ['patient-prescriptions'],
    queryFn: () => dashboardAPI.getActivePrescriptions(),
  });

  const stats = [
    {
      title: 'Active Prescriptions',
      value: activePrescriptions?.length || 0,
      icon: FileText,
      description: 'Current medications',
    },
    {
      title: 'Medical Records',
      value: records?.totalRecords || 0,
      icon: FileText,
      description: 'Total records',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Patient Portal</h1>
        <p className="text-muted-foreground">Your healthcare information</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2">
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

      {/* Recent Prescriptions */}
      <Card>
        <CardHeader>
          <CardTitle>Active Prescriptions</CardTitle>
          <CardDescription>Your current medications</CardDescription>
        </CardHeader>
        <CardContent>
          {activePrescriptions?.length > 0 ? (
            <div className="space-y-4">
              {activePrescriptions.slice(0, 5).map((prescription) => (
                <div key={prescription.id} className="flex items-center justify-between border-b pb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{prescription.medicationName}</p>
                      <Badge variant={prescription.status === 'active' ? 'default' : 'secondary'}>
                        {prescription.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {prescription.dosage} • {prescription.frequency}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Duration: {prescription.duration} days
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">
                      {new Date(prescription.startDate).toLocaleDateString()}
                    </p>
                    {prescription.expiryDate && (
                      <p className="text-xs text-muted-foreground">
                        Expires: {new Date(prescription.expiryDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No active prescriptions</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PatientDashboard;

