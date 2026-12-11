import React, { useState } from 'react';
import { useAdminOrders, useUpdateAdminOrderStatus } from '../../hooks/useMenu';
import { formatPrice } from '../../lib/utils';

type KdsFilter = 'ACTIVAS' | 'confirmado' | 'en_preparacion' | 'en_camino' | 'entregado';

export const KitchenDisplaySystem: React.FC = () => {
  const { data: orders = [], isLoading } = useAdminOrders();
  const updateStatusMutation = useUpdateAdminOrderStatus();
  const [filter, setFilter] = useState<KdsFilter>('ACTIVAS');

  const activeOrders = orders.filter((o) => o.estado !== 'entregado' && o.estado !== 'cancelado');
  const deliveredOrders = orders.filter((o) => o.estado === 'entregado');

  const countConfirmados = orders.filter((o) => o.estado === 'confirmado').length;
  const countPrep = orders.filter((o) => o.estado === 'en_preparacion').length;
  const countRuta = orders.filter((o) => o.estado === 'en_camino').length;

  const filteredOrders = orders.filter((o) => {
    if (filter === 'ACTIVAS') return o.estado !== 'entregado' && o.estado !== 'cancelado';
    return o.estado === filter;
  });

  const handleAdvance = (orderId: number, nextEstado: string) => {
    updateStatusMutation.mutate({ id: orderId, estado: nextEstado });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-black/[0.05] shadow-sm">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#1C3F32] block mb-1">
            BACK-END DE PRODUCCIÓN · KDS CONECTADO A SQLITE
          </span>
          <h2 className="font-serif text-3xl font-bold text-gray-900">
            Comandas de Cocina (KDS)
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            {activeOrders.length === 1 ? '1 orden activa' : `${activeOrders.length} órdenes activas`} en flujo de preparación y despacho
          </p>
        </div>

        <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-2xl border border-black/[0.04] overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'ACTIVAS', label: 'Activas', count: activeOrders.length },
              { id: 'confirmado', label: 'Confirmadas', count: countConfirmados },
              { id: 'en_preparacion', label: 'En Cocina', count: countPrep },
              { id: 'en_camino', label: 'En Camino', count: countRuta },
              { id: 'entregado', label: 'Entregadas', count: deliveredOrders.length },
            ] as const
          ).map((tab) => {
            const isSelected = filter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-white text-gray-900 shadow-sm font-bold'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isSelected ? 'bg-[#1C3F32] text-white' : 'bg-stone-200 text-gray-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 text-center text-xs text-gray-400">Cargando comandas...</div>
      ) : filteredOrders.length === 0 ? (
        <div className="py-20 text-center text-gray-400 bg-white rounded-3xl border border-black/[0.05] shadow-sm space-y-2">
          <p className="font-serif text-2xl text-gray-700">Sin comandas en esta vista</p>
          <p className="text-xs max-w-sm mx-auto text-gray-400">
            Las compras confirmadas en la tienda en línea aparecen automáticamente aquí.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredOrders.map((order) => {
            const statusMap: Record<string, { bg: string; dot: string; label: string }> = {
              confirmado: { bg: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500', label: 'Confirmado' },
              en_preparacion: { bg: 'bg-blue-50 text-blue-800 border-blue-200', dot: 'bg-blue-500 animate-pulse', label: 'En Preparación' },
              en_camino: { bg: 'bg-purple-50 text-purple-800 border-purple-200', dot: 'bg-purple-500', label: 'En Camino / Listo' },
              entregado: { bg: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-500', label: 'Entregado' },
            };
            const st = statusMap[order.estado] || statusMap.confirmado;

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl p-5 border border-black/[0.06] shadow-sm flex flex-col justify-between min-h-[300px]"
              >
                <div>
                  <div className="pb-3 border-b border-gray-100">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${st.bg}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                        {st.label}
                      </span>
                      <span className="text-[10px] font-mono text-gray-400">
                        {new Date(order.fecha).toLocaleTimeString('es-CR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <h3 className="font-serif text-xl font-bold text-gray-900 leading-tight">
                      {order.numeroPedido} · {order.cliente.nombre.split(' ')[0]}
                    </h3>
                    <p className="text-[11px] text-gray-500 truncate mt-0.5">
                      {order.logistica?.zona} ({order.logistica?.tiempoEstimado})
                    </p>
                  </div>

                  <div className="py-3 max-h-[155px] overflow-y-auto space-y-2">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2.5">
                        <span className="font-mono text-xs font-extrabold text-[#1C3F32] bg-emerald-50 border border-emerald-100 w-6 h-6 rounded-lg flex items-center justify-center shrink-0">
                          {item.quantity}×
                        </span>
                        <span className="font-semibold text-gray-900 text-xs uppercase leading-snug">
                          {item.name}
                        </span>
                      </div>
                    ))}
                    {order.logistica?.notasCliente && (
                      <div className="p-2 rounded-xl bg-amber-50 text-amber-900 text-[11px]">
                        📝 {order.logistica.notasCliente}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2 mt-auto">
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-gray-400 block">Total</span>
                    <span className="font-mono font-bold text-sm text-gray-900">
                      {formatPrice(order.totalCRC, 'CRC')}
                    </span>
                  </div>

                  <div>
                    {order.estado === 'confirmado' && (
                      <button
                        onClick={() => handleAdvance(order.id, 'en_preparacion')}
                        className="bg-[#1C3F32] hover:bg-[#152e25] text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-sm"
                      >
                        Iniciar Cocina
                      </button>
                    )}
                    {order.estado === 'en_preparacion' && (
                      <button
                        onClick={() => handleAdvance(order.id, 'en_camino')}
                        className="bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-sm"
                      >
                        Despachar Ruta
                      </button>
                    )}
                    {order.estado === 'en_camino' && (
                      <button
                        onClick={() => handleAdvance(order.id, 'entregado')}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-sm"
                      >
                        Marcar Entregado
                      </button>
                    )}
                    {order.estado === 'entregado' && (
                      <span className="text-[11px] font-semibold text-emerald-700">✓ Completado</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
