import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardAPI } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import usePrivacy from '@/hooks/usePrivacy';

const AdminAttendance = () => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const { PrivacyWrapper } = usePrivacy();

  const { data: attendanceData, isLoading } = useQuery({
    queryKey: ['admin-attendance', date],
    queryFn: () => dashboardAPI.getAgentAttendance(date),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Agent Attendance</h1>
        <p className="text-muted-foreground">Staff attendance logs</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="date">Date</Label>
        <Input
          id="date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Attendance Log</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Loading...</p>
          ) : attendanceData?.logs?.length > 0 ? (
            <div className="space-y-4">
              {attendanceData.logs.map((log) => (
                <div key={log.id} className="flex items-center justify-between border-b pb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <PrivacyWrapper enabled={true}>
                        <p className="font-medium">{log.agentName}</p>
                      </PrivacyWrapper>
                      <Badge variant={log.checkedIn ? 'default' : 'secondary'}>
                        {log.checkedIn ? 'Checked In' : 'Checked Out'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {log.role} • {log.department || 'N/A'}
                    </p>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {new Date(log.timestamp).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No attendance records found</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminAttendance;

