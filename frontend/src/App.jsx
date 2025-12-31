import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { ROLES } from './store/authStore';
import useAuthStore from './store/authStore';

// Auth Pages
import LoginPage from './pages/Auth/LoginPage';

// Admin Pages
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminFinance from './pages/Admin/AdminFinance';
import AdminAttendance from './pages/Admin/AdminAttendance';
import AdminAudit from './pages/Admin/AdminAudit';

// Doctor Pages
import DoctorDashboard from './pages/Doctor/DoctorDashboard';
import DoctorQueue from './pages/Doctor/DoctorQueue';
import DoctorPrescriptions from './pages/Doctor/DoctorPrescriptions';

// Pharmacist Pages
import PharmacistDashboard from './pages/Pharmacist/PharmacistDashboard';
import PharmacistInventory from './pages/Pharmacist/PharmacistInventory';
import PharmacistDispensing from './pages/Pharmacist/PharmacistDispensing';

// Patient Pages
import PatientDashboard from './pages/Patient/PatientDashboard';
import PatientPrescriptions from './pages/Patient/PatientPrescriptions';
import PatientRecords from './pages/Patient/PatientRecords';

// Settings
import Settings from './pages/Settings';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function AppRoutes() {
  const { isAuthenticated, role } = useAuthStore();

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to={`/${role?.toLowerCase()}`} replace />} />

      {/* Protected Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="finance" element={<AdminFinance />} />
        <Route path="attendance" element={<AdminAttendance />} />
        <Route path="audit" element={<AdminAudit />} />
      </Route>

      {/* Protected Doctor Routes */}
      <Route
        path="/doctor"
        element={
          <ProtectedRoute allowedRoles={[ROLES.DOCTOR]}>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DoctorDashboard />} />
        <Route path="queue" element={<DoctorQueue />} />
        <Route path="prescriptions" element={<DoctorPrescriptions />} />
      </Route>

      {/* Protected Pharmacist Routes */}
      <Route
        path="/pharmacist"
        element={
          <ProtectedRoute allowedRoles={[ROLES.PHARMACIST]}>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<PharmacistDashboard />} />
        <Route path="inventory" element={<PharmacistInventory />} />
        <Route path="dispensing" element={<PharmacistDispensing />} />
      </Route>

      {/* Protected Patient Routes */}
      <Route
        path="/patient"
        element={
          <ProtectedRoute allowedRoles={[ROLES.PATIENT]}>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<PatientDashboard />} />
        <Route path="prescriptions" element={<PatientPrescriptions />} />
        <Route path="records" element={<PatientRecords />} />
      </Route>

      {/* Settings (All authenticated users) */}
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Settings />} />
      </Route>

      {/* Default redirect */}
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Navigate
              to={
                role === ROLES.ADMIN
                  ? '/admin'
                  : role === ROLES.DOCTOR
                  ? '/doctor'
                  : role === ROLES.PHARMACIST
                  ? '/pharmacist'
                  : role === ROLES.PATIENT
                  ? '/patient'
                  : '/login'
              }
              replace
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;

