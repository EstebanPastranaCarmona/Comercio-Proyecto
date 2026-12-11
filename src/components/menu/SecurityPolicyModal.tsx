import React from 'react';

interface SecurityPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SecurityPolicyModal: React.FC<SecurityPolicyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl max-h-[88vh] overflow-hidden shadow-2xl flex flex-col border border-black/10">
        {/* Header */}
        <div className="p-5 pb-3 border-b border-gray-100 flex items-center justify-between bg-stone-50">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#1C3F32]">
              Marco Legal CR, Seguridad y Alcance del Proyecto
            </span>
            <h3 className="font-serif text-xl font-bold text-gray-900">
              Seguridad, Privacidad y Legislación Digital
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-200/70 hover:bg-gray-300 flex items-center justify-center text-gray-600 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Contenido con scroll */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs text-gray-600 leading-relaxed">
          <section className="space-y-1.5">
            <h4 className="font-bold text-gray-900 text-sm flex items-center gap-2">
              <span>🔒</span> Protección de Datos Personales (Ley N.º 8968 - PRODHAB)
            </h4>
            <p>
              Conforme a la <strong>Ley de Protección de la Persona frente al Tratamiento de sus Datos Personales (N.º 8968)</strong>, en <strong>Casa Tamarindo</strong> aplicamos autodeterminación informativa y consentimiento informado. Las contraseñas de clientes se protegen mediante hash criptográfico con sal aleatoria (<code>scrypt</code>) y los datos de contacto se utilizan exclusivamente para gestionar pedidos, logística y soporte postventa.
            </p>
          </section>

          <section className="space-y-1.5">
            <h4 className="font-bold text-gray-900 text-sm flex items-center gap-2">
              <span>⚖️</span> Defensa del Consumidor y Comprobantes (Leyes N.º 7472 y N.º 8454)
            </h4>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Ley N.º 7472 (Promoción de la Competencia y Defensa Efectiva del Consumidor):</strong> Precios transparentes en Colones (₡) y Dólares ($) con IVA (13%) incluido, desglose previo de envío logístico y política clara de reclamos/garantía.</li>
              <li><strong>Ley N.º 8454 (Certificados, Firmas Digitales y Documentos Electrónicos):</strong> Validez jurídica del consentimiento electrónico al confirmar la orden y generación de número de comprobante único (<code>CT-000XX</code>).</li>
              <li><strong>Normativa Tributaria (Ministerio de Hacienda):</strong> Preparado para emitir Factura Electrónica v4.3 mediante integración API en fase productiva.</li>
            </ul>
          </section>

          <section className="space-y-1.5">
            <h4 className="font-bold text-gray-900 text-sm flex items-center gap-2">
              <span>🛡️</span> Controles Técnicos de Seguridad Implementados
            </h4>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Consultas SQL Parametrizadas:</strong> Todas las operaciones en SQLite utilizan sentencias preparadas (<code>db.prepare</code>) mitigando inyección SQL.</li>
              <li><strong>Sanitización y Cabeceras HTTP:</strong> Filtrado de etiquetas peligrosas y cabeceras <code>X-Content-Type-Options: nosniff</code> y <code>X-Frame-Options: DENY</code>.</li>
              <li><strong>Cero almacenamiento de datos PCI sensibles:</strong> Se bloquea el ingreso de tarjetas reales de 13-19 dígitos y nunca se almacena PAN ni CVV.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h4 className="font-bold text-gray-900 text-sm flex items-center gap-2">
              <span>📋</span> Transparencia de Alcance (Requisito Técnico 6)
            </h4>
            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="min-w-full text-left text-[11px]">
                <thead className="bg-stone-50 text-gray-500 uppercase">
                  <tr>
                    <th className="px-3 py-2">Estado</th>
                    <th className="px-3 py-2">Módulos y Funcionalidades</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr>
                    <td className="px-3 py-2 font-bold text-emerald-700">Implementado (Real)</td>
                    <td className="px-3 py-2">Catálogo bimoneda, búsqueda, control de inventario en SQLite, autenticación con hash <code>scrypt</code>, carrito, checkout transaccional ACID, zonas y tarifas logísticas, seguimiento de pedidos, tickets postventa y panel Back-Office <code>/admin</code> completo.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-bold text-amber-700">Simulado (Académico)</td>
                    <td className="px-3 py-2">Pasarela de pagos (Tarjeta Crédito/Débito, SINPE Móvil y Contra Entrega) con token/referencia ficticia <code>AUTH-CT-XXXXXX</code> sin conexión bancaria real.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-bold text-blue-700">Propuesta Futura</td>
                    <td className="px-3 py-2">Integración con procesador Tilopay/BAC Credomatic, Facturación Electrónica Hacienda v4.3, rastreo GPS en mapa para repartidores y notificaciones push/WhatsApp API.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-50 border-t border-gray-100 flex justify-end">
          <button
            onClick={onClose}
            className="bg-[#1C3F32] hover:bg-[#142e25] text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition-colors"
          >
            Entendido y Aceptar
          </button>
        </div>
      </div>
    </div>
  );
};
