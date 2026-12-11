import React, { useState } from 'react';
import { useMenuStore } from '../../store/useMenuStore';
import { useClientAuth } from '../../hooks/useClientAuth';

interface TopHeaderProps {
  onOpenSecurity?: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ onOpenSecurity }) => {
  const {
    currency,
    setCurrency,
    getTotalItemsCount,
    setIsCartOpen,
    setIsTrackingOpen,
  } = useMenuStore();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const totalItems = getTotalItemsCount();

  const { currentClient, setIsAuthModalOpen, logout } = useClientAuth();

  const toggleCurrency = () => {
    setCurrency(currency === 'CRC' ? 'USD' : 'CRC');
  };

  const navLinks = [
    { label: 'Inicio', href: '#' },
    { label: 'Destacados', href: '#destacados' },
    { label: 'Catálogo', href: '#menu-catalog' },
    { label: 'Postventa', href: '#contacto' },
  ];

  return (
    <header className="w-full bg-[#FBFBF9]/95 backdrop-blur-md border-b border-black/[0.05] px-3 sm:px-4 py-2.5 sticky top-0 z-40">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
        {/* Marca: Logo + Nombre */}
        <a href="#" className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1 group">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden shadow-sm border border-black/10 shrink-0 bg-[#1C3F32] p-0.5">
            <img
              src="/logo.png"
              alt="Casa Tamarindo"
              className="w-full h-full object-cover rounded-full"
              loading="eager"
            />
          </div>
          <div className="min-w-0 overflow-hidden">
            <span className="font-serif text-base sm:text-xl font-bold tracking-tight text-gray-900 group-hover:text-[#1C3F32] transition-colors truncate block leading-tight">
              Casa Tamarindo
            </span>
            <span className="text-[8px] sm:text-[9px] uppercase tracking-widest text-[#1C3F32] font-bold block truncate">
              Tienda Virtual · CR
            </span>
          </div>
        </a>

        {/* Menú de Navegación de Escritorio */}
        <nav className="hidden md:flex items-center gap-4 text-xs font-semibold text-gray-600 shrink-0">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="hover:text-[#1C3F32] transition-colors whitespace-nowrap"
            >
              {link.label}
            </a>
          ))}
          <button
            onClick={() => setIsTrackingOpen(true)}
            className="text-xs font-semibold text-gray-600 hover:text-[#1C3F32] transition-colors flex items-center gap-1 whitespace-nowrap"
          >
            <span>📦 Mis Pedidos</span>
          </button>
          {onOpenSecurity && (
            <button
              onClick={onOpenSecurity}
              className="text-xs font-semibold text-gray-600 hover:text-[#1C3F32] transition-colors flex items-center gap-1 whitespace-nowrap"
            >
              <span>🔒 Seguridad</span>
            </button>
          )}
        </nav>

        {/* Acciones a la derecha */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Micro-badge de Moneda (CRC / USD) */}
          <button
            onClick={toggleCurrency}
            className="h-8 sm:h-9 px-2 sm:px-3 rounded-xl bg-white border border-black/[0.08] text-[11px] sm:text-xs font-semibold text-[#1C3F32] hover:bg-stone-50 active:scale-95 transition-all shadow-sm flex items-center justify-center select-none whitespace-nowrap"
            title="Tocar para cambiar entre Colones y Dólares"
          >
            <span>{currency === 'CRC' ? '₡ CRC' : '$ USD'}</span>
          </button>

          {/* Botón Autenticación de Cliente (compacto en Android) */}
          {currentClient ? (
            <div className="flex items-center gap-1 bg-stone-100 border border-black/[0.06] rounded-xl px-2 py-1.5 h-8 sm:h-9 text-[11px] sm:text-xs">
              <span className="font-semibold text-gray-800 truncate max-w-[54px] sm:max-w-32">
                👤 <span className="hidden sm:inline">{currentClient.nombre.split(' ')[0]}</span>
              </span>
              <button
                onClick={logout}
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
                className="text-gray-400 hover:text-red-600 font-bold"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              aria-label="Iniciar sesión o registrarse"
              className="h-8 sm:h-9 px-2 sm:px-3 rounded-xl bg-white border border-black/[0.08] text-xs font-semibold text-gray-700 hover:text-[#1C3F32] hover:bg-stone-50 active:scale-95 transition-all shadow-sm flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>👤</span>
              <span className="hidden sm:inline">Ingresar</span>
            </button>
          )}

          {/* Botón Carrito */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#1C3F32] text-white hover:bg-[#142e25] active:scale-95 transition-all shadow-sm"
            aria-label="Abrir carrito"
            title="Ver carrito de compras"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 bg-amber-500 text-white text-[10px] font-bold rounded-full border-2 border-white">
                {totalItems}
              </span>
            )}
          </button>

          {/* Botón Hamburguesa Móvil */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden flex items-center justify-center w-8 h-8 rounded-xl bg-white border border-black/[0.08] text-gray-700"
            aria-label="Menú móvil"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {isMobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Menú Desplegable Móvil */}
      {isMobileMenuOpen && (
        <div className="md:hidden pt-3 pb-2 border-t border-black/[0.05] mt-2 space-y-1 max-h-[75dvh] overflow-y-auto">
          {currentClient ? (
            <div className="px-3 py-2 bg-emerald-50 rounded-lg text-xs font-semibold text-[#1C3F32] flex justify-between items-center gap-2">
              <span className="truncate">👤 Sesión: {currentClient.nombre}</span>
              <button onClick={logout} className="text-red-500 font-bold text-[11px] underline shrink-0">
                Salir
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsAuthModalOpen(true);
              }}
              className="w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold text-[#1C3F32] bg-stone-100 hover:bg-stone-200"
            >
              👤 Iniciar Sesión / Registrarse
            </button>
          )}

          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-xs font-semibold text-gray-700 hover:bg-stone-100"
            >
              {link.label}
            </a>
          ))}

          <button
            onClick={() => {
              setIsMobileMenuOpen(false);
              setIsTrackingOpen(true);
            }}
            className="w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold text-gray-700 hover:bg-stone-100"
          >
            📦 Mis Pedidos y Rastreo
          </button>

          {onOpenSecurity && (
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenSecurity();
              }}
              className="w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold text-[#1C3F32] hover:bg-emerald-50 flex items-center gap-1.5"
            >
              <span>🔒 Seguridad, Privacidad y Alcance</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
};
