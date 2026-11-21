# UNIVERSIDAD LATINA DE COSTA RICA
## Práctica de Laboratorio - Tema 6: Comercio Electrónico
### Propuesta Práctica: Tienda Virtual de Alimentos y Bebidas "Casa Tamarindo"

---

**Curso:** Comercio Electrónico  
**Tema:** Tema 6: Comercio Electrónico  
**Valor total:** 100 puntos  
**Estudiante / Integrantes:** [Completar con los nombres del grupo]  
**Fecha:** Noviembre, 2026  

---

## ÍNDICE DE CONTENIDOS
1. [Parte I. Análisis del Modelo de Negocio](#parte-i-análisis-del-modelo-de-negocio-15-puntos)
2. [Parte II y III. Diseño de la Tienda Virtual y Proceso de Compra](#parte-ii-y-iii-diseño-de-la-tienda-virtual-y-proceso-de-compra)
3. [Parte III. Diagrama de Flujo del Proceso de Compra (Actividad 9)](#actividad-9-diagrama-de-flujo-del-proceso-de-compra)
4. [Parte IV. Diseño de la Base de Datos (15 puntos)](#parte-iv-diseño-de-la-base-de-datos-15-puntos)
5. [Parte V. Seguridad y Protección de Datos (10 puntos)](#parte-v-seguridad-y-protección-de-datos-10-puntos)
6. [Parte VI. Legislación y Derechos del Consumidor (10 puntos)](#parte-vi-legislación-y-derechos-del-consumidor-10-puntos)
7. [Parte VII. Guía de Presentación y Demostración](#parte-vii-guía-de-presentación-y-demostración)
8. [Instrucciones de Despliegue con SQLite](#instrucciones-de-despliegue-con-sqlite)

---

## PARTE I. Análisis del Modelo de Negocio (15 puntos)

### Actividad 1. Identificación del Negocio

* **Nombre comercial de la empresa:** Casa Tamarindo S.A.
* **Descripción del negocio:**  
  Casa Tamarindo es un restaurante y servicio de gastronomía fusión contemporánea costarricense ubicado en la costa del Pacífico (Playa Tamarindo, Guanacaste). Con el fin de expandir sus canales de venta más allá de los comensales presenciales, implementa una plataforma de comercio electrónico para pedidos en línea de platillos de alta cocina, entradas, bebidas artesanales y postres con entrega a domicilio (*delivery*) y recogida programada (*takeout*).
* **Productos o servicios que comercializará:**  
  * Entradas frías y calientes (Ceviche Mixto al Tamarindo, Patacones con Mechada y Guacamole artesanal).
  * Platos fuertes de autor (Ribeye Steak Angus, Salmón Glaseado al Maracuyá, Hamburguesa Tamarindo Prime, Risotto de Portobello).
  * Repostería y postres gourmet (Cheesecake de Frutos Rojos silvestres).
  * Coctelería y bebidas naturales artesanales (Limonada con Hierbabuena y Jengibre).
* **Público objetivo:**  
  Residentes locales, profesionales, turistas nacionales e internacionales con acceso a internet móvil o de escritorio, que valoran la comida de calidad y buscan la comodidad de solicitar alimentos desde sus hogares, oficinas u hoteles de la zona sin intermediarios de comisiones excesivas.
* **Necesidad que pretende resolver:**  
  La dificultad de acceder a alimentos preparados de alta calidad de forma ágil, segura y directa. Elimina tiempos de espera innecesarios en el local, ofrece transparencia total en los precios, descripción clara de ingredientes y alérgenos, y brinda un canal de compra digital directo y confiable.
* **Ventajas competitivas de la tienda virtual:**  
  1. *Transparencia bimonetaria:* Visualización dinámica e instantánea de precios en Colones (₡) y Dólares ($), adaptada al perfil del cliente nacional y extranjero.
  2. *Experiencia responsive sin fricción:* Diseño optimizado para teléfonos inteligentes que no requiere descargas pesadas de tiendas de aplicaciones.
  3. *Seguridad y privacidad por diseño:* Cero almacenamiento de credenciales bancarias o datos sensibles, con estricto apego a la normativa costarricense de protección de datos (Ley 8968).
  4. *Trazabilidad de la orden:* Generación automática de número de pedido ficticio con resumen descargable e imprimible y despacho directo a cocina.

---

### Actividad 2. Identificación de la Modalidad de Comercio Electrónico

* **Modalidad seleccionada:** **B2C (Business to Consumer - Negocio a Consumidor).**
* **Justificación técnica y comercial:**  
  El modelo de negocio de Casa Tamarindo corresponde a **B2C** debido a que la transacción comercial se establece directamente entre una persona jurídica proveedora de bienes comerciales (el restaurante) y el cliente o usuario final (el consumidor).  
  * El catálogo, los precios finales con impuestos incluidos y las promociones están dirigidos al consumo individual o familiar.
  * Los procesos de pago simulado, recolección de datos de entrega y el servicio posventa se enfocan en satisfacer la experiencia del cliente particular, diferenciándose de modelos B2B (donde las compras son al por mayor entre empresas con contratos marco) o C2C (donde particulares intercambian artículos entre sí).

---

## PARTE II y III. Diseño de la Tienda Virtual y Proceso de Compra

La solución web ha sido desarrollada con tecnologías modernas de renderizado web (**React, TypeScript, Tailwind CSS**) respaldadas por un motor de persistencia relacional con **SQLite**.

### Componentes Implementados en la Interfaz:
1. **Página Principal (Actividad 3):**
   * Encabezado con logotipo corporativo, nombre de marca, selector bimoneda (₡ CRC / $ USD), contador de carrito reactivo y menú de navegación.
   * Hero banner inmersivo con lema institucional y botón directo al menú.
   * Sección de **Platillos Destacados** con las mejores recomendaciones del Chef.
   * Catálogo interactivo segmentado por categorías (Entradas, Platos Fuertes, Postres, Bebidas) con vista de cuadrícula y lista.
   * Módulo de información de contacto (ubicación geográfica en Costa Rica, horarios de operación, teléfonos y correos).
   * **Pie de página (Footer)** con enlaces legales, términos comerciales y sellos de seguridad.
2. **Catálogo de Productos (Actividad 4):**
   * Catálogo con 8 productos de alta definición con imagen, nombre, descripción sensorial, precio y categoría.
3. **Carrito de Compras Reactivo (Actividad 5):**
   * Añadir productos, aumentar/disminuir cantidades con un clic, eliminar artículos y recálculo automático instantáneo de subtotales y totales.
4. **Diseño Adaptable (Actividad 6):**
   * Adaptabilidad garantizada mediante Media Queries y Tailwind CSS para teléfonos móviles, tablets y computadoras de escritorio.
5. **Formulario de Registro del Cliente y Control de Acceso (Actividad 7):**
   * Requisito obligatorio: **solo los clientes registrados pueden realizar pedidos en línea**.
   * Modal interactivo de Registro / Login en la barra de navegación y en el carrito.
   * Validación en tiempo real de campos obligatorios: Nombre completo, Teléfono, Dirección de entrega, Contraseña segura y formato de Correo electrónico (expresión regular).
   * Persistencia en la tabla `Clientes` de SQLite con actualización automática de datos de despacho.
6. **Simulación de Pago y Confirmación (Actividad 8):**
   * Métodos seleccionables: Tarjeta de crédito (simulada), Tarjeta de débito (simulada) y Transferencia bancaria / SINPE Móvil (simulada).
   * Generación de comprobante final con número ficticio (`CT-0000X`), resumen de platillos, datos del cliente y monto total.

---

## Actividad 9. Diagrama de Flujo del Proceso de Compra

Representación de las 8 etapas obligatorias del proceso de compra electrónica en Casa Tamarindo:

```mermaid
flowchart TD
    A([1. Acceso a la Tienda Virtual]) --> B[Exploración de la Página Principal y Destacados]
    B --> C[2. Selección del Producto en Catálogo]
    C --> D[Consulta de detalles, alérgenos y precios]
    D --> E[3. Carrito de Compras]
    E --> F{¿Modifica cantidades o elimina items?}
    F -- Sí --> E
    F -- No --> G[4. Registro de Información del Cliente]
    G --> H[Validación de nombre, email, teléfono y dirección]
    H --> I{¿Cliente registrado?}
    I -- No --> G
    I -- Sí --> J[5. Procesamiento del Pago Simulado]
    J --> K[Selección de método: Crédito / Débito / SINPE]
    K --> L[6. Confirmación del Pedido]
    L --> M[Generación de número ficticio CT-XXXXX y resumen]
    M --> N[7. Preparación y Entrega a Domicilio]
    N --> O[Despacho de cocina y ruta de repartidor]
    O --> P([8. Servicio Posventa y Atención al Cliente])
```

---

## PARTE IV. Diseño de la Base de Datos (15 puntos)

La base de datos fue modelada bajo el paradigma relacional e implementada físicamente en **SQLite** (archivo `server/database/tienda.db`), con integridad referencial activa (`PRAGMA foreign_keys = ON;`).

### 1. Diagrama Entidad-Relación (DER)

```mermaid
erDiagram
    CLIENTES ||--o{ PEDIDOS : "realiza (1:N)"
    PEDIDOS ||--|{ DETALLE_PEDIDO : "contiene (1:N)"
    PRODUCTOS ||--o{ DETALLE_PEDIDO : "incluido_en (1:N)"
    PEDIDOS ||--|| PAGOS : "genera (1:1)"

    CLIENTES {
        INTEGER id_cliente PK "Clave Primaria Autoincremental"
        TEXT nombre "Nombre completo del cliente"
        TEXT correo "Correo electrónico validado (Único)"
        TEXT telefono "Teléfono de contacto"
        TEXT direccion "Dirección física de entrega"
        TEXT password "Contraseña del cliente"
    }

    PRODUCTOS {
        INTEGER id_producto PK "Clave Primaria Autoincremental"
        TEXT nombre "Nombre comercial del platillo"
        TEXT descripcion "Ingredientes y notas del chef"
        REAL precio "Precio en Colones costarricenses"
        TEXT categoria "Entradas, Fuertes, Postres, Bebidas"
        INTEGER existencia "Stock de porciones disponibles"
        TEXT imagen "URL de fotografía del platillo"
    }

    PEDIDOS {
        INTEGER id_pedido PK "Clave Primaria Autoincremental"
        INTEGER id_cliente FK "Referencia a Clientes(id_cliente)"
        DATETIME fecha "Fecha y hora del pedido"
        REAL total "Monto total facturado"
        TEXT estado "confirmado, en_preparacion, entregado"
    }

    DETALLE_PEDIDO {
        INTEGER id_detalle PK "Clave Primaria Autoincremental"
        INTEGER id_pedido FK "Referencia a Pedidos(id_pedido)"
        INTEGER id_producto FK "Referencia a Productos(id_producto)"
        INTEGER cantidad "Porciones solicitadas"
        REAL precio_unitario "Precio histórico al momento de compra"
    }

    PAGOS {
        INTEGER id_pago PK "Clave Primaria Autoincremental"
        INTEGER id_pedido FK "Referencia a Pedidos(id_pedido)"
        TEXT metodo_pago "Tarjeta Crédito/Débito/SINPE"
        REAL monto "Monto procesado"
        TEXT estado_pago "aprobado, pendiente"
    }
```

### 2. Identificación de Claves y Relaciones

| Tabla | Clave Primaria (PK) | Claves Foráneas (FK) | Relación / Cardinalidad |
| :--- | :--- | :--- | :--- |
| **Clientes** | `id_cliente` | Ninguna | 1:N con `Pedidos` |
| **Productos** | `id_producto` | Ninguna | 1:N con `DetallePedido` |
| **Pedidos** | `id_pedido` | `id_cliente` $\rightarrow$ `Clientes(id_cliente)` | N:1 con `Clientes`, 1:N con `DetallePedido`, 1:1 con `Pagos` |
| **DetallePedido** | `id_detalle` | `id_pedido` $\rightarrow$ `Pedidos(id_pedido)`<br>`id_producto` $\rightarrow$ `Productos(id_producto)` | N:1 con `Pedidos`, N:1 con `Productos` |
| **Pagos** | `id_pago` | `id_pedido` $\rightarrow$ `Pedidos(id_pedido)` | N:1 (o 1:1) con `Pedidos` |

### 3. Script SQL de Creación y Carga Inicial
El script oficial se encuentra en `server/database/schema.sql`. Cumple con las restricciones de seguridad: **no almacena números completos de tarjetas, códigos de seguridad (CVV) ni credenciales bancarias**.

---

## PARTE V. Seguridad y Protección de Datos (10 puntos)

### Actividad 11. Análisis de Seguridad

A continuación se analizan 5 riesgos críticos que pueden afectar a una tienda virtual, detallando su naturaleza, impacto y prevención:

| Amenaza | Descripción | Consecuencia para el Negocio | Medida Preventiva |
| :--- | :--- | :--- | :--- |
| **1. Phishing** | Suplantación fraudulenta del sitio web o correos del restaurante para engañar a los comensales y robarles sus credenciales o datos de pago. | Pérdida de confianza de los clientes, daño reputacional severo y posibles sanciones legales. | Implementación de certificados SSL con validación de dominio (HTTPS), configuración de registros SPF/DKIM/DMARC en el correo corporativo y educación visible a los usuarios sobre los canales oficiales. |
| **2. Malware** | Código malicioso inyectado en el servidor web o en scripts de terceros para alterar el funcionamiento del sitio o recolectar datos de forma oculta. | Modificación de precios, redireccionamiento de pagos a cuentas no autorizadas o caída del servicio. | Actualización periódica de dependencias (`npm audit`), uso de Content Security Policy (CSP), firewalls de aplicaciones web (WAF) y alojamiento en servidores endurecidos con mínimos privilegios. |
| **3. Ransomware** | Infección por software malicioso que cifra la base de datos y los archivos del servidor comercial, exigiendo un rescate monetario para descifrarlos. | Parálisis operativa total del restaurante, imposibilidad de despachar pedidos y pérdida de datos históricos de ventas y clientes. | Copias de seguridad automáticas e inmutables (backups fuera de línea o en la nube), aislamiento de redes y estricto control de acceso SSH con autenticación multifactor (MFA). |
| **4. Suplantación de Identidad (Spoofing / Account Takeover)** | Un atacante se hace pasar por un cliente legítimo o por un administrador del restaurante para alterar pedidos o acceder a datos privados. | Envíos a direcciones fraudulentas, acceso indebido a información personal de comensales y perjuicio económico. | Autenticación robusta, tokens de sesión seguros con atributos `HttpOnly` y `SameSite`, y verificación de órdenes sospechosas vía WhatsApp o teléfono. |
| **5. Fraude con Tarjetas de Pago** | Uso de números de tarjetas robadas o fraudulentas para adquirir pedidos a domicilio. | Contracargos bancarios con penalización monetaria para el negocio y pérdida del inventario de platillos elaborados. | No almacenar datos financieros directamente (tokenización bancaria), validación de códigos de seguridad en pasarelas certificadas PCI-DSS y verificación de dirección de entrega. |

---

### Actividad 12. Protección de la Información

1. **Protección de Datos Personales:**  
   Los datos de los comensales se recolectan bajo el principio de finalidad: únicamente se solicitan los datos indispensables para la entrega del pedido. No se ceden a terceros y se mantienen protegidos en la base de datos relacional.
2. **Uso de Conexiones HTTPS:**  
   Todo el tráfico entre el navegador del cliente y el servidor viaja cifrado mediante protocolos TLS/SSL modernos, evitando interceptaciones en redes Wi-Fi públicas (*Man-in-the-Middle*).
3. **Control de Acceso:**  
   Segmentación de privilegios: los clientes únicamente tienen acceso a endpoints públicos de consulta y creación de pedidos. Las consultas administrativas y la comanda de cocina exigen credenciales autorizadas.
4. **Validación de Formularios:**  
   Validación dual (en el frontend con JavaScript y en el backend en Node/Express). Se limpian las entradas para neutralizar inyecciones de código (SQL Injection o Cross-Site Scripting - XSS).
5. **Política de Privacidad y Condiciones Comerciales:**  
   Visibles en el sitio mediante un modal interactivo accesible desde la navegación y el pie de página, garantizando el consentimiento informado del usuario antes de la compra.
6. **Diferencia entre Seguridad Informática y Privacidad Digital:**  
   * **Seguridad Informática:** Es el conjunto de medidas técnicas, protocolos y herramientas (cifrado, firewalls, contraseñas, parches) diseñadas para proteger la confidencialidad, integridad y disponibilidad de los sistemas y los datos frente a ataques o accesos no autorizados.
   * **Privacidad Digital:** Es el derecho humano y legal que tiene el usuario a decidir qué información personal comparte, cómo se utiliza, quién tiene acceso a ella y durante cuánto tiempo se conserva.  
   * *En síntesis:* La seguridad informática es el **medio técnico** para garantizar que la privacidad digital (el **derecho del usuario**) sea respetada.

---

## PARTE VI. Legislación y Derechos del Consumidor (10 puntos)

### Actividad 13. Análisis Legal y Normativo

#### 1. Marco Jurídico de Costa Rica
* **Ley N.º 7472 (Promoción de la Competencia y Defensa Efectiva del Consumidor):**  
  Exige que el comercio informe con total claridad y de previo al pago el precio final (con impuestos incluidos), las características del producto, las condiciones de envío, los tiempos de entrega y los mecanismos de reclamo o garantía.
* **Ley N.º 8968 (Protección de la Persona frente al Tratamiento de sus Datos Personales):**  
  Regula la recolección, almacenamiento y uso de datos personales. Garantiza los derechos ARCO (Acceso, Rectificación, Cancelación y Oposición) y prohíbe el uso de la información para fines distintos a los consentidos.
* **Ley N.º 8454 (Certificados, Firmas Digitales y Documentos Electrónicos):**  
  Otorga validez jurídica y probatoria a las transacciones electrónicas, contratos digitales y comprobantes generados por sistemas informáticos.
* **Ley N.º 10946 (Gobernanza de los Servicios Digitales y el Comercio Electrónico):**  
  Moderniza los estándares de transparencia, ciberseguridad y resolución de disputas en plataformas de intermediación y comercio digital en el país.

#### 2. Marco Normativo de Estados Unidos
* **E-SIGN Act (Electronic Signatures in Global and National Commerce Act):**  
  Garantiza la equivalencia legal de firmas y contratos electrónicos frente a documentos en papel.
* **COPPA (Children's Online Privacy Protection Act):**  
  Protege la privacidad de menores de 13 años, prohibiendo la recolección de sus datos sin consentimiento paterno explícito.
* **CAN-SPAM Act:**  
  Regula el envío de correos electrónicos comerciales, exigiendo opciones claras de desuscripción y prohibiendo encabezados engañosos.
* **CCPA (California Consumer Privacy Act):**  
  Otorga a los consumidores el derecho a conocer qué datos se recopilan sobre ellos, solicitar su eliminación y prohibir su venta.

#### 3. Marco Normativo de la Unión Europea
* **RGPD / GDPR (Reglamento General de Protección de Datos):**  
  El estándar global más riguroso en privacidad digital. Exige consentimiento explícito, privacidad por diseño y por defecto, y penaliza con multas severas el uso no autorizado de datos.
* **Directiva 2011/83/UE sobre los Derechos de los Consumidores:**  
  Otorga derechos claros de desistimiento (retracto de 14 días), información precontractual obligatoria y prohibición de cargos ocultos.
* **Digital Services Act (DSA):**  
  Regula la responsabilidad de intermediarios digitales, combate contenidos ilícitos y exige transparencia en algoritmos y publicidad dirigida.

---

### Respuestas a las Preguntas de Reflexión

1. **¿Por qué una tienda virtual debe informar claramente sus precios y condiciones?**  
   Porque la asimetría de información en compras virtuales vulnera al consumidor. Mostrar el desglose de precios (con IVA, tarifas de envío y costos adicionales) antes de la compra previene fraudes, cargos sorpresa y disputas comerciales, cumpliendo con la Ley N.º 7472 y fomentando la confianza en el ecosistema digital.
2. **¿Qué responsabilidad tiene una empresa sobre los datos personales de sus clientes?**  
   Tiene la condición jurídica de "Responsable del Tratamiento". Esto implica el deber ético y legal de custodiar los datos con medidas de seguridad adecuadas, utilizarlos únicamente para el propósito autorizado, impedir accesos indebidos y borrarlos cuando cese la relación comercial o el cliente lo solicite.
3. **¿Por qué es importante contar con políticas de privacidad y devoluciones?**  
   Porque constituyen las reglas del juego entre comercio y usuario. La política de privacidad formaliza el compromiso de custodia de la información, mientras que la política de devoluciones brinda certidumbre jurídica al comprador en caso de que un platillo no llegue en condiciones óptimas o exista un error en el pedido.
4. **¿Qué diferencias generales existen entre los modelos regulatorios de Costa Rica, Estados Unidos y la Unión Europea?**  
   * **Unión Europea (UE):** Adopta un modelo preventivo, centralizado y de alta protección (*Omnibus* / RGPD), donde la privacidad es un derecho fundamental irrenunciable y la regulación se anticipa a los riesgos tecnológicos.
   * **Estados Unidos:** Sigue un modelo sectorial y reactivo orientado al mercado, con leyes federales específicas por industria (salud con HIPAA, finanzas con GLBA, menores con COPPA) y leyes estatales avanzadas como la CCPA de California.
   * **Costa Rica:** Presenta un modelo intermedio con fuerte inspiración europea en protección de datos (Ley 8968 administrada por la PRODHAB) combinado con leyes de defensa del consumidor basadas en la transparencia de precios y la validez plena de documentos electrónicos (Leyes 7472 y 8454).

---

## PARTE VII. Guía de Presentación y Demostración

Para la exposición grupal (10 puntos de la rúbrica), se sugiere dividir la intervención entre los integrantes de la siguiente manera:

* **Integrante 1 - Modelo de Negocio y Marco Legal:**  
  Presentación de Casa Tamarindo, público meta, modelo B2C y cumplimiento con las Leyes 7472 y 8968.
* **Integrante 2 - Interfaz de la Tienda Virtual y Catálogo:**  
  Demostración en vivo de la página de inicio, diseño responsive (móvil y desktop), cambio de moneda ₡/$ y sección de destacados.
* **Integrante 3 - Proceso de Compra y Simulación de Pago:**  
  Adición de platillos al carrito, validación en tiempo real del formulario del cliente, simulación de pago multimétodo y generación del comprobante con número ficticio.
* **Integrante 4 - Base de Datos SQLite y Seguridad:**  
  Explicación del diagrama DER (5 tablas), ejecución de sentencias en SQLite y análisis de los 5 riesgos de seguridad informática.

---

## Instrucciones de Despliegue con SQLite

### Requisitos previos:
* Node.js v20 o superior instalado.

### Pasos para ejecución local inmediata:
1. Clonar o abrir la carpeta del proyecto en la terminal.
2. Instalar dependencias (si es primera vez):
   ```bash
   npm install
   ```
3. Compilar el frontend estático:
   ```bash
   npm run build
   ```
4. Iniciar el servidor unificado (Express + SQLite):
   ```bash
   npm start
   ```
5. Abrir el navegador web en:  
   **`http://localhost:3001`**

La base de datos SQLite se creará e inicializará automáticamente en `server/database/tienda.db` con los datos de prueba al primer arranque.
