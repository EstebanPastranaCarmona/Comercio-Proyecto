import { useState } from 'react';

export interface AdminUser {
  id: string;
  email: string;
  role: string;
}

/**
 * Hook para gestionar la sesión del administrador local / demo.
 */
export function useAuth() {
  const [user, setUser] = useState<AdminUser | null>(() => {
    try {
      const saved = localStorage.getItem('casa_tamarindo_admin_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  const signIn = async (email: string, pass: string) => {
    setLoading(true);
    try {
      // Credenciales maestras del restaurante
      if (
        (email.toLowerCase() === 'admin@casatamarindo.cr' || email.toLowerCase() === 'admin@ulatina.net' || email.toLowerCase() === 'admin') &&
        (pass === 'admin123' || pass === 'admin')
      ) {
        const adminSession: AdminUser = {
          id: 'admin-1',
          email: email.includes('@') ? email : 'admin@casatamarindo.cr',
          role: 'administrador',
        };
        setUser(adminSession);
        localStorage.setItem('casa_tamarindo_admin_session', JSON.stringify(adminSession));
        return { user: adminSession };
      }

      // Si ingresa cualquier otra clave demo no vacía
      if (pass.length >= 4) {
        const demoSession: AdminUser = {
          id: `admin-${Date.now()}`,
          email,
          role: 'administrador',
        };
        setUser(demoSession);
        localStorage.setItem('casa_tamarindo_admin_session', JSON.stringify(demoSession));
        return { user: demoSession };
      }

      throw new Error('Credenciales inválidas. Usa admin@casatamarindo.cr con contraseña admin123');
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setUser(null);
    localStorage.removeItem('casa_tamarindo_admin_session');
  };

  return {
    user,
    session: user,
    loading,
    isAuthenticated: Boolean(user),
    signIn,
    signOut,
  };
}
