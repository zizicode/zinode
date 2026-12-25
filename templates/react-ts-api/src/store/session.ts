import { create } from 'zustand';

// El token vive en memoria: se pierde al recargar
export const useSession = create<{ token: string | null; setToken: (t: string | null) => void }>((set) => ({
  token: null,
  setToken: (token) => set({ token }),
}));
