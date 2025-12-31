import { useQuery } from '@tanstack/react-query';
import { dashboardAPI, patientAPI } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, Calendar } from 'lucide-react';
import usePrivacy from '@/hooks/usePrivacy';

const PatientRecords = () => {
  const { PrivacyWrapper } = usePrivacy();

  const { data: records, isLoading } = useQuery({
    queryKey: ['patient-records'],
    queryFn: () => dashboardAPI.getPatientRecords(),
  });

  const { data: medicalHistory } = useQuery({
    queryKey: ['patient-medical-history'],
    queryFn: () => patientAPI.getMedicalHistory(records?.patientId),
    enabled: !!records?.patientId,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Medical Records</h1>
        <p className="text-muted-foreground">Your complete medical history</p>
      </div>

      {/* Medical History */}
      <Card>
        <CardHeader>
          <CardTitle>Medical History</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Loading...</p>
          ) : medicalHistory?.records?.length > 0 ? (
            <div className="space-y-4">
              {medicalHistory.records.map((record) => (
                <div key={record.id} className="border-b pb-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <p className="font-medium">
                        {new Date(record.date).toLocaleDateString()}
                      </p>
                      {record.type && (
                        <Badge variant="outline">{record.type}</Badge>
                      )}
                    </div>
                  </div>
                  <PrivacyWrapper enabled={true}>
                    <p className="font-medium mt-2">{record.diagnosis}</p>
                  </PrivacyWrapper>
                  {record.notes && (
                    <p className="text-sm text-muted-foreground mt-1">{record.notes}</p>
                  )}
                  {record.provider && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Provider: {record.provider}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No medical records found</p>
          )}
        </CardContent>
      </Card>

      {/* Prescription History */}
      <Card>
        <CardHeader>
          <CardTitle>Prescription History</CardTitle>
        </CardHeader>
        <CardContent>
          {records?.prescriptions?.length > 0 ? (
            <div className="space-y-4">
              {records.prescriptions.map((prescription) => (
                <div key={prescription.id} className="flex items-center justify-between border-b pb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <p className="font-medium">{prescription.medicationName}</p>
                      <Badge variant={prescription.status === 'completed' ? 'default' : 'secondary'}>
                        {prescription.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {prescription.dosage} • {prescription.frequency}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">
                      {new Date(prescription.date).toLocaleDateString()}
                    </p>
                    <p className="text-sm font-medium">${prescription.totalPrice}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No prescription history found</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PatientRecords;

