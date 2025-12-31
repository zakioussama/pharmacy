import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { salesAPI } from '@/services/api';
import { officeAPI } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const prescriptionSchema = z.object({
  patientId: z.string().min(1, 'Patient is required'),
  medicationId: z.string().min(1, 'Medication is required'),
  dosage: z.string().min(1, 'Dosage is required'),
  duration: z.number().min(1, 'Duration must be at least 1'),
  frequency: z.string().min(1, 'Frequency is required'),
  instructions: z.string().optional(),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
});

const PrescriptionCreator = ({ patientId, onSuccess, onCancel }) => {
  const queryClient = useQueryClient();
  
  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm({
    resolver: zodResolver(prescriptionSchema),
    defaultValues: {
      patientId: patientId || '',
      duration: 7,
      quantity: 1,
    },
  });

  // Fetch sales attributes (medication variants)
  const { data: attributes, isLoading: attributesLoading } = useQuery({
    queryKey: ['sales-attributes'],
    queryFn: () => salesAPI.getSalesAttributes(),
  });

  const selectedMedication = watch('medicationId');
  const selectedMedicationData = attributes?.medications?.find(
    (m) => m.id === selectedMedication
  );

  const createMutation = useMutation({
    mutationFn: (data) => salesAPI.create(data),
    onSuccess: async (data) => {
      // Log the action for audit
      await officeAPI.logAction('PRESCRIPTION_CREATED', {
        prescriptionId: data.id,
        patientId: data.patientId,
      });
      
      queryClient.invalidateQueries(['sales']);
      queryClient.invalidateQueries(['patient-sales', patientId]);
      onSuccess?.(data);
    },
  });

  const onSubmit = (data) => {
    const prescriptionData = {
      ...data,
      price: selectedMedicationData?.price || 0,
    };
    createMutation.mutate(prescriptionData);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Create Prescription</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="patientId">Patient ID</Label>
            <Input
              id="patientId"
              {...register('patientId')}
              disabled={!!patientId}
            />
            {errors.patientId && (
              <p className="text-sm text-destructive">{errors.patientId.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="medicationId">Medication</Label>
            <Select
              id="medicationId"
              {...register('medicationId')}
            >
              <option value="">Select medication</option>
              {attributesLoading ? (
                <option disabled>Loading...</option>
              ) : (
                attributes?.medications?.map((med) => (
                  <option key={med.id} value={med.id}>
                    {med.name} - {med.variant} ({med.dosage}) - ${med.price}
                  </option>
                ))
              )}
            </Select>
            {errors.medicationId && (
              <p className="text-sm text-destructive">{errors.medicationId.message}</p>
            )}
          </div>

          {selectedMedicationData && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dosage">Dosage</Label>
                  <Input
                    id="dosage"
                    {...register('dosage')}
                    placeholder={selectedMedicationData.dosage}
                  />
                  {errors.dosage && (
                    <p className="text-sm text-destructive">{errors.dosage.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    {...register('quantity', { valueAsNumber: true })}
                  />
                  {errors.quantity && (
                    <p className="text-sm text-destructive">{errors.quantity.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (days)</Label>
                  <Input
                    id="duration"
                    type="number"
                    {...register('duration', { valueAsNumber: true })}
                  />
                  {errors.duration && (
                    <p className="text-sm text-destructive">{errors.duration.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="frequency">Frequency</Label>
                  <Select id="frequency" {...register('frequency')}>
                    <option value="">Select frequency</option>
                    <option value="once-daily">Once Daily</option>
                    <option value="twice-daily">Twice Daily</option>
                    <option value="thrice-daily">Thrice Daily</option>
                    <option value="as-needed">As Needed</option>
                  </Select>
                  {errors.frequency && (
                    <p className="text-sm text-destructive">{errors.frequency.message}</p>
                  )}
                </div>
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label htmlFor="instructions">Instructions</Label>
            <Input
              id="instructions"
              {...register('instructions')}
              placeholder="Additional instructions for the patient"
            />
            {errors.instructions && (
              <p className="text-sm text-destructive">{errors.instructions.message}</p>
            )}
          </div>

          {selectedMedicationData && (
            <div className="p-4 bg-muted rounded-md">
              <p className="text-sm font-medium">Total Price: ${selectedMedicationData.price * (watch('quantity') || 1)}</p>
            </div>
          )}

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating...' : 'Create Prescription'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
};

export default PrescriptionCreator;

