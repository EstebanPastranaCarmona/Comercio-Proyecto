import React, { useState, useEffect } from 'react';
import { useMenuStore } from '../../store/useMenuStore';
import { useClientAuth } from '../../hooks/useClientAuth';
import { useCreateOrder } from '../../hooks/useMenu';
import { formatPrice } from '../../lib/utils';
import type { CreatePedidoResponse } from '../../lib/api';

type CheckoutStep = 'cart' | 'client' | 'payment' | 'confirmation';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    currency,
    isCartOpen,
    setIsCartOpen,
    addItemQuantity,
    removeItemQuantity,
    clearCart,
    getTableTotal,
  } = useMenuStore();

  const { currentClient, setIsAuthModalOpen } = useClientAuth();

  const [step, setStep] = useState<CheckoutStep>('cart');

  // Datos del Cliente (Actividad 7)
  const [clientData, setClientData] = useState({
    nombre: '',
    correo: '',
    telefono: '',
    direccion: '',
  });

  // Sincronizar automáticamente si el cliente ya está logueado
  useEffect(() => {
    if (currentClient) {
      setClientData({
        nombre: currentClient.nombre || '',
        correo: currentClient.correo || '',
        telefono: currentClient.telefono || '',
        direccion: currentClient.direccion || '',
      });
    }
  }, [currentClient]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Datos del Método de Pago Simulado (Actividad 8)
  const [paymentMethod, setPaymentMethod] = useState<
    'Tarjeta de crédito (simulación)' | 'Tarjeta de débito (simulación)' | 'Transferencia bancaria / SINPE (simulación)'
  >('Tarjeta de crédito (simulación)');

  // Datos ficticios del pago para la simulación visual
  const [fakeCard, setFakeCard] = useState({
    numero: '•••• •••• •••• 4242',
    titular: '',
    vencimiento: '12/28',
    cvv: '•••',
  });

  // Resultado de confirmación
  const [confirmedOrder, setConfirmedOrder] = useState<CreatePedidoResponse | null>(null);

  const createOrderMutation = useCreateOrder();
  const totalAmount = getTableTotal(currency);

  if (!isCartOpen) return null;

  // Validación de formulario de cliente (Actividad 7)
  const validateClientForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!clientData.nombre.trim()) {
      newErrors.nombre = 'El nombre completo es obligatorio.';
    }

    if (!clientData.correo.trim()) {
      newErrors.correo = 'El correo electrónico es obligatorio.';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(clientData.correo)) {
        newErrors.correo = 'Ingrese un formato de correo válido (ej: cliente@correo.com).';
      }
    }

    if (!clientData.telefono.trim()) {
      newErrors.telefono = 'El número telefónico es obligatorio.';
    } else if (clientData.telefono.trim().length < 8) {
      newErrors.telefono = 'Ingrese un teléfono de al menos 8 dígitos.';
    }

    if (!clientData.direccion.trim()) {
      newErrors.direccion = 'La dirección de entrega es obligatoria.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateClientForm()) {
      setFakeCard((prev) => ({
        ...prev,
        titular: clientData.nombre.toUpperCase(),
      }));
      setStep('payment');
    }
  };

  const handleConfirmPurchase = async () => {
    if (cart.length === 0) return;

    try {
      const totalCRC = getTableTotal('CRC');
      const totalUSD = getTableTotal('USD');

      // Agrupar productos para la base de datos
      const itemsPayload = cart.map((item) => ({
        id_producto: Number(item.dishId) || 1,
        name: item.name,
        quantity: item.quantity,
        priceCRC: item.priceCRC,
        priceUSD: item.priceUSD,
      }));

      const res = await createOrderMutation.mutateAsync({
        cliente: clientData,
        items: itemsPayload,
        metodo_pago: paymentMethod,
        totalCRC,
        totalUSD,
      });

      setConfirmedOrder(res);
      setStep('confirmation');
      clearCart();
    } catch (err: any) {
      alert(`Error al procesar la compra: ${err?.message || 'Error de conexión'}`);
    }
  };

  const handleClose = () => {
    if (step === 'confirmation') {
      setStep('cart');
      setConfirmedOrder(null);
    }
    setIsCartOpen(false);
  };

  // Eliminar producto por completo del carrito
  const handleRemoveCompletely = (itemId: string) => {
    // Si la cantidad es > 1, podemos reducir hasta 0
    const item = cart.find((i) => i.id === itemId);
    if (!item) return;
    for (let c = 0; c < item.quantity; c++) {
      removeItemQuantity(itemId);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Fondo oscurecido */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={handleClose}
      />

      <div className="relative z-10 w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl max-h-[90dvh] overflow-hidden shadow-2xl flex flex-col border border-black/[0.08]">
        {/* HEADER */}
        <div className="p-5 pb-3 flex items-center justify-between border-b border-gray-100 bg-white shrink-0">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#1C3F32]">
              {step === 'cart' && 'Paso 1 de 3: Carrito de Compras'}
              {step === 'client' && 'Paso 2 de 3: Datos de Entrega'}
              {step === 'payment' && 'Paso 3 de 3: Simulación de Pago'}
              {step === 'confirmation' && 'Orden Completada'}
            </span>
            <h2 className="font-serif text-2xl font-bold text-gray-900 tracking-tight">
              {step === 'cart' && 'Tu Pedido'}
              {step === 'client' && 'Registro del Cliente'}
              {step === 'payment' && 'Método de Pago'}
              {step === 'confirmation' && '¡Compra Exitosa!'}
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* ============================================================== */}
        {/* PASO 1: CARRITO DE COMPRAS (Actividad 5)                         */}
        {/* ============================================================== */}
        {step === 'cart' && (
          <>
            <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-16 text-gray-400">
                  <div className="text-4xl mb-3">🛒</div>
                  <p className="text-sm font-semibold text-gray-700">Tu carrito está vacío</p>
                  <p className="text-xs mt-1">Explora nuestro menú y añade tus platillos favoritos.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map((item) => {
                    const itemPrice = currency === 'CRC' ? item.priceCRC : item.priceUSD;
                    const subtotalItem = itemPrice * item.quantity;

                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 p-3 bg-stone-50 rounded-2xl border border-black/[0.04]"
                      >
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-xs text-gray-900 truncate">
                            {item.name}
                          </h4>
                          <span className="text-[11px] text-gray-500 font-mono">
                            {formatPrice(itemPrice, currency)} c/u
                          </span>
                        </div>

                        {/* Modificar Cantidad */}
                        <div className="flex items-center gap-2">
                          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-white shadow-2xs">
                            <button
                              onClick={() => removeItemQuantity(item.id)}
                              className="px-2.5 py-1 text-gray-600 hover:bg-gray-100 font-bold text-xs"
                              title="Disminuir"
                            >
                              -
                            </button>
                            <span className="px-2 text-xs font-bold text-gray-900 min-w-6 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => addItemQuantity(item.id)}
                              className="px-2.5 py-1 text-gray-600 hover:bg-gray-100 font-bold text-xs"
                              title="Aumentar"
                            >
                              +
                            </button>
                          </div>

                          {/* Subtotal del producto */}
                          <span className="font-bold text-xs text-gray-900 min-w-16 text-right font-mono">
                            {formatPrice(subtotalItem, currency)}
                          </span>

                          {/* Botón eliminar producto */}
                          <button
                            onClick={() => handleRemoveCompletely(item.id)}
                            className="text-gray-400 hover:text-red-500 text-xs p-1"
                            title="Eliminar del carrito"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t border-gray-100 bg-white space-y-4 shrink-0">
                <div className="flex justify-between items-center text-xs text-gray-600">
                  <span>Subtotal:</span>
                  <span className="font-mono font-semibold">{formatPrice(totalAmount, currency)}</span>
                </div>
                <div className="flex justify-between items-center text-sm font-bold text-gray-900 border-t border-dashed pt-2">
                  <span>Total a Pagar:</span>
                  <span className="font-mono text-base text-[#1C3F32]">{formatPrice(totalAmount, currency)}</span>
                </div>

                {!currentClient ? (
                  <div className="space-y-2">
                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
                      <span>🔒</span>
                      <span>Debes registrarte o iniciar sesión para poder pedir.</span>
                    </div>
                    <button
                      onClick={() =>
                        setIsAuthModalOpen(
                          true,
                          'Para realizar pedidos en línea, por favor crea tu cuenta o inicia sesión.'
                        )
                      }
                      className="w-full bg-[#1C3F32] hover:bg-[#142e25] text-white py-3.5 rounded-2xl font-semibold text-sm shadow-md active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                    >
                      <span>👤 Iniciar Sesión / Registrarse para Pedir</span>
                      <span>→</span>
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setStep('client')}
                    className="w-full bg-[#1C3F32] hover:bg-[#142e25] text-white py-3.5 rounded-2xl font-semibold text-sm shadow-md active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                  >
                    <span>Continuar con Datos de Entrega</span>
                    <span>→</span>
                  </button>
                )}
              </div>
            )}
          </>
        )}

        {/* ============================================================== */}
        {/* PASO 2: CONFIRMACIÓN DE DATOS DEL CLIENTE REGISTRADO (Actividad 7) */}
        {/* ============================================================== */}
        {step === 'client' && (
          <form onSubmit={handleProceedToPayment} className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4 text-xs">
              <div className="bg-emerald-50 text-[#1C3F32] p-3 rounded-xl border border-emerald-200/60 leading-relaxed text-[11px] flex items-center justify-between">
                <div>
                  <span className="font-bold block">👤 Cuenta autenticada: {currentClient?.nombre}</span>
                  <span className="text-[10px] text-gray-500">Registrado en la base de datos de clientes</span>
                </div>
                <span className="text-emerald-600 font-bold text-xs">✓ Verificado</span>
              </div>

              {/* Nombre Completo */}
              <div className="space-y-1">
                <label className="font-semibold text-gray-700 block">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  placeholder="Ej: Sofía Ramírez Mora"
                  value={clientData.nombre}
                  onChange={(e) => setClientData({ ...clientData, nombre: e.target.value })}
                  className={`w-full border rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C3F32] ${
                    errors.nombre ? 'border-red-400 bg-red-50/50' : 'border-gray-200 bg-white'
                  }`}
                />
                {errors.nombre && <p className="text-red-500 text-[10px]">{errors.nombre}</p>}
              </div>

              {/* Correo Electrónico */}
              <div className="space-y-1">
                <label className="font-semibold text-gray-700 block">
                  Correo Electrónico * (para confirmación de pedido)
                </label>
                <input
                  type="email"
                  placeholder="ejemplo@correo.com"
                  value={clientData.correo}
                  onChange={(e) => setClientData({ ...clientData, correo: e.target.value })}
                  className={`w-full border rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C3F32] ${
                    errors.correo ? 'border-red-400 bg-red-50/50' : 'border-gray-200 bg-white'
                  }`}
                />
                {errors.correo && <p className="text-red-500 text-[10px]">{errors.correo}</p>}
              </div>

              {/* Teléfono */}
              <div className="space-y-1">
                <label className="font-semibold text-gray-700 block">
                  Número Telefónico *
                </label>
                <input
                  type="tel"
                  placeholder="Ej: +506 8844 2211"
                  value={clientData.telefono}
                  onChange={(e) => setClientData({ ...clientData, telefono: e.target.value })}
                  className={`w-full border rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C3F32] ${
                    errors.telefono ? 'border-red-400 bg-red-50/50' : 'border-gray-200 bg-white'
                  }`}
                />
                {errors.telefono && <p className="text-red-500 text-[10px]">{errors.telefono}</p>}
              </div>

              {/* Dirección de Entrega */}
              <div className="space-y-1">
                <label className="font-semibold text-gray-700 block">
                  Dirección Exacta de Entrega *
                </label>
                <textarea
                  rows={3}
                  placeholder="Provincia, cantón, señas exactas (casa, color de portón, etc.)"
                  value={clientData.direccion}
                  onChange={(e) => setClientData({ ...clientData, direccion: e.target.value })}
                  className={`w-full border rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C3F32] ${
                    errors.direccion ? 'border-red-400 bg-red-50/50' : 'border-gray-200 bg-white'
                  }`}
                />
                {errors.direccion && <p className="text-red-500 text-[10px]">{errors.direccion}</p>}
              </div>
            </div>

            <div className="p-5 border-t border-gray-100 bg-white flex gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="w-1/3 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold text-xs transition-colors"
              >
                ← Volver
              </button>
              <button
                type="submit"
                className="flex-1 bg-[#1C3F32] hover:bg-[#142e25] text-white py-3 rounded-xl font-semibold text-xs shadow-md active:scale-[0.99] transition-all"
              >
                Continuar a Método de Pago →
              </button>
            </div>
          </form>
        )}

        {/* ============================================================== */}
        {/* PASO 3: SIMULACIÓN DE PAGO (Actividad 8)                         */}
        {/* ============================================================== */}
        {step === 'payment' && (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4 text-xs">
              {/* Advertencia académica obligatoria */}
              <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3.5 rounded-2xl space-y-1 text-[11px]">
                <div className="font-bold flex items-center gap-1.5">
                  <span>⚠️</span>
                  <span>Ambiente de Simulación Académica</span>
                </div>
                <p>
                  No se conectará ninguna pasarela bancaria real. <strong>No ingrese números reales de tarjetas ni claves bancarias.</strong>
                </p>
              </div>

              {/* Selector de Método de Pago */}
              <div className="space-y-2">
                <label className="font-bold text-gray-800 text-xs block">
                  Seleccione un método de pago:
                </label>

                <div className="space-y-2">
                  {[
                    { id: 'Tarjeta de crédito (simulación)', label: '💳 Tarjeta de Crédito (Simulada)' },
                    { id: 'Tarjeta de débito (simulación)', label: '💳 Tarjeta de Débito (Simulada)' },
                    { id: 'Transferencia bancaria / SINPE (simulación)', label: '📲 Transferencia Bancaria / SINPE Móvil' },
                  ].map((method) => (
                    <label
                      key={method.id}
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        paymentMethod === method.id
                          ? 'border-[#1C3F32] bg-[#1C3F32]/5 font-semibold text-[#1C3F32]'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment_method"
                        value={method.id}
                        checked={paymentMethod === method.id}
                        onChange={() => setPaymentMethod(method.id as any)}
                        className="accent-[#1C3F32]"
                      />
                      <span>{method.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Vista previa simulada según el método */}
              {paymentMethod.includes('Tarjeta') ? (
                <div className="bg-linear-to-br from-stone-800 to-stone-900 text-white p-4 rounded-2xl shadow-md space-y-3 font-mono">
                  <div className="flex justify-between items-center text-[10px] text-stone-400">
                    <span>CASA TAMARINDO • SECURE PAY</span>
                    <span>SIMULADA</span>
                  </div>
                  <div className="text-sm tracking-widest text-stone-200 pt-1">
                    {fakeCard.numero}
                  </div>
                  <div className="flex justify-between items-end text-[10px] pt-2">
                    <div>
                      <div className="text-stone-400 text-[8px] uppercase">Titular</div>
                      <div className="font-sans font-semibold truncate max-w-48">
                        {fakeCard.titular || 'CLIENTE ESTIMADO'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-stone-400 text-[8px] uppercase">Expira</div>
                      <div>{fakeCard.vencimiento}</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-stone-50 border border-black/[0.06] p-4 rounded-2xl space-y-2 text-[11px] text-gray-600">
                  <h4 className="font-bold text-gray-900">Instrucciones para SINPE Móvil / Transferencia:</h4>
                  <p>Número SINPE Móvil Restaurante: <strong>+506 8844-2211</strong></p>
                  <p>A nombre de: <strong>Casa Tamarindo S.A.</strong></p>
                  <p>Detalle de la transferencia: <strong>Pedido en Línea - {clientData.nombre}</strong></p>
                  <p className="text-[10px] text-gray-500 italic">
                    Al confirmar, el sistema registrará la orden como pre-aprobada para preparación inmediata.
                  </p>
                </div>
              )}

              {/* Resumen previo al pago */}
              <div className="bg-stone-50 p-3.5 rounded-2xl border border-black/[0.04] space-y-1.5">
                <div className="flex justify-between text-gray-600 text-xs">
                  <span>Entrega para:</span>
                  <span className="font-semibold text-gray-900">{clientData.nombre}</span>
                </div>
                <div className="flex justify-between text-gray-600 text-xs">
                  <span>Dirección:</span>
                  <span className="font-semibold text-gray-900 truncate max-w-56">{clientData.direccion}</span>
                </div>
                <div className="flex justify-between text-gray-900 font-bold text-xs pt-1 border-t border-gray-200">
                  <span>Monto Total a Confirmar:</span>
                  <span className="text-[#1C3F32] font-mono">{formatPrice(totalAmount, currency)}</span>
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-gray-100 bg-white flex gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setStep('client')}
                className="w-1/3 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold text-xs transition-colors"
              >
                ← Volver
              </button>
              <button
                type="button"
                disabled={createOrderMutation.isPending}
                onClick={handleConfirmPurchase}
                className="flex-1 bg-[#1C3F32] hover:bg-[#142e25] disabled:opacity-50 text-white py-3 rounded-xl font-semibold text-xs shadow-md active:scale-[0.99] transition-all flex items-center justify-center gap-2"
              >
                {createOrderMutation.isPending ? (
                  <span>Procesando pago...</span>
                ) : (
                  <span>Confirmar y Pagar Compra ✓</span>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PASO 4: CONFIRMACIÓN DEL PEDIDO (Actividad 8)                   */}
        {/* ============================================================== */}
        {step === 'confirmation' && confirmedOrder && (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-5 text-center">
              {/* Badge de éxito */}
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-[#1C3F32] flex items-center justify-center text-3xl shadow-inner animate-bounce">
                ✓
              </div>

              <div>
                <h3 className="font-serif text-2xl font-bold text-gray-900">
                  {confirmedOrder.mensaje || '¡Compra Exitosa!'}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Hemos enviado el comprobante a <strong>{confirmedOrder.cliente.correo}</strong>
                </p>
              </div>

              {/* Tarjeta de Resumen Detallado */}
              <div className="bg-stone-50 rounded-2xl border border-black/[0.06] p-4 text-left space-y-3 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                  <span className="text-[11px] text-gray-500 font-medium">Número de Pedido:</span>
                  <span className="font-mono font-bold text-[#1C3F32] text-sm bg-white px-2 py-0.5 rounded-lg border border-black/[0.06]">
                    {confirmedOrder.numeroPedido}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-gray-400 block">Cliente:</span>
                    <span className="font-semibold text-gray-800">{confirmedOrder.cliente.nombre}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Teléfono:</span>
                    <span className="font-semibold text-gray-800">{confirmedOrder.cliente.telefono}</span>
                  </div>
                </div>

                <div className="text-[11px]">
                  <span className="text-gray-400 block">Dirección de entrega:</span>
                  <span className="font-semibold text-gray-800">{confirmedOrder.cliente.direccion}</span>
                </div>

                {/* Lista de platillos comprados */}
                <div className="pt-2 border-t border-gray-200 space-y-1.5">
                  <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block">
                    Productos Comprados:
                  </span>
                  {confirmedOrder.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-gray-700">
                      <span>{it.quantity}× {it.name}</span>
                      <span className="font-mono font-semibold">
                        {formatPrice(currency === 'CRC' ? it.priceCRC * it.quantity : it.priceUSD * it.quantity, currency)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-gray-200 flex justify-between items-center font-bold text-sm text-gray-900">
                  <span>Monto Total Pagado:</span>
                  <span className="text-[#1C3F32] font-mono text-base">
                    {formatPrice(currency === 'CRC' ? confirmedOrder.totalCRC : confirmedOrder.totalUSD, currency)}
                  </span>
                </div>

                <div className="text-[10px] text-gray-500 pt-1">
                  Método de pago: <strong>{confirmedOrder.pago.metodo}</strong> (Estado: {confirmedOrder.pago.estado})
                </div>
              </div>

              {/* Mensaje de preparación */}
              <div className="text-xs text-stone-500 bg-white p-3 rounded-xl border border-dashed border-gray-200">
                🍽️ Tu pedido ha sido derivado a cocina y un repartidor lo entregará en un estimado de 35 a 45 minutos.
              </div>
            </div>

            <div className="p-5 border-t border-gray-100 bg-white flex gap-3 shrink-0">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-1/3 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <span>🖨️ Imprimir</span>
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 bg-[#1C3F32] hover:bg-[#142e25] text-white py-3 rounded-xl font-semibold text-xs shadow-md active:scale-[0.99] transition-all"
              >
                Volver a la Tienda
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
