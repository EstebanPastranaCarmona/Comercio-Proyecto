# Casa Tamarindo - Tienda Virtual de Comercio Electrónico
**Universidad Latina de Costa Rica • Práctica de Laboratorio (Tema 6)**

Plataforma de comercio electrónico para restaurante con pedidos en línea, desarrollada con **React 19**, **Tailwind CSS**, servidor backend en **Node.js / Express** y motor de base de datos relacional en **SQLite**.

---

## 🚀 Inicio Rápido en 2 Pasos

### 1. Instalar dependencias y compilar
```bash
npm install
npm run build
```

### 2. Iniciar el servidor unificado (Frontend + Backend + SQLite)
```bash
npm start
```
Abre en tu navegador: **`http://localhost:3001`**

> 💡 **Nota sobre SQLite:** La base de datos relacional se crea e inicializa de forma automática en `server/database/tienda.db` a partir del script SQL oficial `server/database/schema.sql` con los 5 productos y categorías de prueba al arrancar el servidor por primera vez.

---

## 📁 Estructura del Proyecto

* **`server/`**
  * `database/schema.sql`: Script DDL oficial con las 5 tablas exigidas (`Clientes`, `Productos`, `Pedidos`, `DetallePedido`, `Pagos`) e inserciones de prueba.
  * `database/db.js`: Conexión nativa a SQLite.
  * `database/tienda.db`: Archivo físico de la base de datos relacional.
  * `index.js`: API REST en Express, autenticación de clientes y servicio del frontend estático.
* **`src/`**
  * `components/auth/ClientAuthModal.tsx`: Registro y login de clientes para compras en línea.
  * `components/menu/CartDrawer.tsx`: Carrito interactivo con flujo de checkout: verificación de cliente registrado, simulación de pago multimétodo y confirmación con número de pedido ficticio.
  * `components/admin/OrdersTable.tsx`: Panel administrativo de gestión de pedidos en tiempo real con SQLite.
  * `components/menu/FeaturedDishes.tsx`: Sección de platillos destacados de la casa.
  * `components/menu/ContactSection.tsx`: Información de contacto, ubicación en Costa Rica y horarios.
  * `components/menu/SecurityPolicyModal.tsx`: Visualización de políticas de privacidad, Ley 8968 y condiciones comerciales (Ley 7472).
  * `components/layout/TopHeader.tsx` y `Footer.tsx`: Encabezado con menú de navegación y pie de página con sellos de seguridad.
* **`docs/`**
  * `INFORME_PRACTICA_COMERCIO_ELECTRONICO.md`: Informe académico completo con todas las actividades resueltas (Partes I a VII), diagramas de flujo y diagramas entidad-relación (DER).

---

## 🛠️ Tecnologías Utilizadas
* **Frontend:** React 19, TypeScript, Tailwind CSS, TanStack Query, Zustand.
* **Backend:** Node.js, Express 5, CORS.
* **Base de Datos:** SQLite (`node:sqlite`), SQL ANSI Estándar.
