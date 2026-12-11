import React from 'react';
import { useAdminMetrics } from '../../hooks/useMenu';
import { formatPrice } from '../../lib/utils';

export const AdminDashboard: React.FC = () => {
  const { data: metrics, isLoading, error } = useAdminMetrics();

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center text-xs text-gray-400 border border-gray-100">
        Calculando indicadores ejecutivos desde SQLite...
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="bg-red-50 rounded-3xl p-8 text-center text-xs text-red-600 border border-red-200">
        No se pudieron cargar las métricas del servidor.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-black/[0.05] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#1C3F32] block mb-1">
            BACK-END EJECUTIVO • ANALÍTICA DE COMERCIO ELECTRÓNICO
          </span>
          <h2 className="font-serif text-3xl font-bold text-gray-900">
            Resumen Operativo y KPIs
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Consolidado en tiempo real de ventas, inventario, logística y atención al cliente.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          SQLite + Express 5 Activo
        </span>
      </div>

      {/* KPIs principales */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-black/[0.05] shadow-sm">
          <span className="text-[11px] text-gray-400 font-semibold block">Ingresos Acumulados</span>
          <span className="font-mono text-lg sm:text-2xl font-bold text-[#1C3F32] mt-1 block">
            {formatPrice(metrics.ventasTotalesCRC, 'CRC')}
          </span>
          <span className="text-[11px] text-gray-500 font-mono">
            ≈ {formatPrice(metrics.ventasTotalesUSD, 'USD')}
          </span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-black/[0.05] shadow-sm">
          <span className="text-[11px] text-gray-400 font-semibold block">Órdenes Procesadas</span>
          <span className="font-mono text-lg sm:text-2xl font-bold text-gray-900 mt-1 block">
            {metrics.totalPedidos}
          </span>
          <span className="text-[11px] text-gray-500">
            {metrics.porEstado.entregado} entregadas · {metrics.porEstado.confirmado + metrics.porEstado.en_preparacion + metrics.porEstado.en_camino} activas
          </span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-black/[0.05] shadow-sm">
          <span className="text-[11px] text-gray-400 font-semibold block">Clientes Registrados</span>
          <span className="font-mono text-lg sm:text-2xl font-bold text-gray-900 mt-1 block">
            {metrics.totalClientes}
          </span>
          <span className="text-[11px] text-emerald-700 font-medium">
            Cuentas protegidas con scrypt
          </span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-black/[0.05] shadow-sm">
          <span className="text-[11px] text-gray-400 font-semibold block">Catálogo & Soporte</span>
          <span className="font-mono text-lg sm:text-2xl font-bold text-gray-900 mt-1 block">
            {metrics.totalProductos} platillos
          </span>
          <span className={`text-[11px] font-semibold ${metrics.consultasPendientes > 0 ? 'text-amber-600' : 'text-emerald-700'}`}>
            {metrics.consultasPendientes} consulta(s) pendiente(s)
          </span>
        </div>
      </div>

      {/* Distribución por estado logístico + Medios de pago */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white p-6 rounded-3xl border border-black/[0.05] shadow-sm space-y-4">
          <h3 className="font-serif text-lg font-bold text-gray-900">
            Flujo Logístico de Órdenes
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
              <span className="text-[10px] font-bold text-amber-700 uppercase block">Confirmados</span>
              <span className="font-mono text-xl font-bold text-amber-900 mt-1 block">{metrics.porEstado.confirmado}</span>
            </div>
            <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200">
              <span className="text-[10px] font-bold text-blue-700 uppercase block">En Cocina</span>
              <span className="font-mono text-xl font-bold text-blue-900 mt-1 block">{metrics.porEstado.en_preparacion}</span>
            </div>
            <div className="p-3 rounded-2xl bg-purple-50 border border-purple-200">
              <span className="text-[10px] font-bold text-purple-700 uppercase block">En Camino</span>
              <span className="font-mono text-xl font-bold text-purple-900 mt-1 block">{metrics.porEstado.en_camino}</span>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
              <span className="text-[10px] font-bold text-emerald-700 uppercase block">Entregados</span>
              <span className="font-mono text-xl font-bold text-emerald-900 mt-1 block">{metrics.porEstado.entregado}</span>
            </div>
          </div>

          <div className="pt-2 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
              Distribución por Medio de Pago (Simulación)
            </span>
            {metrics.metodosPago.length === 0 ? (
              <p className="text-xs text-gray-400">Sin pagos registrados todavía.</p>
            ) : (
              metrics.metodosPago.map((mp, i) => (
                <div key={i} className="flex items-center justify-between text-xs p-2.5 bg-stone-50 rounded-xl">
                  <span className="font-medium text-gray-800">{mp.metodo}</span>
                  <span className="font-mono font-bold text-[#1C3F32]">
                    {mp.cantidad}x · {formatPrice(mp.totalCRC, 'CRC')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Productos más vendidos y alertas de inventario */}
        <div className="bg-white p-6 rounded-3xl border border-black/[0.05] shadow-sm space-y-4">
          <h3 className="font-serif text-lg font-bold text-gray-900">
            Platillos Más Vendidos & Alertas de Stock
          </h3>

          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
              Top Productos Demandados
            </span>
            {metrics.topProductos.length === 0 ? (
              <p className="text-xs text-gray-400">Aún no hay ventas detalladas.</p>
            ) : (
              metrics.topProductos.map((tp, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs p-2.5 bg-stone-50 rounded-xl">
                  <span className="font-semibold text-gray-800 truncate pr-2">{tp.nombre}</span>
                  <span className="font-mono text-[#1C3F32] font-bold shrink-0">
                    {tp.unidades} uds · {formatPrice(tp.ingresosCRC, 'CRC')}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="pt-2 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
              Alertas de Aprovisionamiento (Stock ≤ 10 uds)
            </span>
            {metrics.stockBajo.length === 0 ? (
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-medium">
                ✓ Todo el inventario cuenta con existencias saludables (&gt; 10 uds).
              </div>
            ) : (
              <div className="space-y-1.5">
                {metrics.stockBajo.map((item) => (
                  <div key={item.id_producto} className="flex items-center justify-between text-xs p-2.5 bg-amber-50 border border-amber-200 rounded-xl">
                    <span className="font-semibold text-amber-900">{item.nombre}</span>
                    <span className="font-mono font-bold text-amber-800">{item.existencia} uds</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
