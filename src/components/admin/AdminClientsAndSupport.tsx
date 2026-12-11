import React, { useState } from 'react';
import { useAdminClients, useAdminConsultas, useRespondConsulta } from '../../hooks/useMenu';
import { formatPrice } from '../../lib/utils';

export const AdminClientsAndSupport: React.FC = () => {
  const { data: clients = [], isLoading: loadingClients } = useAdminClients();
  const { data: consultas = [], isLoading: loadingConsultas } = useAdminConsultas();
  const respondMutation = useRespondConsulta();

  const [tab, setTab] = useState<'clientes' | 'consultas'>('consultas');
  const [replyMap, setReplyMap] = useState<Record<number, string>>({});

  const handleResolve = async (id: number, defaultMsg: string) => {
    const respuesta = (replyMap[id] ?? defaultMsg) || 'Atendido por el equipo de Casa Tamarindo.';
    await respondMutation.mutateAsync({ id, estado: 'atendida', respuesta });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-black/[0.05] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#1C3F32] block mb-1">
            BACK-END CRM • CLIENTES Y ATENCIÓN POSTVENTA
          </span>
          <h2 className="font-serif text-3xl font-bold text-gray-900">
            Directorio de Clientes y Soporte
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Gestión segura de cuentas (Ley N.º 8968) y seguimiento de tickets de clientes.
          </p>
        </div>

        <div className="flex bg-stone-100 p-1 rounded-2xl border border-black/[0.04]">
          <button
            onClick={() => setTab('consultas')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              tab === 'consultas' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
            }`}
          >
            Tickets Postventa ({consultas.length})
          </button>
          <button
            onClick={() => setTab('clientes')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              tab === 'clientes' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
            }`}
          >
            Clientes ({clients.length})
          </button>
        </div>
      </div>

      {tab === 'clientes' ? (
        <div className="overflow-x-auto rounded-3xl border border-black/[0.06] bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-100 text-left text-xs">
            <thead className="bg-[#FAF9F6] text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Cliente</th>
                <th className="px-4 py-3.5">Correo & Teléfono</th>
                <th className="px-4 py-3.5">Dirección Registrada</th>
                <th className="px-4 py-3.5 text-center">Pedidos</th>
                <th className="px-5 py-3.5 text-right">Facturación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loadingClients ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-400">Cargando clientes...</td>
                </tr>
              ) : clients.map((c) => (
                <tr key={c.id_cliente} className="hover:bg-stone-50/50">
                  <td className="px-5 py-3.5 font-bold text-gray-900">{c.nombre}</td>
                  <td className="px-4 py-3.5 text-gray-600">
                    <div>{c.correo}</div>
                    <div className="text-[11px] text-gray-400">{c.telefono}</div>
                  </td>
                  <td className="px-4 py-3.5 text-gray-600 max-w-xs">{c.direccion}</td>
                  <td className="px-4 py-3.5 text-center font-mono font-bold text-[#1C3F32]">{c.total_pedidos}</td>
                  <td className="px-5 py-3.5 text-right font-mono font-bold text-gray-900">
                    {formatPrice(c.monto_acumulado, 'CRC')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-4">
          {loadingConsultas ? (
            <div className="bg-white p-10 rounded-3xl text-center text-xs text-gray-400">Cargando tickets...</div>
          ) : consultas.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl text-center text-xs text-gray-400">No hay consultas registradas.</div>
          ) : (
            consultas.map((q) => (
              <div key={q.id_consulta} className="bg-white rounded-3xl border border-black/[0.06] p-5 shadow-sm space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-bold bg-stone-100 text-[#1C3F32] px-2.5 py-1 rounded-lg">
                      TKT-{String(q.id_consulta).padStart(4, '0')}
                    </span>
                    <span className="font-bold text-gray-900">{q.nombre}</span>
                    <span className="text-gray-400">({q.correo})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-gray-700 font-semibold text-[11px]">
                      {q.tipo} {q.numero_pedido ? `· ${q.numero_pedido}` : ''}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        q.estado === 'atendida'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {q.estado === 'atendida' ? 'Atendida' : 'Pendiente'}
                    </span>
                  </div>
                </div>

                <p className="text-gray-700 bg-stone-50 p-3 rounded-xl">{q.mensaje}</p>

                {q.estado === 'atendida' ? (
                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-900">
                    <strong>Respuesta emitida:</strong> {q.respuesta}
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="Escriba la respuesta al cliente..."
                      value={replyMap[q.id_consulta] ?? ''}
                      onChange={(e) => setReplyMap({ ...replyMap, [q.id_consulta]: e.target.value })}
                      className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#1C3F32]"
                    />
                    <button
                      disabled={respondMutation.isPending}
                      onClick={() => handleResolve(q.id_consulta, q.respuesta)}
                      className="bg-[#1C3F32] hover:bg-[#142e25] text-white px-4 py-2 rounded-xl font-semibold text-xs"
                    >
                      Responder y Cerrar Ticket
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
