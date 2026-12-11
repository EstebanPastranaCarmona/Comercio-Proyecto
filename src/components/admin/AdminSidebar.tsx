import React, { useState } from 'react';

export type AdminSection =
  | 'resumen'
  | 'pedidos'
  | 'cocina'
  | 'carta'
  | 'clientes'
  | 'qr';

interface AdminSidebarProps {
  currentSection: AdminSection;
  onSelectSection: (section: AdminSection) => void;
  onGoToRestaurant: () => void;
  onLogout: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  currentSection,
  onSelectSection,
  onGoToRestaurant,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const primaryMenuItems: { id: AdminSection; label: string; icon: React.ReactNode }[] = [
    {
      id: 'resumen',
      label: 'Dashboard KPIs',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
    {
      id: 'pedidos',
      label: 'Pedidos y Logística',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      ),
    },
    {
      id: 'cocina',
      label: 'Comandas Cocina (KDS)',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      id: 'carta',
      label: 'Catálogo e Inventario',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
    },
    {
      id: 'clientes',
      label: 'Clientes y Postventa',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      id: 'qr',
      label: 'Códigos QR',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
        </svg>
      ),
    },
  ];

  const activeItem = primaryMenuItems.find((m) => m.id === currentSection);

  const handleSelect = (id: AdminSection) => {
    onSelectSection(id);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between gap-3 mb-7 px-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full overflow-hidden shadow-sm border border-black/10 shrink-0 bg-[#1C3F32]">
              <img src="/logo.png" alt="Casa Tamarindo" className="w-full h-full object-cover" />
            </div>
            <div className="min-w-0">
              <span className="font-serif text-lg font-bold tracking-tight text-gray-900 block leading-tight truncate">
                Casa Tamarindo
              </span>
              <span className="text-[10px] text-[#1C3F32] font-bold uppercase tracking-wider block">
                Back-End & Operación
              </span>
            </div>
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-gray-600 shrink-0"
            aria-label="Cerrar menú admin"
          >
            ✕
          </button>
        </div>

        <div className="space-y-1">
          <p className="text-[10px] uppercase font-bold tracking-wider text-gray-400 px-3 pb-1">
            Módulos Back-Office
          </p>
          <nav className="space-y-1">
            {primaryMenuItems.map((item) => {
              const isActive = currentSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#1C3F32] text-white shadow-sm'
                      : 'text-gray-600 hover:bg-stone-50 hover:text-gray-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={isActive ? 'text-white' : 'text-gray-400'}>{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="pt-4 border-t border-gray-100 space-y-1">
        <button
          onClick={() => {
            setMobileOpen(false);
            onGoToRestaurant();
          }}
          className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium text-gray-600 hover:bg-stone-50 hover:text-gray-900 transition-colors flex items-center justify-between"
        >
          <span>Ir al Store-Front</span>
          <span className="text-gray-400">↗</span>
        </button>

        <button
          onClick={() => {
            setMobileOpen(false);
            onLogout();
          }}
          className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium text-gray-400 hover:text-red-600 hover:bg-red-50/50 transition-colors"
        >
          Cerrar sesión
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Barra superior móvil para /admin en Android */}
      <div className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-black/[0.06] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full overflow-hidden border border-black/10 shrink-0 bg-[#1C3F32]">
            <img src="/logo.png" alt="Casa Tamarindo" className="w-full h-full object-cover" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#1C3F32] block leading-none">
              Admin · Casa Tamarindo
            </span>
            <span className="font-serif text-sm font-bold text-gray-900 truncate block">
              {activeItem?.label || 'Panel'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onGoToRestaurant}
            className="px-2.5 py-1.5 rounded-xl bg-stone-100 text-[11px] font-semibold text-gray-700"
          >
            Tienda ↗
          </button>
          <button
            onClick={() => setMobileOpen(true)}
            className="w-9 h-9 rounded-xl bg-[#1C3F32] text-white flex items-center justify-center shadow-sm"
            aria-label="Abrir menú admin"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Drawer móvil deslizable */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full p-5 shadow-2xl overflow-y-auto">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Sidebar fijo en Desktop (lg+) */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-black/[0.06] flex-col justify-between shrink-0 h-screen sticky top-0 p-5 shadow-sm">
        {sidebarContent}
      </aside>
    </>
  );
};
