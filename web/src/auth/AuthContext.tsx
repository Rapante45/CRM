import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, CLAVE_TOKEN } from '../api';
import type { Usuario } from './tipos';

interface Sesion {
  usuario: Usuario | null;
  cargando: boolean;
  iniciarSesion: (correo: string, contrasena: string) => Promise<void>;
  cerrarSesion: () => void;
}

const AuthContext = createContext<Sesion | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  const cerrarSesion = useCallback(() => {
    localStorage.removeItem(CLAVE_TOKEN);
    setUsuario(null);
  }, []);

  // Al abrir la app: si hay un token guardado, se valida con la API
  useEffect(() => {
    if (!localStorage.getItem(CLAVE_TOKEN)) {
      setCargando(false);
      return;
    }
    api<Usuario>('/auth/yo')
      .then(setUsuario)
      .catch(cerrarSesion)
      .finally(() => setCargando(false));
  }, [cerrarSesion]);

  // Si cualquier petición recibe 401, se cierra la sesión
  useEffect(() => {
    window.addEventListener('crm:sesion-expirada', cerrarSesion);
    return () => window.removeEventListener('crm:sesion-expirada', cerrarSesion);
  }, [cerrarSesion]);

  const iniciarSesion = async (correo: string, contrasena: string) => {
    const res = await api<{ token: string; usuario: Usuario }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ correo, contrasena }),
    });
    localStorage.setItem(CLAVE_TOKEN, res.token);
    setUsuario(res.usuario);
  };

  return (
    <AuthContext.Provider value={{ usuario, cargando, iniciarSesion, cerrarSesion }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
