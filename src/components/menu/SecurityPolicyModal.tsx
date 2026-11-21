import React from 'react';

interface SecurityPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SecurityPolicyModal: React.FC<SecurityPolicyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-xl bg-white rounded-3xl max-h-[85vh] overflow-hidden shadow-2xl flex flex-col border border-black/10">
        {/* Header */}
        <div className="p-5 pb-3 border-b border-gray-100 flex items-center justify-between bg-stone-50">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#1C3F32]">
              Transparencia y Seguridad
            </span>
            <h3 className="font-serif text-xl font-bold text-gray-900">
              Seguridad, Privacidad y Términos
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
          {/* Protección de Datos */}
          <section className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-base">🔒</span>
              <h4 className="font-bold text-gray-900 text-sm">
                Protección de Datos Personales (Ley N.º 8968)
              </h4>
            </div>
            <p>
              En <strong>Casa Tamarindo</strong> protegemos los datos personales de nuestros clientes. Los datos solicitados durante la compra (nombre, teléfono, correo y dirección) son utilizados exclusivamente para la gestión, preparación y entrega de sus pedidos. No comercializamos, transferimos ni compartimos su información con terceros sin su consentimiento expreso.
            </p>
          </section>

          {/* Seguridad en Transacciones */}
          <section className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-base">💳</span>
              <h4 className="font-bold text-gray-900 text-sm">
                Seguridad y Pagos Simulados
              </h4>
            </div>
            <p>
              Esta plataforma opera bajo una <strong>simulación académica</strong> conforme a las pautas de comercio electrónico. Por estrictos motivos de seguridad informática, nuestro sistema <strong>nunca almacena números completos de tarjetas, códigos CVV ni contraseñas bancarias</strong>. Todas las comunicaciones viajan sobre canales cifrados HTTPS.
            </p>
          </section>

          {/* Defensa del Consumidor */}
          <section className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-base">⚖️</span>
              <h4 className="font-bold text-gray-900 text-sm">
                Transparencia de Precios y Condiciones (Ley N.º 7472)
              </h4>
            </div>
            <p>
              Todos los precios exhibidos en nuestro catálogo se detallan en Colones costarricenses (₡) y Dólares estadounidenses ($), con el impuesto al valor agregado (IVA) incluido. Las condiciones de entrega, tiempos de preparación y políticas de devolución o reclamos son informados de manera clara y previa a la confirmación de la compra.
            </p>
          </section>

          {/* Medidas Preventivas */}
          <section className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-base">🛡️</span>
              <h4 className="font-bold text-gray-900 text-sm">
                Medidas Contra Amenazas Digitales
              </h4>
            </div>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Protección contra Phishing:</strong> Asegúrese de navegar siempre en dominios autorizados y verificar el candado de seguridad SSL/TLS.</li>
              <li><strong>Validación estricta de formularios:</strong> Previene inyecciones maliciosas de código e inconsistencias de datos.</li>
              <li><strong>Control de acceso y privacidad por diseño:</strong> Solo el personal autorizado procesa los despachos del restaurante.</li>
            </ul>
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
