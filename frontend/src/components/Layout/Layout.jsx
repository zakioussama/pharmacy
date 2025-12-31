import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import ClinicalCommunication from '../ClinicalCommunication';
import useAuthStore, { ROLES } from '@/store/authStore';

const Layout = () => {
  const location = useLocation();
  const { role } = useAuthStore();
  
  // Show Clinical Communication sidebar for Doctor and Pharmacist roles
  const showClinicalCommunication = 
    (role === ROLES.DOCTOR || role === ROLES.PHARMACIST) &&
    (location.pathname.includes('/doctor') || location.pathname.includes('/pharmacist'));

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <div className="flex-1 flex overflow-hidden">
          <main className="flex-1 overflow-y-auto p-6 bg-background">
            <Outlet />
          </main>
          {showClinicalCommunication && <ClinicalCommunication />}
        </div>
      </div>
    </div>
  );
};

export default Layout;

