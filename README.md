# Tienda Electrónica Casa Tamarindo (BIS29)

Proyecto Final — **Electiva II: TIC – Comercio y Negocios Digitales (BIS29)**  
Universidad Latina de Costa Rica  
**Integrantes:** Esteban Pastrana Carmona y José Pablo Sequeira González

## Arquitectura
- **Front-End:** React 19 + TypeScript + Tailwind CSS + Vite 8 (`/` Store-Front y `/admin` Back-Office)
- **Back-End:** Node.js 24 LTS + Express 5.3 REST API (`server/index.js`)
- **Base de Datos:** SQLite nativo (`node:sqlite`, 6 tablas relacionales en `server/database/tienda.db`)

## Despliegue en Render
- **Runtime:** Node (`24.13.0`)
- **Build Command:** `npm install --include=dev && npm run build`
- **Start Command:** `npm start`
- **Variable de entorno:** `NODE_VERSION=24.13.0`

*(El repositorio incluye `render.yaml` para despliegue automático).*

## Credenciales de Demostración
- **Cliente Store-Front:** `esteban.pastrana@ulatina.net` / `demo1234`
- **Administrador (`/admin`):** `admin@casatamarindo.cr` / `admin123`
