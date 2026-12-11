import React, { useState, useEffect } from 'react';
import { useMenuStore } from '../../store/useMenuStore';
import { useClientAuth } from '../../hooks/useClientAuth';
import { useClientOrders } from '../../hooks/useMenu';
import { api, type AdminPedido } from '../../lib/api';
import { formatPrice } from '../../lib/utils';

const STAGES = [
  { key: 'confirmado', label: 'Confirmado', icon: '🧾', desc: 'Orden recibida y pago validado' },
  { key: 'en_preparacion', label: 'En Cocina', icon: '🍳', desc: 'Chefs preparando sus platillos' },
  { key: 'en_camino', label: 'En Camino', icon: '🛵', desc: 'Repartidor en ruta o listo en barra' },
  { key: 'entregado', label: 'Entregado', icon: '✅', desc: 'Pedido entregado con éxito' },
];

export const OrderTrackingModal: React.FC = () => {
  const { isTrackingOpen, setIsTrackingOpen, trackingCode, currency } = useMenuStore();
  const { currentClient } = useClientAuth();
  const { data: clientOrders = [] } = useClientOrders(currentClient?.id_cliente);

  const [codeInput, setCodeInput] = useState(trackingCode || 'CT-00001');
  const [trackedOrder, setTrackedOrder] = useState<AdminPedido | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrder = async (code: string) => {
    if (!code.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const order = await api.getSeguimientoPedido(code.trim());
      setTrackedOrder(order);
    } catch (err: any) {
      setTrackedOrder(null);
      setError(err?.message || 'No se pudo localizar el pedido.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isTrackingOpen) {
      const targetCode = trackingCode || clientOrders[0]?.numeroPedido || 'CT-00001';
      setCodeInput(targetCode);
      fetchOrder(targetCode);
    }
  }, [isTrackingOpen, trackingCode]);

  if (!isTrackingOpen) return null;

  const currentStageIdx = trackedOrder
    ? Math.max(0, STAGES.findIndex((s) => s.key === trackedOrder.estado))
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-xl bg-white rounded-3xl max-h-[88dvh] overflow-hidden shadow-2xl flex flex-col border border-black/10">
        {/* Header */}
        <div className="p-5 pb-3 border-b border-gray-100 flex items-center justify-between bg-stone-50">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#1C3F32]">
              Logística y Trazabilidad en Tiempo Real
            </span>
            <h3 className="font-serif text-xl font-bold text-gray-900">
              Rastreo de Pedidos
            </h3>
          </div>
          <button
            onClick={() => setIsTrackingOpen(false)}
            className="w-8 h-8 rounded-full bg-gray-200/70 hover:bg-gray-300 flex items-center justify-center text-gray-600 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* Buscador por código */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchOrder(codeInput);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Ej: CT-00001"
              className="flex-1 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#1C3F32]"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-[#1C3F32] hover:bg-[#142e25] text-white px-4 py-2.5 rounded-xl font-semibold text-xs shadow-sm"
            >
              {loading ? 'Buscando...' : 'Rastrear'}
            </button>
          </form>

          {/* Historial rápido si el cliente está autenticado */}
          {currentClient && clientOrders.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Tus pedidos recientes ({currentClient.nombre.split(' ')[0]}):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {clientOrders.slice(0, 5).map((ord) => (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => {
                      setCodeInput(ord.numeroPedido);
                      fetchOrder(ord.numeroPedido);
                    }}
                    className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold border transition-all ${
                      trackedOrder?.numeroPedido === ord.numeroPedido
                        ? 'bg-[#1C3F32] text-white border-[#1C3F32]'
                        : 'bg-stone-50 text-gray-700 border-gray-200 hover:bg-stone-100'
                    }`}
                  >
                    {ord.numeroPedido}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {error}
            </div>
          )}

          {trackedOrder && (
            <div className="space-y-4">
              {/* Cabecera del pedido encontrado */}
              <div className="bg-stone-50 rounded-2xl p-4 border border-black/[0.05] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-base text-[#1C3F32] block">
                    {trackedOrder.numeroPedido}
                  </span>
                  <span className="text-[11px] text-gray-500">
                    Cliente: <strong>{trackedOrder.cliente.nombre}</strong>
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">
                    Total
                  </span>
                  <span className="font-mono font-bold text-sm text-gray-900">
                    {formatPrice(
                      currency === 'CRC' ? trackedOrder.totalCRC : trackedOrder.totalUSD,
                      currency
                    )}
                  </span>
                </div>
              </div>

              {/* Barra de progreso de 4 etapas */}
              <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                  Estado Logístico del Despacho
                </span>
                {trackedOrder.estado === 'cancelado' ? (
                  <div className="p-3 rounded-xl bg-red-50 text-red-700 font-semibold">
                    ❌ Este pedido fue cancelado. Contáctenos para asistencia.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {STAGES.map((stage, idx) => {
                      const active = idx <= currentStageIdx;
                      const isCurrent = idx === currentStageIdx;
                      return (
                        <div
                          key={stage.key}
                          className={`p-2.5 rounded-xl border text-center transition-all ${
                            isCurrent
                              ? 'bg-[#1C3F32] text-white border-[#1C3F32] shadow-sm'
                              : active
                              ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                              : 'bg-stone-50 text-gray-400 border-gray-100'
                          }`}
                        >
                          <div className="text-lg mb-0.5">{stage.icon}</div>
                          <div className="font-bold text-[11px]">{stage.label}</div>
                          <div className={`text-[9px] mt-0.5 leading-tight ${isCurrent ? 'text-emerald-100' : ''}`}>
                            {stage.desc}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Detalles logísticos */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-stone-50 rounded-2xl p-4 border border-black/[0.04]">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase font-bold block">Modalidad / Cobertura</span>
                  <span className="font-semibold text-gray-900 block mt-0.5">
                    {trackedOrder.logistica?.modalidad}
                  </span>
                  <span className="text-[11px] text-gray-600">{trackedOrder.logistica?.zona}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 uppercase font-bold block">Responsable & Tiempo</span>
                  <span className="font-semibold text-gray-900 block mt-0.5">
                    {trackedOrder.logistica?.responsable}
                  </span>
                  <span className="text-[11px] text-[#1C3F32] font-semibold">
                    ETA estimado: {trackedOrder.logistica?.tiempoEstimado}
                  </span>
                </div>
              </div>

              {/* Ítems del pedido */}
              <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                  Resumen de Productos ({trackedOrder.pago.metodo})
                </span>
                {trackedOrder.items.map((it) => (
                  <div key={it.id_detalle} className="flex justify-between text-gray-700">
                    <span>
                      <strong>{it.quantity}×</strong> {it.name}
                    </span>
                    <span className="font-mono">
                      {formatPrice(it.priceCRC * it.quantity, 'CRC')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
