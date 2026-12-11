import React, { useState, useEffect } from 'react';
import { useMenuStore } from '../../store/useMenuStore';
import { useClientAuth } from '../../hooks/useClientAuth';
import { useCreateOrder } from '../../hooks/useMenu';
import { formatPrice } from '../../lib/utils';
import type { CreatePedidoResponse } from '../../lib/api';

type CheckoutStep = 'cart' | 'client' | 'payment' | 'confirmation';

interface LogisticZoneOption {
  id: string;
  label: string;
  zona: string;
  costoCRC: number;
  tiempo: string;
  responsable: string;
}

const LOGISTIC_OPTIONS: LogisticZoneOption[] = [
  {
    id: 'Delivery - Zona 1 (Tamarindo Centro)',
    label: 'Delivery Zona 1: Playa Tamarindo Centro',
    zona: 'Playa Tamarindo Centro',
    costoCRC: 1000,
    tiempo: '25 - 35 min',
    responsable: 'Flota Motorizada Casa Tamarindo',
  },
  {
    id: 'Delivery - Zona 2 (Langosta / Villarreal)',
    label: 'Delivery Zona 2: Langosta y Villarreal',
    zona: 'Playa Langosta y Villarreal',
    costoCRC: 1500,
    tiempo: '35 - 45 min',
    responsable: 'Flota Motorizada Casa Tamarindo',
  },
  {
    id: 'Delivery - Zona 3 (Huacas / Conchal)',
    label: 'Delivery Zona 3: Huacas y Reserva Conchal',
    zona: 'Huacas y Reserva Conchal',
    costoCRC: 2200,
    tiempo: '45 - 55 min',
    responsable: 'Mensajería Aliada Express',
  },
  {
    id: 'Retiro en Restaurante (Pick-up)',
    label: 'Retiro en Restaurante (Pick-up en Barra)',
    zona: 'Local Casa Tamarindo (200m Sur Rotonda)',
    costoCRC: 0,
    tiempo: '15 - 20 min',
    responsable: 'Anfitrión en Barra Casa Tamarindo',
  },
];

export const CartDrawer: React.FC = () => {
  const {
    cart,
    currency,
    exchangeRate,
    isCartOpen,
    setIsCartOpen,
    addItemQuantity,
    removeItemQuantity,
    clearCart,
    getTableTotal,
    setActiveOrderId,
    setIsTrackingOpen,
  } = useMenuStore();

  const { currentClient, setIsAuthModalOpen } = useClientAuth();
  const [step, setStep] = useState<CheckoutStep>('cart');

  const [clientData, setClientData] = useState({
    nombre: '',
    correo: '',
    telefono: '',
    direccion: '',
  });

  const [logisticModalidad, setLogisticModalidad] = useState<string>(LOGISTIC_OPTIONS[0].id);
  const [notasCliente, setNotasCliente] = useState('');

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

  const [paymentMethod, setPaymentMethod] = useState<
    | 'Tarjeta de crédito (simulación)'
    | 'Tarjeta de débito (simulación)'
    | 'Transferencia bancaria / SINPE (simulación)'
    | 'Efectivo / Datáfono contra entrega (simulación)'
  >('Tarjeta de crédito (simulación)');

  const [fakeCard, setFakeCard] = useState({
    numero: '•••• •••• •••• 4242',
    titular: '',
    vencimiento: '12/28',
  });

  const [confirmedOrder, setConfirmedOrder] = useState<CreatePedidoResponse | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const createOrderMutation = useCreateOrder();

  const subtotalCRC = getTableTotal('CRC');
  const rate = exchangeRate || 515;
  const selectedZone = LOGISTIC_OPTIONS.find((z) => z.id === logisticModalidad) || LOGISTIC_OPTIONS[0];
  const freeShippingApplied = subtotalCRC >= 25000 && selectedZone.costoCRC > 0;
  const shippingCRC = subtotalCRC >= 25000 ? 0 : selectedZone.costoCRC;
  const finalTotalCRC = subtotalCRC + shippingCRC;

  const displayAmount = (crc: number) =>
    currency === 'CRC' ? crc : Number((crc / rate).toFixed(2));

  if (!isCartOpen) return null;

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
    } else if (clientData.telefono.trim().replace(/\D/g, '').length < 8) {
      newErrors.telefono = 'Ingrese un teléfono de al menos 8 dígitos.';
    }

    if (!clientData.direccion.trim()) {
      newErrors.direccion = 'La dirección o referencia de entrega es obligatoria.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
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
    setSubmitError(null);

    try {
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
        totalCRC: finalTotalCRC,
        totalUSD: Number((finalTotalCRC / rate).toFixed(2)),
        logistica: {
          modalidad: logisticModalidad,
          notasCliente,
        },
      });

      setConfirmedOrder(res);
      setActiveOrderId(res.numeroPedido);
      setStep('confirmation');
      clearCart();
    } catch (err: any) {
      setSubmitError(err?.message || 'Error al procesar la compra');
    }
  };

  const handleClose = () => {
    if (step === 'confirmation') {
      setStep('cart');
      setConfirmedOrder(null);
    }
    setSubmitError(null);
    setIsCartOpen(false);
  };

  const handleRemoveCompletely = (itemId: string) => {
    const item = cart.find((i) => i.id === itemId);
    if (!item) return;
    for (let c = 0; c < item.quantity; c++) {
      removeItemQuantity(itemId);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />

      <div className="relative z-10 w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl max-h-[92dvh] overflow-hidden shadow-2xl flex flex-col border border-black/[0.08]">
        {/* HEADER */}
        <div className="p-5 pb-3 flex items-center justify-between border-b border-gray-100 bg-white shrink-0">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#1C3F32]">
              {step === 'cart' && 'Paso 1 de 3: Carrito de Compras'}
              {step === 'client' && 'Paso 2 de 3: Entrega y Logística'}
              {step === 'payment' && 'Paso 3 de 3: Simulación de Pago'}
              {step === 'confirmation' && 'Orden Confirmada en SQLite'}
            </span>
            <h2 className="font-serif text-2xl font-bold text-gray-900 tracking-tight">
              {step === 'cart' && 'Tu Pedido'}
              {step === 'client' && 'Cliente y Cobertura'}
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

        {/* PASO 1: CARRITO */}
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
                  {subtotalCRC < 25000 ? (
                    <div className="bg-emerald-50 border border-emerald-200 text-[#1C3F32] p-2.5 rounded-xl text-[11px] flex flex-wrap items-center justify-between gap-1">
                      <span>🚚 Envío gratis en compras desde {formatPrice(displayAmount(25000), currency)}</span>
                      <span className="font-mono font-bold">
                        Faltan {formatPrice(displayAmount(25000 - subtotalCRC), currency)}
                      </span>
                    </div>
                  ) : (
                    <div className="bg-emerald-100 border border-emerald-300 text-emerald-900 p-2.5 rounded-xl text-[11px] font-semibold">
                      🎉 ¡Tu pedido califica para Envío Gratis en todas las zonas!
                    </div>
                  )}

                  {cart.map((item) => {
                    const itemPrice = currency === 'CRC' ? item.priceCRC : item.priceUSD;
                    const subtotalItem = itemPrice * item.quantity;

                    return (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 bg-stone-50 rounded-2xl border border-black/[0.04]"
                      >
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-xs text-gray-900 leading-snug sm:truncate">
                            {item.name}
                          </h4>
                          <span className="text-[11px] text-gray-500 font-mono">
                            {formatPrice(itemPrice, currency)} c/u
                          </span>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-2 pt-1 sm:pt-0 border-t sm:border-t-0 border-gray-200/60">
                          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
                            <button
                              onClick={() => removeItemQuantity(item.id)}
                              className="px-3 py-1.5 text-gray-600 hover:bg-gray-100 font-bold text-xs"
                              title="Disminuir"
                            >
                              -
                            </button>
                            <span className="px-2.5 text-xs font-bold text-gray-900 min-w-6 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => addItemQuantity(item.id)}
                              className="px-3 py-1.5 text-gray-600 hover:bg-gray-100 font-bold text-xs"
                              title="Aumentar"
                            >
                              +
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-gray-900 min-w-16 text-right font-mono">
                              {formatPrice(subtotalItem, currency)}
                            </span>

                            <button
                              onClick={() => handleRemoveCompletely(item.id)}
                              className="text-gray-400 hover:text-red-500 text-xs p-1.5"
                              title="Eliminar del carrito"
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] border-t border-gray-100 bg-white space-y-4 shrink-0">
                <div className="flex justify-between items-center text-xs text-gray-600">
                  <span>Subtotal productos (IVA incluido):</span>
                  <span className="font-mono font-semibold">{formatPrice(displayAmount(subtotalCRC), currency)}</span>
                </div>
                <div className="flex justify-between items-center text-sm font-bold text-gray-900 border-t border-dashed pt-2">
                  <span>Total Preliminar:</span>
                  <span className="font-mono text-base text-[#1C3F32]">
                    {formatPrice(displayAmount(subtotalCRC), currency)}
                  </span>
                </div>

                {!currentClient ? (
                  <div className="space-y-2">
                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
                      <span>🔒</span>
                      <span>Inicia sesión o regístrate para continuar con tu compra.</span>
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
                    <span>Continuar a Entrega y Logística</span>
                    <span>→</span>
                  </button>
                )}
              </div>
            )}
          </>
        )}

        {/* PASO 2: DATOS DEL CLIENTE + LOGÍSTICA */}
        {step === 'client' && (
          <form onSubmit={handleProceedToPayment} className="flex-1 flex flex-col min-h-0" noValidate>
            <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4 text-xs">
              <div className="bg-emerald-50 text-[#1C3F32] p-3 rounded-xl border border-emerald-200/60 leading-relaxed text-[11px] flex items-center justify-between">
                <div>
                  <span className="font-bold block">👤 Cuenta autenticada: {currentClient?.nombre}</span>
                  <span className="text-[10px] text-gray-500">Registrado en SQLite · Protección Ley N.º 8968</span>
                </div>
                <span className="text-emerald-600 font-bold text-xs">✓ Verificado</span>
              </div>

              {/* Modalidad y Zona Logística */}
              <div className="space-y-2">
                <label className="font-bold text-gray-800 block">
                  Modalidad y Zona de Cobertura Logística *
                </label>
                <div className="space-y-2">
                  {LOGISTIC_OPTIONS.map((opt) => {
                    const isSelected = logisticModalidad === opt.id;
                    const effectiveCost = subtotalCRC >= 25000 ? 0 : opt.costoCRC;
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-start justify-between gap-2 p-3 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'border-[#1C3F32] bg-[#1C3F32]/5'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <input
                            type="radio"
                            name="logistic_zone"
                            value={opt.id}
                            checked={isSelected}
                            onChange={() => setLogisticModalidad(opt.id)}
                            className="accent-[#1C3F32] mt-0.5"
                          />
                          <div>
                            <span className="font-semibold text-gray-900 block">{opt.label}</span>
                            <span className="text-[10px] text-gray-500 block">
                              ⏱ {opt.tiempo} · {opt.responsable}
                            </span>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-[#1C3F32] shrink-0">
                          {effectiveCost === 0 ? 'Gratis' : formatPrice(displayAmount(effectiveCost), currency)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700 block">Nombre Completo *</label>
                  <input
                    type="text"
                    value={clientData.nombre}
                    onChange={(e) => setClientData({ ...clientData, nombre: e.target.value })}
                    className={`w-full border rounded-xl px-3.5 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C3F32] ${
                      errors.nombre ? 'border-red-400 bg-red-50/50' : 'border-gray-200 bg-white'
                    }`}
                  />
                  {errors.nombre && <p className="text-red-500 text-[10px]">{errors.nombre}</p>}
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-gray-700 block">Teléfono *</label>
                  <input
                    type="tel"
                    value={clientData.telefono}
                    onChange={(e) => setClientData({ ...clientData, telefono: e.target.value })}
                    className={`w-full border rounded-xl px-3.5 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C3F32] ${
                      errors.telefono ? 'border-red-400 bg-red-50/50' : 'border-gray-200 bg-white'
                    }`}
                  />
                  {errors.telefono && <p className="text-red-500 text-[10px]">{errors.telefono}</p>}
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-700 block">
                  Correo Electrónico * (confirmación y comprobante)
                </label>
                <input
                  type="email"
                  value={clientData.correo}
                  onChange={(e) => setClientData({ ...clientData, correo: e.target.value })}
                  className={`w-full border rounded-xl px-3.5 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C3F32] ${
                    errors.correo ? 'border-red-400 bg-red-50/50' : 'border-gray-200 bg-white'
                  }`}
                />
                {errors.correo && <p className="text-red-500 text-[10px]">{errors.correo}</p>}
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-700 block">
                  Dirección Exacta de Entrega *
                </label>
                <textarea
                  rows={2}
                  placeholder="Provincia, cantón, señas exactas..."
                  value={clientData.direccion}
                  onChange={(e) => setClientData({ ...clientData, direccion: e.target.value })}
                  className={`w-full border rounded-xl px-3.5 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C3F32] ${
                    errors.direccion ? 'border-red-400 bg-red-50/50' : 'border-gray-200 bg-white'
                  }`}
                />
                {errors.direccion && <p className="text-red-500 text-[10px]">{errors.direccion}</p>}
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-700 block">
                  Notas para cocina o repartidor (opcional)
                </label>
                <input
                  type="text"
                  placeholder="Ej: Sin cebolla, portón negro, alergia a mariscos..."
                  value={notasCliente}
                  onChange={(e) => setNotasCliente(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C3F32]"
                />
              </div>
            </div>

            <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] border-t border-gray-100 bg-white flex gap-3 shrink-0">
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
                Continuar a Pago →
              </button>
            </div>
          </form>
        )}

        {/* PASO 3: SIMULACIÓN DE PAGO */}
        {step === 'payment' && (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4 text-xs">
              <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3.5 rounded-2xl space-y-1 text-[11px]">
                <div className="font-bold flex items-center gap-1.5">
                  <span>⚠️</span>
                  <span>Ambiente de Simulación Académica (Sin Cobro Real)</span>
                </div>
                <p>
                  Flujo de pago demostrativo conforme a seguridad informática. <strong>No se solicitan ni almacenan números reales de tarjetas ni CVV.</strong>
                </p>
              </div>

              {submitError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                  {submitError}
                </div>
              )}

              <div className="space-y-2">
                <label className="font-bold text-gray-800 text-xs block">
                  Seleccione un medio de pago:
                </label>

                <div className="space-y-2">
                  {[
                    { id: 'Tarjeta de crédito (simulación)', label: '💳 Tarjeta de Crédito (Simulada)' },
                    { id: 'Tarjeta de débito (simulación)', label: '💳 Tarjeta de Débito (Simulada)' },
                    { id: 'Transferencia bancaria / SINPE (simulación)', label: '📲 SINPE Móvil / Transferencia Bancaria' },
                    { id: 'Efectivo / Datáfono contra entrega (simulación)', label: '💵 Efectivo o Datáfono contra Entrega' },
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

              {paymentMethod.includes('Tarjeta') ? (
                <div className="bg-gradient-to-br from-stone-800 to-stone-900 text-white p-4 rounded-2xl shadow-md space-y-3 font-mono">
                  <div className="flex justify-between items-center text-[10px] text-stone-400">
                    <span>CASA TAMARINDO • TOKENIZADO</span>
                    <span>MODO SIMULACIÓN</span>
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
              ) : paymentMethod.includes('SINPE') ? (
                <div className="bg-stone-50 border border-black/[0.06] p-4 rounded-2xl space-y-1.5 text-[11px] text-gray-600">
                  <h4 className="font-bold text-gray-900">Instrucciones SINPE Móvil / Transferencia:</h4>
                  <p>Número SINPE Móvil: <strong>+506 8844-2211</strong> (Casa Tamarindo S.A.)</p>
                  <p>Cédula Jurídica: <strong>3-101-845920</strong> · IBAN simulado CR05015202001099988877</p>
                  <p>Detalle: <strong>Pedido en Línea - {clientData.nombre}</strong></p>
                </div>
              ) : (
                <div className="bg-stone-50 border border-black/[0.06] p-4 rounded-2xl space-y-1.5 text-[11px] text-gray-600">
                  <h4 className="font-bold text-gray-900">Pago Contra Entrega:</h4>
                  <p>El repartidor llevará datáfono inalámbrico (Visa/Mastercard/Apple Pay) o vuelto en colones/dólares al momento de entregar en {selectedZone.zona}.</p>
                </div>
              )}

              {/* Desglose financiero */}
              <div className="bg-stone-50 p-3.5 rounded-2xl border border-black/[0.04] space-y-1.5">
                <div className="flex justify-between text-gray-600 text-xs">
                  <span>Entrega ({selectedZone.zona}):</span>
                  <span className="font-semibold text-gray-900">{selectedZone.tiempo}</span>
                </div>
                <div className="flex justify-between text-gray-600 text-xs">
                  <span>Subtotal productos:</span>
                  <span className="font-mono">{formatPrice(displayAmount(subtotalCRC), currency)}</span>
                </div>
                <div className="flex justify-between text-gray-600 text-xs">
                  <span>Costo de envío logístico:</span>
                  <span className="font-mono text-[#1C3F32] font-semibold">
                    {shippingCRC === 0
                      ? freeShippingApplied
                        ? 'Gratis (Compra ≥ ₡25,000)'
                        : 'Gratis (Pick-up)'
                      : formatPrice(displayAmount(shippingCRC), currency)}
                  </span>
                </div>
                <div className="flex justify-between text-gray-900 font-bold text-xs pt-1.5 border-t border-gray-200">
                  <span>Monto Total a Confirmar (IVA inc.):</span>
                  <span className="text-[#1C3F32] font-mono text-sm">
                    {formatPrice(displayAmount(finalTotalCRC), currency)}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] border-t border-gray-100 bg-white flex gap-3 shrink-0">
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
                  <span>Procesando transacción...</span>
                ) : (
                  <span>Confirmar y Pagar Compra ✓</span>
                )}
              </button>
            </div>
          </div>
        )}

        {/* PASO 4: CONFIRMACIÓN */}
        {step === 'confirmation' && confirmedOrder && (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-5 text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-[#1C3F32] flex items-center justify-center text-3xl shadow-inner">
                ✓
              </div>

              <div>
                <h3 className="font-serif text-2xl font-bold text-gray-900">
                  {confirmedOrder.mensaje || '¡Compra Exitosa!'}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Comprobante enviado a <strong>{confirmedOrder.cliente.correo}</strong> · Ref: <span className="font-mono">{confirmedOrder.pago.referencia}</span>
                </p>
              </div>

              <div className="bg-stone-50 rounded-2xl border border-black/[0.06] p-4 text-left space-y-3 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                  <span className="text-[11px] text-gray-500 font-medium">Número de Pedido:</span>
                  <span className="font-mono font-bold text-[#1C3F32] text-sm bg-white px-2.5 py-0.5 rounded-lg border border-black/[0.06]">
                    {confirmedOrder.numeroPedido}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-gray-400 block">Modalidad Logística:</span>
                    <span className="font-semibold text-gray-800">{confirmedOrder.logistica?.zona}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Tiempo Estimado:</span>
                    <span className="font-semibold text-[#1C3F32]">{confirmedOrder.logistica?.tiempoEstimado}</span>
                  </div>
                </div>

                <div className="text-[11px]">
                  <span className="text-gray-400 block">Responsable de Entrega:</span>
                  <span className="font-semibold text-gray-800">{confirmedOrder.logistica?.responsable}</span>
                </div>

                <div className="text-[11px]">
                  <span className="text-gray-400 block">Dirección de entrega:</span>
                  <span className="font-semibold text-gray-800">{confirmedOrder.cliente.direccion}</span>
                </div>

                <div className="pt-2 border-t border-gray-200 space-y-1.5">
                  <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block">
                    Productos Comprados:
                  </span>
                  {confirmedOrder.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-gray-700">
                      <span>{it.quantity}× {it.name}</span>
                      <span className="font-mono font-semibold">
                        {formatPrice(displayAmount(it.priceCRC * it.quantity), currency)}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between text-gray-600 pt-1">
                    <span>Envío logístico:</span>
                    <span className="font-mono">
                      {confirmedOrder.logistica?.costoEnvioCRC === 0
                        ? 'Gratis'
                        : formatPrice(displayAmount(confirmedOrder.logistica?.costoEnvioCRC || 0), currency)}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-200 flex justify-between items-center font-bold text-sm text-gray-900">
                  <span>Total Pagado:</span>
                  <span className="text-[#1C3F32] font-mono text-base">
                    {formatPrice(displayAmount(confirmedOrder.totalCRC), currency)}
                  </span>
                </div>

                <div className="text-[10px] text-gray-500 pt-1">
                  Pago: <strong>{confirmedOrder.pago.metodo}</strong> ({confirmedOrder.pago.estado})
                </div>
              </div>
            </div>

            <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] border-t border-gray-100 bg-white flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const code = confirmedOrder.numeroPedido;
                  handleClose();
                  setIsTrackingOpen(true, code);
                }}
                className="flex-1 bg-amber-500 hover:bg-amber-600 text-white py-3 rounded-xl font-semibold text-xs shadow-sm transition-all"
              >
                📦 Rastrear mi Pedido
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-3 rounded-xl font-semibold text-xs transition-colors"
              >
                🖨️ Imprimir
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="w-full sm:w-auto flex-1 bg-[#1C3F32] hover:bg-[#142e25] text-white py-3 rounded-xl font-semibold text-xs shadow-md transition-all"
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
