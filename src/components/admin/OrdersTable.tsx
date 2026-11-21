import React, { useState } from 'react';
import { useAdminOrders, useUpdateAdminOrderStatus } from '../../hooks/useMenu';
import { formatPrice } from '../../lib/utils';
import type { AdminPedido } from '../../lib/api';

export const OrdersTable: React.FC = () => {
  const { data: orders = [], isLoading, error } = useAdminOrders();
  const updateStatusMutation = useUpdateAdminOrderStatus();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('todos');

  // Métricas calculadas desde SQLite
  const totalOrdersCount = orders.length;
  const totalRevenueCRC = orders.reduce((acc, o) => acc + o.totalCRC, 0);
  const pendingOrdersCount = orders.filter((o) => o.estado === 'confirmado' || o.estado === 'en_preparacion').length;
  const deliveredOrdersCount = orders.filter((o) => o.estado === 'entregado').length;

  // Filtrado reactivo
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.numeroPedido.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.cliente.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.cliente.telefono.includes(searchTerm) ||
      order.cliente.correo.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'todos' || order.estado === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    try {
      await updateStatusMutation.mutateAsync({ id: orderId, estado: newStatus });
    } catch (err: any) {
      alert(`No se pudo actualizar el estado: ${err?.message || 'Error de red'}`);
    }
  };

  const getStatusBadge = (estado: string) => {
    switch (estado) {
      case 'confirmado':
        return {
          bg: 'bg-amber-50 text-amber-800 border-amber-200',
          dot: 'bg-amber-500',
          label: 'Confirmado / Nuevo',
        };
      case 'en_preparacion':
        return {
          bg: 'bg-blue-50 text-blue-800 border-blue-200',
          dot: 'bg-blue-500 animate-pulse',
          label: 'En Preparación',
        };
      case 'en_camino':
        return {
          bg: 'bg-purple-50 text-purple-800 border-purple-200',
          dot: 'bg-purple-500',
          label: 'En Camino (Delivery)',
        };
      case 'entregado':
        return {
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          dot: 'bg-emerald-500',
          label: 'Entregado con Éxito',
        };
      default:
        return {
          bg: 'bg-gray-100 text-gray-700 border-gray-200',
          dot: 'bg-gray-400',
          label: estado,
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* CABECERA CON MÉTRICAS */}
      <div className="bg-white p-6 rounded-3xl border border-black/[0.05] shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#1C3F32] block mb-1">
              COMERCIO ELECTRÓNICO • BASE DE DATOS SQLITE
            </span>
            <h2 className="font-serif text-3xl font-bold text-gray-900">
              Gestión de Pedidos en Línea
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Registro histórico y despacho en tiempo real de órdenes recibidas en la tienda.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              Sincronizado con SQLite
            </span>
          </div>
        </div>

        {/* Tarjetas de Métricas Rápidas */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3.5 bg-stone-50 rounded-2xl border border-black/[0.03]">
            <span className="text-[11px] text-gray-400 font-medium block">Total Pedidos</span>
            <span className="font-mono text-xl font-bold text-gray-900 mt-0.5 block">
              {totalOrdersCount}
            </span>
          </div>

          <div className="p-3.5 bg-stone-50 rounded-2xl border border-black/[0.03]">
            <span className="text-[11px] text-gray-400 font-medium block">Ventas Totales</span>
            <span className="font-mono text-xl font-bold text-[#1C3F32] mt-0.5 block">
              {formatPrice(totalRevenueCRC, 'CRC')}
            </span>
          </div>

          <div className="p-3.5 bg-stone-50 rounded-2xl border border-black/[0.03]">
            <span className="text-[11px] text-amber-600 font-medium block">Por Despachar</span>
            <span className="font-mono text-xl font-bold text-amber-700 mt-0.5 block">
              {pendingOrdersCount}
            </span>
          </div>

          <div className="p-3.5 bg-stone-50 rounded-2xl border border-black/[0.03]">
            <span className="text-[11px] text-emerald-600 font-medium block">Entregados</span>
            <span className="font-mono text-xl font-bold text-emerald-700 mt-0.5 block">
              {deliveredOrdersCount}
            </span>
          </div>
        </div>
      </div>

      {/* FILTROS Y BÚSQUEDA */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-black/[0.05] shadow-2xs">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Buscar por # pedido, cliente, teléfono o correo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-stone-50 border border-gray-200 rounded-xl px-3.5 py-2 pl-9 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#1C3F32]"
          />
          <span className="absolute left-3 top-2.5 text-gray-400 text-xs">🔍</span>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 text-xs"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {[
            { id: 'todos', label: 'Todos' },
            { id: 'confirmado', label: 'Nuevos' },
            { id: 'en_preparacion', label: 'En Cocina' },
            { id: 'en_camino', label: 'En Camino' },
            { id: 'entregado', label: 'Entregados' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === tab.id
                  ? 'bg-[#1C3F32] text-white shadow-2xs'
                  : 'bg-stone-50 text-gray-600 hover:bg-stone-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* LISTA / TABLA DE PEDIDOS */}
      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 text-center text-xs text-gray-400 border border-gray-100">
          Cargando pedidos desde SQLite...
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-600 rounded-3xl p-8 text-center text-xs border border-red-200">
          Error al cargar los pedidos. Asegúrate de que el servidor esté activo.
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center text-gray-400 border border-gray-100 space-y-2">
          <div className="text-3xl">📦</div>
          <p className="text-sm font-semibold text-gray-700">No se encontraron pedidos</p>
          <p className="text-xs">
            {searchTerm || statusFilter !== 'todos'
              ? 'Prueba modificando tus filtros o término de búsqueda.'
              : 'Aún no se han recibido compras en la tienda virtual.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order: AdminPedido) => {
            const badge = getStatusBadge(order.estado);
            const formattedDate = new Date(order.fecha).toLocaleString('es-CR', {
              dateStyle: 'medium',
              timeStyle: 'short',
            });

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-black/[0.06] p-5 shadow-xs hover:shadow-md transition-all space-y-4"
              >
                {/* Cabecera del Pedido */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-gray-100 gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-sm bg-stone-100 text-[#1C3F32] px-2.5 py-1 rounded-xl border border-black/[0.05]">
                      {order.numeroPedido}
                    </span>
                    <span className="text-xs text-gray-500">
                      📅 {formattedDate}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${badge.bg}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                      {badge.label}
                    </span>

                    {/* Selector de cambio de estado */}
                    <select
                      value={order.estado}
                      disabled={updateStatusMutation.isPending}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="text-xs font-semibold bg-stone-50 border border-gray-200 rounded-xl px-2.5 py-1 text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#1C3F32]"
                    >
                      <option value="confirmado">Confirmado</option>
                      <option value="en_preparacion">En Preparación</option>
                      <option value="en_camino">En Camino (Delivery)</option>
                      <option value="entregado">Entregado</option>
                      <option value="cancelado">Cancelado</option>
                    </select>
                  </div>
                </div>

                {/* Cuerpo: Datos del Cliente y Productos Comprados */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                  {/* Datos del Cliente */}
                  <div className="p-3.5 bg-stone-50/70 rounded-2xl border border-black/[0.03] space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                      DATOS DE ENTREGA (CLIENTES TABLE)
                    </span>
                    <p className="font-semibold text-gray-900 text-sm">{order.cliente.nombre}</p>
                    <p className="text-gray-600">📞 {order.cliente.telefono}</p>
                    <p className="text-gray-600">✉️ {order.cliente.correo}</p>
                    <p className="text-gray-700 pt-1 border-t border-gray-200/60 mt-1">
                      📍 <strong>Dirección:</strong> {order.cliente.direccion}
                    </p>
                  </div>

                  {/* Productos y Detalle del Pedido */}
                  <div className="p-3.5 bg-stone-50/70 rounded-2xl border border-black/[0.03] space-y-2 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">
                        PLATILLOS SOLICITADOS (DETALLE_PEDIDO)
                      </span>
                      <div className="space-y-1.5">
                        {order.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between items-center text-gray-800">
                            <span className="font-medium">
                              <span className="font-bold text-[#1C3F32] mr-1.5">{it.quantity}×</span>
                              {it.name}
                            </span>
                            <span className="font-mono text-gray-600">
                              {formatPrice(it.priceCRC * it.quantity, 'CRC')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Total y Pago */}
                    <div className="pt-2 border-t border-gray-200/80 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-gray-400 block">Método de Pago:</span>
                        <span className="font-semibold text-gray-800 text-[11px]">
                          {order.pago.metodo} ({order.pago.estado})
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-gray-400 block">Total Cobrado:</span>
                        <span className="font-mono font-bold text-sm text-[#1C3F32]">
                          {formatPrice(order.totalCRC, 'CRC')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Acciones de la comanda */}
                <div className="pt-1 flex justify-end gap-2 text-xs">
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 text-gray-600 hover:text-gray-900 bg-stone-100 hover:bg-stone-200 px-3 py-1.5 rounded-xl transition-colors font-medium"
                  >
                    <span>🖨️ Imprimir Comanda</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
