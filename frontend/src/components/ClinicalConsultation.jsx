import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardAPI, patientAPI } from '@/services/api';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PrescriptionCreator from './PrescriptionCreator';
import usePrivacy from '@/hooks/usePrivacy';

const ClinicalConsultation = ({ open, onOpenChange, patientId }) => {
  const [activeTab, setActiveTab] = useState('history');
  const { PrivacyWrapper } = usePrivacy();

  const { data: patientData } = useQuery({
    queryKey: ['patient', patientId],
    queryFn: () => patientAPI.getById(patientId),
    enabled: !!patientId && open,
  });

  const { data: salesHistory } = useQuery({
    queryKey: ['patient-sales', patientId],
    queryFn: () => dashboardAPI.getPatientSalesHistory(patientId),
    enabled: !!patientId && open,
  });

  const { data: medicalHistory } = useQuery({
    queryKey: ['patient-history', patientId],
    queryFn: () => patientAPI.getMedicalHistory(patientId),
    enabled: !!patientId && open,
  });

  const handlePrescriptionSuccess = () => {
    setActiveTab('history');
    // Optionally close the modal or show success message
  };

  if (!patientId) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Clinical Consultation</DialogTitle>
          <DialogClose onClick={() => onOpenChange(false)} />
        </DialogHeader>

        {patientData && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Patient Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Name</p>
                    <PrivacyWrapper enabled={true}>
                      <p className="font-medium">{patientData.name}</p>
                    </PrivacyWrapper>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Age</p>
                    <p className="font-medium">{patientData.age || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{patientData.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium">{patientData.phone || 'N/A'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full">
                <TabsTrigger value="history">Sales History</TabsTrigger>
                <TabsTrigger value="medical">Medical History</TabsTrigger>
                <TabsTrigger value="prescription">New Prescription</TabsTrigger>
              </TabsList>

              <TabsContent value="history" className="mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Sales History (Medical History)</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {salesHistory?.length > 0 ? (
                        <div className="space-y-4">
                          {salesHistory.map((sale) => (
                            <div key={sale.id} className="border-b pb-4">
                              <div className="flex items-center justify-between mb-2">
                                <div>
                                  <PrivacyWrapper enabled={true}>
                                    <p className="font-medium">{sale.medicationName}</p>
                                  </PrivacyWrapper>
                                  <p className="text-sm text-muted-foreground">
                                    {sale.dosage} • {sale.frequency}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="font-medium">${sale.totalPrice}</p>
                                  <p className="text-sm text-muted-foreground">
                                    {new Date(sale.createdAt).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                              {sale.instructions && (
                                <PrivacyWrapper enabled={true}>
                                  <p className="text-sm text-muted-foreground">
                                    Instructions: {sale.instructions}
                                  </p>
                                </PrivacyWrapper>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground">No sales history found</p>
                      )}
                    </CardContent>
                  </Card>
              </TabsContent>

              <TabsContent value="medical" className="mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Medical History</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {medicalHistory?.records?.length > 0 ? (
                        <div className="space-y-4">
                          {medicalHistory.records.map((record) => (
                            <div key={record.id} className="border-b pb-4">
                              <PrivacyWrapper enabled={true}>
                                <p className="font-medium">{record.diagnosis}</p>
                              </PrivacyWrapper>
                              <p className="text-sm text-muted-foreground mt-1">
                                {record.notes}
                              </p>
                              <p className="text-xs text-muted-foreground mt-2">
                                {new Date(record.date).toLocaleDateString()}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground">No medical history found</p>
                      )}
                    </CardContent>
                  </Card>
              </TabsContent>

              <TabsContent value="prescription" className="mt-4">
                <PrescriptionCreator
                  patientId={patientId}
                  onSuccess={handlePrescriptionSuccess}
                  onCancel={() => setActiveTab('history')}
                />
              </TabsContent>
            </Tabs>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ClinicalConsultation;

