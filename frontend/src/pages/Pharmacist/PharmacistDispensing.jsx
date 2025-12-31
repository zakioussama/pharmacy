import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inventoryAPI, officeAPI } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Pill } from 'lucide-react';

const PharmacistDispensing = () => {
  const queryClient = useQueryClient();
  const [selectedItems, setSelectedItems] = useState([]);
  const [prescriptionId, setPrescriptionId] = useState('');

  const { data: pendingPrescriptions } = useQuery({
    queryKey: ['pharmacist-pending-prescriptions'],
    queryFn: () => inventoryAPI.getAll({ status: 'pending' }),
  });

  const { data: availableInventory } = useQuery({
    queryKey: ['pharmacist-available-inventory'],
    queryFn: () => inventoryAPI.getAll({ available: true }),
  });

  const dispenseMutation = useMutation({
    mutationFn: (data) => inventoryAPI.dispense(data),
    onSuccess: async (data) => {
      // Log the action for audit
      await officeAPI.logAction('MEDICATION_DISPENSED', {
        prescriptionId: data.prescriptionId,
        items: data.items,
      });

      queryClient.invalidateQueries(['pharmacist-pending-prescriptions']);
      queryClient.invalidateQueries(['pharmacist-available-inventory']);
      queryClient.invalidateQueries(['pharmacist-inventory']);
      
      // Reset form
      setSelectedItems([]);
      setPrescriptionId('');
      alert('Medication dispensed successfully');
    },
  });

  const handleDispense = () => {
    if (!prescriptionId || selectedItems.length === 0) {
      alert('Please select a prescription and items to dispense');
      return;
    }

    dispenseMutation.mutate({
      prescriptionId,
      items: selectedItems.map(item => ({
        inventoryId: item.id,
        quantity: item.quantity,
      })),
    });
  };

  const addItem = (item) => {
    const existingIndex = selectedItems.findIndex(i => i.id === item.id);
    if (existingIndex >= 0) {
      const updated = [...selectedItems];
      updated[existingIndex].quantity += 1;
      setSelectedItems(updated);
    } else {
      setSelectedItems([...selectedItems, { ...item, quantity: 1 }]);
    }
  };

  const removeItem = (itemId) => {
    setSelectedItems(selectedItems.filter(item => item.id !== itemId));
  };

  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeItem(itemId);
      return;
    }
    setSelectedItems(
      selectedItems.map(item =>
        item.id === itemId ? { ...item, quantity } : item
      )
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dispensing Interface</h1>
        <p className="text-muted-foreground">Handle prescription fulfillment</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Available Inventory */}
        <Card>
          <CardHeader>
            <CardTitle>Available Inventory</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {availableInventory?.items?.length > 0 ? (
                availableInventory.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between border-b pb-2"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Stock: {item.quantity} | {item.dosage}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => addItem(item)}
                      disabled={item.quantity === 0}
                    >
                      Add
                    </Button>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground">No available inventory</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Dispensing Cart */}
        <Card>
          <CardHeader>
            <CardTitle>Dispensing Cart</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="prescriptionId">Prescription ID</Label>
              <Input
                id="prescriptionId"
                value={prescriptionId}
                onChange={(e) => setPrescriptionId(e.target.value)}
                placeholder="Enter prescription ID"
              />
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {selectedItems.length > 0 ? (
                selectedItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between border rounded-lg p-3"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">{item.dosage}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        -
                      </Button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.quantity}
                      >
                        +
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => removeItem(item.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  No items selected
                </p>
              )}
            </div>

            <Button
              className="w-full"
              onClick={handleDispense}
              disabled={dispenseMutation.isPending || selectedItems.length === 0 || !prescriptionId}
            >
              {dispenseMutation.isPending ? 'Dispensing...' : 'Dispense Medication'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Pending Prescriptions */}
      <Card>
        <CardHeader>
          <CardTitle>Pending Prescriptions</CardTitle>
        </CardHeader>
        <CardContent>
          {pendingPrescriptions?.items?.length > 0 ? (
            <div className="space-y-4">
              {pendingPrescriptions.items.map((prescription) => (
                <div
                  key={prescription.id}
                  className="flex items-center justify-between border-b pb-4"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Pill className="h-4 w-4 text-muted-foreground" />
                      <p className="font-medium">Prescription #{prescription.id}</p>
                      <Badge variant="secondary">{prescription.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Patient: {prescription.patientName} • Created: {new Date(prescription.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    onClick={() => setPrescriptionId(prescription.id)}
                    variant="outline"
                  >
                    Select
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No pending prescriptions</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PharmacistDispensing;

