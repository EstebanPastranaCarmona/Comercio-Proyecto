import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { useClientAuth } from '../../hooks/useClientAuth';

export const ContactSection: React.FC = () => {
  const { currentClient } = useClientAuth();

  const [form, setForm] = useState({
    nombre: '',
    correo: '',
    telefono: '',
    tipo: 'Consulta General',
    numeroPedido: '',
    mensaje: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [ticketResult, setTicketResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (currentClient) {
      setForm((prev) => ({
        ...prev,
        nombre: prev.nombre || currentClient.nombre,
        correo: prev.correo || currentClient.correo,
        telefono: prev.telefono || currentClient.telefono,
      }));
    }
  }, [currentClient]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setTicketResult(null);
    setSubmitting(true);
    try {
      const res = await api.crearConsulta(form);
      setTicketResult(res.mensaje);
      setForm((prev) => ({ ...prev, numeroPedido: '', mensaje: '' }));
    } catch (err: any) {
      setError(err?.message || 'No se pudo enviar su solicitud.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contacto" className="scroll-mt-20 py-4 space-y-6">
      <div className="bg-white rounded-3xl border border-black/[0.06] p-4 sm:p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#1C3F32]">
              FRONT-END · ATENCIÓN AL CLIENTE, LOGÍSTICA Y POSTVENTA
            </span>
            <h2 className="font-serif text-2xl font-bold text-gray-900 mt-0.5">
              Cobertura, Contacto y Soporte Postventa
            </h2>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              Consulte nuestras zonas de entrega en Guanacaste o registre una consulta/reclamo asociado a su pedido.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full self-start shrink-0">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Cocina abierta 11:30 AM – 10:00 PM
          </span>
        </div>

        {/* Tarjetas móviles de cobertura logística (Android < sm) */}
        <div className="sm:hidden space-y-2.5 text-xs">
          {[
            { zona: 'Zona 1: Playa Tamarindo Centro', resp: 'Flota Motorizada Casa Tamarindo', eta: '25 – 35 min', tarifa: '₡1,000' },
            { zona: 'Zona 2: Playa Langosta y Villarreal', resp: 'Flota Motorizada Casa Tamarindo', eta: '35 – 45 min', tarifa: '₡1,500' },
            { zona: 'Zona 3: Huacas y Reserva Conchal', resp: 'Mensajería Aliada Express', eta: '45 – 55 min', tarifa: '₡2,200' },
            { zona: 'Retiro en Restaurante (Pick-up)', resp: 'Anfitrión en Barra Casa Tamarindo', eta: '15 – 20 min', tarifa: 'Gratis' },
          ].map((z) => (
            <div key={z.zona} className="p-3 bg-stone-50 rounded-2xl border border-black/[0.05] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-gray-900 text-xs leading-snug">{z.zona}</p>
                <p className="text-[11px] text-gray-500 mt-0.5">{z.resp} · ⏱ {z.eta}</p>
              </div>
              <span className={`font-mono font-bold text-xs shrink-0 px-2.5 py-1 rounded-lg bg-white border border-black/[0.05] ${z.tarifa === 'Gratis' ? 'text-emerald-700' : 'text-[#1C3F32]'}`}>
                {z.tarifa}
              </span>
            </div>
          ))}
          <p className="text-[10px] text-emerald-700 font-semibold px-1">
            🚚 Envío gratis en todas las zonas en pedidos iguales o mayores a ₡25,000.
          </p>
        </div>

        {/* Tabla de condiciones logísticas (Tablet/Desktop sm+) */}
        <div className="hidden sm:block overflow-x-auto rounded-2xl border border-black/[0.05]">
          <table className="min-w-full text-left text-xs">
            <thead className="bg-stone-50 text-[10px] uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-4 py-2.5">Zona / Modalidad</th>
                <th className="px-4 py-2.5">Responsable</th>
                <th className="px-4 py-2.5">Tiempo Estimado</th>
                <th className="px-4 py-2.5 text-right">Tarifa (Gratis ≥ ₡25,000)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              <tr>
                <td className="px-4 py-2.5 font-semibold">Zona 1: Playa Tamarindo Centro</td>
                <td className="px-4 py-2.5">Flota Motorizada Casa Tamarindo</td>
                <td className="px-4 py-2.5">25 – 35 min</td>
                <td className="px-4 py-2.5 text-right font-mono font-bold text-[#1C3F32]">₡1,000</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-semibold">Zona 2: Playa Langosta y Villarreal</td>
                <td className="px-4 py-2.5">Flota Motorizada Casa Tamarindo</td>
                <td className="px-4 py-2.5">35 – 45 min</td>
                <td className="px-4 py-2.5 text-right font-mono font-bold text-[#1C3F32]">₡1,500</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-semibold">Zona 3: Huacas y Reserva Conchal</td>
                <td className="px-4 py-2.5">Mensajería Aliada Express</td>
                <td className="px-4 py-2.5">45 – 55 min</td>
                <td className="px-4 py-2.5 text-right font-mono font-bold text-[#1C3F32]">₡2,200</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-semibold">Retiro en Restaurante (Pick-up)</td>
                <td className="px-4 py-2.5">Anfitrión en Barra Casa Tamarindo</td>
                <td className="px-4 py-2.5">15 – 20 min</td>
                <td className="px-4 py-2.5 text-right font-mono font-bold text-emerald-700">Gratis</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Grid Canales Directos + Formulario de Postventa */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="grid grid-cols-1 gap-3 text-xs">
            <div className="flex items-start gap-3 p-3.5 bg-stone-50 rounded-2xl border border-black/[0.03]">
              <span className="text-xl">📍</span>
              <div>
                <h4 className="font-bold text-gray-900">Ubicación Física</h4>
                <p className="text-gray-600 mt-0.5">
                  Playa Tamarindo, 200m Sur de la Rotonda Principal, Santa Cruz, Guanacaste, Costa Rica.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3.5 bg-stone-50 rounded-2xl border border-black/[0.03]">
              <span className="text-xl">📞</span>
              <div>
                <h4 className="font-bold text-gray-900">Central Telefónica & WhatsApp</h4>
                <p className="text-gray-600 mt-0.5">
                  Central: +506 2653-8890 · WhatsApp Pedidos: +506 8844-2211
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3.5 bg-stone-50 rounded-2xl border border-black/[0.03]">
              <span className="text-xl">✉️</span>
              <div>
                <h4 className="font-bold text-gray-900">Correo y Garantía de Satisfacción</h4>
                <p className="text-gray-600 mt-0.5">
                  contacto@casatamarindocr.com · Garantía de reposición o nota de crédito ante incidencias en temperatura o empaque (Ley N.º 7472).
                </p>
              </div>
            </div>
          </div>

          {/* Formulario Postventa conectado a SQLite */}
          <form onSubmit={handleSubmit} className="bg-stone-50 p-4 rounded-2xl border border-black/[0.05] space-y-3 text-xs">
            <h3 className="font-serif text-base font-bold text-gray-900">
              Centro de Consultas y Postventa
            </h3>

            {ticketResult && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-semibold">
                ✅ {ticketResult}
              </div>
            )}
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px]">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                placeholder="Tu nombre *"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#1C3F32]"
              />
              <input
                type="email"
                required
                placeholder="Correo electrónico *"
                value={form.correo}
                onChange={(e) => setForm({ ...form, correo: e.target.value })}
                className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#1C3F32]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                value={form.tipo}
                onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#1C3F32]"
              >
                <option value="Consulta General">Consulta General</option>
                <option value="Seguimiento de Pedido">Seguimiento de Pedido</option>
                <option value="Garantía / Postventa">Garantía / Postventa</option>
                <option value="Alergias o Catering">Alergias o Catering</option>
              </select>
              <input
                type="text"
                placeholder="# Pedido (opcional, ej: CT-00001)"
                value={form.numeroPedido}
                onChange={(e) => setForm({ ...form, numeroPedido: e.target.value })}
                className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-[#1C3F32]"
              />
            </div>

            <textarea
              rows={2}
              required
              placeholder="Escribe tu consulta, comentario o solicitud de soporte postventa *"
              value={form.mensaje}
              onChange={(e) => setForm({ ...form, mensaje: e.target.value })}
              className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#1C3F32]"
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#1C3F32] hover:bg-[#142e25] disabled:opacity-50 text-white py-2.5 rounded-xl font-semibold text-xs shadow-sm transition-all"
            >
              {submitting ? 'Registrando ticket...' : 'Enviar Consulta / Ticket Postventa'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
