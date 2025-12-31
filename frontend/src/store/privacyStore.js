import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

const usePrivacyStore = create(
  persist(
    (set) => ({
      privacyMode: false,
      
      togglePrivacyMode: () => {
        set((state) => ({ privacyMode: !state.privacyMode }));
      },
      
      setPrivacyMode: (enabled) => {
        set({ privacyMode: enabled });
      },
    }),
    {
      name: 'privacy-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

export default usePrivacyStore;

