import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

// Roles: Administrator, Doctor (Supervisor), Pharmacist (Agent), Patient (Client)
export const ROLES = {
  ADMIN: 'admin',
  DOCTOR: 'doctor',
  PHARMACIST: 'pharmacist',
  PATIENT: 'patient',
};

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      role: null,
      isAuthenticated: false,
      
      login: (userData, token) => {
        set({
          user: userData,
          token,
          role: userData.role || userData.userRole,
          isAuthenticated: true,
        });
        if (token) {
          localStorage.setItem('token', token);
        }
      },
      
      logout: () => {
        set({
          user: null,
          token: null,
          role: null,
          isAuthenticated: false,
        });
        localStorage.removeItem('token');
      },
      
      updateUser: (userData) => {
        set((state) => ({
          user: { ...state.user, ...userData },
          role: userData.role || state.role,
        }));
      },
      
      hasRole: (requiredRole) => {
        const { role } = get();
        return role === requiredRole;
      },
      
      hasAnyRole: (roles) => {
        const { role } = get();
        return roles.includes(role);
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        role: state.role,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;

