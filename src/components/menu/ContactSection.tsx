import React from 'react';

export const ContactSection: React.FC = () => {
  return (
    <section id="contacto" className="px-4 py-8">
      <div className="bg-white rounded-3xl border border-black/[0.06] p-6 shadow-xs space-y-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#1C3F32]">
            ATENCIÓN Y PEDIDOS
          </span>
          <h2 className="font-serif text-2xl font-bold text-gray-900 mt-0.5">
            Información de Contacto
          </h2>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            Estamos disponibles para atender tus consultas, pedidos para llevar y servicio a domicilio.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="flex items-start gap-3 p-3.5 bg-stone-50 rounded-2xl border border-black/[0.03]">
            <span className="text-xl">📍</span>
            <div>
              <h4 className="font-bold text-gray-900">Ubicación</h4>
              <p className="text-gray-600 mt-0.5">
                Playa Tamarindo, 200m Sur de la Rotonda Principal, Guanacaste, Costa Rica.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 bg-stone-50 rounded-2xl border border-black/[0.03]">
            <span className="text-xl">🕒</span>
            <div>
              <h4 className="font-bold text-gray-900">Horario de Atención</h4>
              <p className="text-gray-600 mt-0.5">
                Lunes a Domingo: 11:30 AM - 10:30 PM.<br />
                Pedidos en línea hasta las 10:00 PM.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 bg-stone-50 rounded-2xl border border-black/[0.03]">
            <span className="text-xl">📞</span>
            <div>
              <h4 className="font-bold text-gray-900">Teléfono & WhatsApp</h4>
              <p className="text-gray-600 mt-0.5">
                Central: +506 2653-8890<br />
                WhatsApp Pedidos: +506 8844-2211
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 bg-stone-50 rounded-2xl border border-black/[0.03]">
            <span className="text-xl">✉️</span>
            <div>
              <h4 className="font-bold text-gray-900">Correo Electrónico</h4>
              <p className="text-gray-600 mt-0.5">
                contacto@casatamarindocr.com<br />
                pedidos@casatamarindocr.com
              </p>
            </div>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-[11px] text-gray-500 border-t border-gray-100">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Cocina abierta recibiendo pedidos en línea
          </span>
          <span className="font-medium text-[#1C3F32]">
            Zona de entrega: Tamarindo, Langosta y Villareal
          </span>
        </div>
      </div>
    </section>
  );
};
