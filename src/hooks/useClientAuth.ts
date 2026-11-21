import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { api, type ClienteData } from '../lib/api';

export interface RegisteredClient extends ClienteData {
  id_cliente: number;
}

interface ClientAuthState {
  currentClient: RegisteredClient | null;
  isAuthModalOpen: boolean;
  authNotice: string | null;

  setIsAuthModalOpen: (open: boolean, notice?: string) => void;
  setClient: (client: RegisteredClient | null) => void;

  login: (correo: string, pass: string) => Promise<RegisteredClient>;
  register: (datos: ClienteData & { password: string }) => Promise<RegisteredClient>;
  logout: () => void;
}

export const useClientAuth = create<ClientAuthState>()(
  persist(
    (set) => ({
      currentClient: null,
      isAuthModalOpen: false,
      authNotice: null,

      setIsAuthModalOpen: (open, notice) =>
        set({ isAuthModalOpen: open, authNotice: notice || null }),

      setClient: (client) => set({ currentClient: client }),

      login: async (correo, pass) => {
        const res = await api.loginCliente(correo, pass);
        set({ currentClient: res.cliente, isAuthModalOpen: false, authNotice: null });
        return res.cliente;
      },

      register: async (datos) => {
        const res = await api.registrarCliente(datos);
        set({ currentClient: res.cliente, isAuthModalOpen: false, authNotice: null });
        return res.cliente;
      },

      logout: () => {
        set({ currentClient: null });
      },
    }),
    {
      name: 'casa_tamarindo_client_session',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ currentClient: state.currentClient }),
    }
  )
);
