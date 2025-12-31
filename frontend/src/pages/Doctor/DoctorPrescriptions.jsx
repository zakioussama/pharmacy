import { useQuery } from '@tanstack/react-query';
import { salesAPI } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import usePrivacy from '@/hooks/usePrivacy';
import { FileText } from 'lucide-react';

const DoctorPrescriptions = () => {
  const { PrivacyWrapper } = usePrivacy();

  const { data: prescriptions, isLoading } = useQuery({
    queryKey: ['doctor-prescriptions'],
    queryFn: () => salesAPI.getAll({ role: 'doctor' }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Prescriptions</h1>
        <p className="text-muted-foreground">Manage patient prescriptions</p>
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
                <div key={prescription.id} className="border-b pb-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <PrivacyWrapper enabled={true}>
                        <p className="font-medium">Patient: {prescription.patientName}</p>
                      </PrivacyWrapper>
                      <Badge variant={prescription.status === 'completed' ? 'default' : 'secondary'}>
                        {prescription.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {new Date(prescription.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <p className="text-sm text-muted-foreground">Medication</p>
                      <PrivacyWrapper enabled={true}>
                        <p className="font-medium">{prescription.medicationName}</p>
                      </PrivacyWrapper>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Dosage</p>
                      <p className="font-medium">{prescription.dosage} • {prescription.frequency}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Duration</p>
                      <p className="font-medium">{prescription.duration} days</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Price</p>
                      <p className="font-medium">${prescription.totalPrice}</p>
                    </div>
                  </div>
                  {prescription.instructions && (
                    <PrivacyWrapper enabled={true}>
                      <p className="text-sm text-muted-foreground mt-2">
                        Instructions: {prescription.instructions}
                      </p>
                    </PrivacyWrapper>
                  )}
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

export default DoctorPrescriptions;

