import React from 'react';

interface FooterProps {
  onOpenSecurity: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenSecurity }) => {
  return (
    <footer className="w-full bg-[#1C3F32] text-white pt-12 pb-24 sm:pb-12 mt-12 border-t border-black/10">
      <div className="max-w-md sm:max-w-4xl mx-auto px-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pb-8 border-b border-white/10">
          {/* Columna 1: Marca */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-white overflow-hidden p-0.5">
                <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
              </div>
              <span className="font-serif text-xl font-bold tracking-tight">Casa Tamarindo</span>
            </div>
            <p className="text-xs text-white/75 leading-relaxed">
              Gastronomía costarricense con fusión contemporánea. Pedidos en línea con ingredientes frescos y entrega responsable.
            </p>
            <div className="text-[11px] text-white/60">
              Guanacaste, Costa Rica.
            </div>
          </div>

          {/* Columna 2: Navegación Rápida */}
          <div className="space-y-3">
            <h4 className="font-serif text-sm font-bold text-white tracking-wide">
              Navegación
            </h4>
            <ul className="space-y-2 text-xs text-white/80">
              <li>
                <a href="#menu-catalog" className="hover:text-white transition-colors">
                  Catálogo de Platillos
                </a>
              </li>
              <li>
                <a href="#destacados" className="hover:text-white transition-colors">
                  Especialidades del Chef
                </a>
              </li>
              <li>
                <a href="#contacto" className="hover:text-white transition-colors">
                  Ubicación y Horarios
                </a>
              </li>
              <li>
                <button
                  onClick={onOpenSecurity}
                  className="hover:text-white transition-colors text-left underline"
                >
                  Seguridad y Políticas de Privacidad
                </button>
              </li>
            </ul>
          </div>

          {/* Columna 3: Sellos de Cumplimiento y Seguridad */}
          <div className="space-y-3">
            <h4 className="font-serif text-sm font-bold text-white tracking-wide">
              Comercio Electrónico Seguro
            </h4>
            <p className="text-[11px] text-white/70 leading-relaxed">
              Cumplimiento con la <strong>Ley N.º 7472</strong> (Defensa del Consumidor) y <strong>Ley N.º 8968</strong> (Protección de Datos Personales).
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-lg text-[10px] font-mono">
                🔒 SSL/HTTPS
              </span>
              <span className="inline-flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-lg text-[10px] font-mono">
                🛡️ Datos Protegidos
              </span>
              <span className="inline-flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-lg text-[10px] font-mono">
                💳 Pago Simulado
              </span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-white/60">
          <p>© {new Date().getFullYear()} Casa Tamarindo S.A. Todos los derechos reservados.</p>
          <div className="flex items-center gap-4">
            <button onClick={onOpenSecurity} className="hover:text-white transition-colors">
              Términos Comerciales
            </button>
            <span>•</span>
            <button onClick={onOpenSecurity} className="hover:text-white transition-colors">
              Privacidad de Datos
            </button>
            <span>•</span>
            <a href="/admin" className="hover:text-white transition-colors opacity-75 hover:opacity-100 flex items-center gap-1">
              <span>⚙️ Acceso Admin</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
