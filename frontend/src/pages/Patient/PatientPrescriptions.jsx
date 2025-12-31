import { useQuery } from '@tanstack/react-query';
import { dashboardAPI } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Calendar, Clock } from 'lucide-react';

const PatientPrescriptions = () => {
  const { data: prescriptions, isLoading } = useQuery({
    queryKey: ['patient-prescriptions'],
    queryFn: () => dashboardAPI.getActivePrescriptions(),
  });

  const handleRenewalRequest = (prescriptionId) => {
    // This would trigger a notification to the doctor/pharmacist
    alert(`Renewal request sent for prescription #${prescriptionId}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Prescriptions</h1>
        <p className="text-muted-foreground">View and manage your prescriptions</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Prescriptions</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Loading...</p>
          ) : prescriptions?.length > 0 ? (
            <div className="space-y-4">
              {prescriptions.map((prescription) => (
                <div key={prescription.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <p className="font-medium text-lg">{prescription.medicationName}</p>
                      <Badge variant={prescription.status === 'active' ? 'default' : 'secondary'}>
                        {prescription.status}
                      </Badge>
                    </div>
                    {prescription.status === 'active' && prescription.needsRenewal && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRenewalRequest(prescription.id)}
                      >
                        Request Renewal
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Dosage</p>
                      <p className="font-medium">{prescription.dosage}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Frequency</p>
                      <p className="font-medium">{prescription.frequency}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Duration</p>
                      <p className="font-medium">{prescription.duration} days</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Quantity</p>
                      <p className="font-medium">{prescription.quantity}</p>
                    </div>
                  </div>

                  {prescription.instructions && (
                    <div className="mb-4">
                      <p className="text-sm text-muted-foreground">Instructions</p>
                      <p className="text-sm">{prescription.instructions}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-sm text-muted-foreground pt-4 border-t">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Started: {new Date(prescription.startDate).toLocaleDateString()}
                      </span>
                      {prescription.expiryDate && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Expires: {new Date(prescription.expiryDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <p className="font-medium">${prescription.totalPrice}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No prescriptions found</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PatientPrescriptions;

