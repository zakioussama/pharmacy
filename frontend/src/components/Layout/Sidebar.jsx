import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Pill, 
  FileText, 
  Bell, 
  Settings,
  LogOut,
  Clock,
  Eye,
  EyeOff
} from 'lucide-react';
import useAuthStore, { ROLES } from '@/store/authStore';
import usePrivacyStore from '@/store/privacyStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { officeAPI } from '@/services/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { role, logout, user } = useAuthStore();
  const { privacyMode, togglePrivacyMode } = usePrivacyStore();
  const queryClient = useQueryClient();
  const [attendanceLoading, setAttendanceLoading] = useState(false);

  // Get attendance status for staff (Admin, Doctor, Pharmacist)
  const { data: attendanceStatus } = useQuery({
    queryKey: ['attendance-status'],
    queryFn: () => officeAPI.getAttendanceStatus(),
    enabled: role !== ROLES.PATIENT,
  });

  const checkInMutation = useMutation({
    mutationFn: () => officeAPI.checkIn(),
    onSuccess: () => {
      queryClient.invalidateQueries(['attendance-status']);
    },
  });

  const checkOutMutation = useMutation({
    mutationFn: () => officeAPI.checkOut(),
    onSuccess: () => {
      queryClient.invalidateQueries(['attendance-status']);
    },
  });

  const handleAttendance = async () => {
    setAttendanceLoading(true);
    try {
      if (attendanceStatus?.checkedIn) {
        await checkOutMutation.mutateAsync();
      } else {
        await checkInMutation.mutateAsync();
      }
    } finally {
      setAttendanceLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  // Role-based menu items
  const getMenuItems = () => {
    switch (role) {
      case ROLES.ADMIN:
        return [
          { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
          { path: '/admin/finance', label: 'Finance Reports', icon: FileText },
          { path: '/admin/attendance', label: 'Attendance', icon: Clock },
          { path: '/admin/audit', label: 'Audit Log', icon: FileText },
        ];
      case ROLES.DOCTOR:
        return [
          { path: '/doctor', label: 'Dashboard', icon: LayoutDashboard },
          { path: '/doctor/queue', label: 'Patient Queue', icon: Users },
          { path: '/doctor/prescriptions', label: 'Prescriptions', icon: FileText },
        ];
      case ROLES.PHARMACIST:
        return [
          { path: '/pharmacist', label: 'Dashboard', icon: LayoutDashboard },
          { path: '/pharmacist/inventory', label: 'Inventory', icon: Pill },
          { path: '/pharmacist/dispensing', label: 'Dispensing', icon: Pill },
        ];
      case ROLES.PATIENT:
        return [
          { path: '/patient', label: 'Dashboard', icon: LayoutDashboard },
          { path: '/patient/prescriptions', label: 'My Prescriptions', icon: FileText },
          { path: '/patient/records', label: 'Medical Records', icon: FileText },
        ];
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  return (
    <div className="flex flex-col h-screen w-64 bg-card border-r border-border">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h1 className="text-xl font-bold text-foreground">Clinic & Pharmacy</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {user?.name || user?.email || 'User'}
        </p>
        <Badge variant="secondary" className="mt-2">
          {role}
        </Badge>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-2 rounded-md transition-colors ${
                isActive(item.path)
                  ? 'bg-primary text-primary-foreground'
                  : 'text-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Actions */}
      <div className="p-4 border-t border-border space-y-2">
        {/* Privacy Mode Toggle */}
        <Button
          variant="ghost"
          className="w-full justify-start"
          onClick={togglePrivacyMode}
        >
          {privacyMode ? (
            <>
              <EyeOff className="h-4 w-4 mr-2" />
              Privacy Mode: ON
            </>
          ) : (
            <>
              <Eye className="h-4 w-4 mr-2" />
              Privacy Mode: OFF
            </>
          )}
        </Button>

        {/* Attendance (Staff only) */}
        {role !== ROLES.PATIENT && (
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={handleAttendance}
            disabled={attendanceLoading}
          >
            <Clock className="h-4 w-4 mr-2" />
            {attendanceStatus?.checkedIn ? 'Check Out' : 'Check In'}
          </Button>
        )}

        {/* Settings */}
        <Button variant="ghost" className="w-full justify-start" asChild>
          <Link to="/settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Link>
        </Button>

        {/* Logout */}
        <Button
          variant="ghost"
          className="w-full justify-start text-destructive hover:text-destructive"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;

