import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardAPI } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import ClinicalConsultation from '@/components/ClinicalConsultation';
import usePrivacy from '@/hooks/usePrivacy';
import { User, Calendar, Clock } from 'lucide-react';

const DoctorQueue = () => {
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [consultationOpen, setConsultationOpen] = useState(false);
  const { PrivacyWrapper } = usePrivacy();

  const { data: queueData, isLoading } = useQuery({
    queryKey: ['doctor-queue'],
    queryFn: () => dashboardAPI.getPatientQueue(),
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const handleConsultation = (patientId) => {
    setSelectedPatientId(patientId);
    setConsultationOpen(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Patient Queue</h1>
        <p className="text-muted-foreground">Patients waiting for consultation</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Queue</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Loading...</p>
          ) : queueData?.patients?.length > 0 ? (
            <div className="space-y-4">
              {queueData.patients.map((patient, index) => (
                <div
                  key={patient.id}
                  className="flex items-center justify-between border-b pb-4"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground font-bold">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <PrivacyWrapper enabled={true}>
                          <p className="font-medium">{patient.name}</p>
                        </PrivacyWrapper>
                        {patient.priority && (
                          <Badge variant={patient.priority === 'urgent' ? 'destructive' : 'secondary'}>
                            {patient.priority}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          ID: {patient.id}
                        </span>
                        {patient.appointmentTime && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(patient.appointmentTime).toLocaleTimeString()}
                          </span>
                        )}
                        {patient.waitTime && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Waiting: {patient.waitTime} min
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button onClick={() => handleConsultation(patient.id)}>
                    Start Consultation
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No patients in queue</p>
          )}
        </CardContent>
      </Card>

      <ClinicalConsultation
        open={consultationOpen}
        onOpenChange={setConsultationOpen}
        patientId={selectedPatientId}
      />
    </div>
  );
};

export default DoctorQueue;

