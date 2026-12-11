import React, { useState } from 'react';
import { useClientAuth } from '../../hooks/useClientAuth';

export const ClientAuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, authNotice, login, register } = useClientAuth();

  const [tab, setTab] = useState<'login' | 'register'>('register');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Formulario Registro
  const [registerData, setRegisterData] = useState({
    nombre: '',
    correo: '',
    telefono: '',
    direccion: '',
    password: '',
  });

  // Formulario Login
  const [loginData, setLoginData] = useState({
    correo: '',
    password: '',
  });

  if (!isAuthModalOpen) return null;

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (!registerData.nombre.trim() || !registerData.correo.trim() || !registerData.telefono.trim() || !registerData.direccion.trim() || !registerData.password) {
        throw new Error('Todos los campos son obligatorios.');
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(registerData.correo)) {
        throw new Error('El correo electrónico no tiene un formato válido.');
      }

      if (registerData.password.length < 4) {
        throw new Error('La contraseña debe tener al menos 4 caracteres.');
      }

      await register(registerData);
    } catch (err: any) {
      setError(err?.message || 'Error al crear la cuenta');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (!loginData.correo.trim() || !loginData.password) {
        throw new Error('Por favor ingresa tu correo y contraseña.');
      }

      await login(loginData.correo, loginData.password);
    } catch (err: any) {
      setError(err?.message || 'Error al iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col border border-black/10">
        {/* Cabecera */}
        <div className="p-6 pb-4 bg-stone-50 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#1C3F32] p-0.5 overflow-hidden">
              <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-gray-900">
                Casa Tamarindo
              </h3>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">
                Área de Clientes
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsAuthModalOpen(false)}
            className="w-8 h-8 rounded-full bg-gray-200/70 hover:bg-gray-300 flex items-center justify-center text-gray-600 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Mensaje de aviso de compra obligatoria */}
        {authNotice && (
          <div className="mx-6 mt-4 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
            <span className="text-base shrink-0">🔒</span>
            <p className="leading-snug">{authNotice}</p>
          </div>
        )}

        {/* Selector de pestañas */}
        <div className="flex border-b border-gray-100 mx-6 mt-4">
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError(null);
            }}
            className={`flex-1 pb-3 text-xs font-bold transition-all border-b-2 ${
              tab === 'register'
                ? 'border-[#1C3F32] text-[#1C3F32]'
                : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            Crear Cuenta Nueva
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError(null);
            }}
            className={`flex-1 pb-3 text-xs font-bold transition-all border-b-2 ${
              tab === 'login'
                ? 'border-[#1C3F32] text-[#1C3F32]'
                : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            Ya tengo Cuenta
          </button>
        </div>

        {/* Mensaje de error general */}
        {error && (
          <div className="mx-6 mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs">
            {error}
          </div>
        )}

        {/* CONTENIDO FORMULARIO */}
        <div className="p-6 pt-4 max-h-[65vh] overflow-y-auto">
          {tab === 'register' ? (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Sofía Ramírez Mora"
                  value={registerData.nombre}
                  onChange={(e) => setRegisterData({ ...registerData, nombre: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C3F32]"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  Correo Electrónico *
                </label>
                <input
                  type="email"
                  required
                  placeholder="sofia@gmail.com"
                  value={registerData.correo}
                  onChange={(e) => setRegisterData({ ...registerData, correo: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C3F32]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-gray-700 block mb-1">
                    Teléfono *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+506 8844 2211"
                    value={registerData.telefono}
                    onChange={(e) => setRegisterData({ ...registerData, telefono: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C3F32]"
                  />
                </div>

                <div>
                  <label className="font-semibold text-gray-700 block mb-1">
                    Contraseña *
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Mínimo 4 caracteres"
                    value={registerData.password}
                    onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C3F32]"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  Dirección de Entrega Predeterminada *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Provincia, cantón, señas exactas..."
                  value={registerData.direccion}
                  onChange={(e) => setRegisterData({ ...registerData, direccion: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C3F32]"
                />
              </div>

              <p className="text-[10px] text-gray-400">
                🔒 Tus datos están protegidos bajo la <strong>Ley N.º 8968</strong> de Costa Rica.
              </p>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#1C3F32] hover:bg-[#142e25] disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all shadow-md mt-2"
              >
                {isLoading ? 'Registrando cuenta...' : 'Crear Cuenta y Continuar'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  required
                  placeholder="tu@correo.com"
                  value={loginData.correo}
                  onChange={(e) => setLoginData({ ...loginData, correo: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C3F32]"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  Contraseña
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C3F32]"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#1C3F32] hover:bg-[#142e25] disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all shadow-md mt-2"
              >
                {isLoading ? 'Verificando...' : 'Iniciar Sesión'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
