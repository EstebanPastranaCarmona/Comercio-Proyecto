import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { db, hashPassword, verifyPassword } from './database/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const EXCHANGE_RATE = 515;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Cabeceras HTTP de Seguridad (Mitigación XSS, Clickjacking, MIME sniffing)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Utilidad de sanitización de entradas de texto
function sanitizeText(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/[<>]/g, '')
    .trim();
}

// Utilidad para detectar posibles números reales de tarjeta (13-19 dígitos seguidos)
function containsRealCardPattern(text) {
  if (typeof text !== 'string') return false;
  const cleaned = text.replace(/[\s-]/g, '');
  return /(?<!\d)\d{13,19}(?!\d)/.test(cleaned);
}

// Mapeo de reglas logísticas de entrega
const LOGISTIC_ZONES = {
  'Delivery - Zona 1 (Tamarindo Centro)': {
    zona: 'Playa Tamarindo Centro',
    costo: 1000,
    tiempo: '25 - 35 min',
    responsable: 'Flota Motorizada Casa Tamarindo',
  },
  'Delivery - Zona 2 (Langosta / Villarreal)': {
    zona: 'Playa Langosta y Villarreal',
    costo: 1500,
    tiempo: '35 - 45 min',
    responsable: 'Flota Motorizada Casa Tamarindo',
  },
  'Delivery - Zona 3 (Huacas / Conchal)': {
    zona: 'Huacas y Reserva Conchal',
    costo: 2200,
    tiempo: '45 - 55 min',
    responsable: 'Mensajería Aliada Express',
  },
  'Retiro en Restaurante (Pick-up)': {
    zona: 'Local Casa Tamarindo (200m Sur Rotonda)',
    costo: 0,
    tiempo: '15 - 20 min',
    responsable: 'Anfitrión en Barra Casa Tamarindo',
  },
};

function buildOrderPayload(p, items = []) {
  return {
    id: p.id_pedido,
    numeroPedido: `CT-${String(p.id_pedido).padStart(5, '0')}`,
    fecha: p.fecha,
    totalCRC: p.total,
    totalUSD: Number((p.total / EXCHANGE_RATE).toFixed(2)),
    estado: p.estado,
    logistica: {
      modalidad: p.modalidad_entrega || 'Delivery - Zona 1 (Tamarindo Centro)',
      zona: p.zona_cobertura || 'Playa Tamarindo Centro',
      costoEnvioCRC: Number(p.costo_envio ?? 0),
      tiempoEstimado: p.tiempo_estimado || '25 - 35 min',
      responsable: p.responsable_entrega || 'Flota Motorizada Casa Tamarindo',
      notasCliente: p.notas_cliente || '',
    },
    cliente: {
      id: p.id_cliente,
      nombre: p.cliente_nombre,
      correo: p.cliente_correo,
      telefono: p.cliente_telefono,
      direccion: p.cliente_direccion,
    },
    pago: {
      id: p.id_pago,
      metodo: p.metodo_pago || 'Simulado',
      estado: p.estado_pago || 'aprobado',
      referencia: p.referencia_simulada || `AUTH-CT-${String(p.id_pedido).padStart(6, '0')}`,
    },
    items: items.map((it) => ({
      id_detalle: it.id_detalle,
      id_producto: it.id_producto,
      name: it.producto_nombre,
      quantity: it.cantidad,
      priceCRC: it.precio_unitario,
    })),
  };
}

// ----------------------------------------------------
// API REST: AUTENTICACIÓN Y REGISTRO DE CLIENTES
// ----------------------------------------------------
app.post('/api/auth/cliente/registro', (req, res) => {
  try {
    const nombre = sanitizeText(req.body.nombre);
    const correo = sanitizeText(req.body.correo).toLowerCase();
    const telefono = sanitizeText(req.body.telefono);
    const direccion = sanitizeText(req.body.direccion);
    const password = String(req.body.password || '');

    if (!nombre || !correo || !telefono || !direccion || !password) {
      return res.status(400).json({
        success: false,
        error: 'Todos los campos son obligatorios (nombre, correo, teléfono, dirección y contraseña).',
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(correo)) {
      return res.status(400).json({
        success: false,
        error: 'El formato del correo electrónico no es válido.',
      });
    }

    if (password.length < 4) {
      return res.status(400).json({
        success: false,
        error: 'La contraseña debe tener al menos 4 caracteres.',
      });
    }

    const existente = db.prepare('SELECT id_cliente FROM Clientes WHERE correo = ?').get(correo);
    if (existente) {
      return res.status(400).json({
        success: false,
        error: 'Este correo electrónico ya se encuentra registrado. Inicia sesión con tus credenciales.',
      });
    }

    const passwordHash = hashPassword(password);
    const result = db.prepare(
      'INSERT INTO Clientes (nombre, correo, telefono, direccion, password) VALUES (?, ?, ?, ?, ?)'
    ).run(nombre, correo, telefono, direccion, passwordHash);

    const idCliente = Number(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      mensaje: '¡Registro exitoso! Bienvenido a Casa Tamarindo.',
      cliente: {
        id_cliente: idCliente,
        nombre,
        correo,
        telefono,
        direccion,
      },
    });
  } catch (error) {
    console.error('Error en registro de cliente:', error);
    res.status(500).json({ success: false, error: 'Error interno al registrar cliente: ' + error.message });
  }
});

app.post('/api/auth/cliente/login', (req, res) => {
  try {
    const correo = sanitizeText(req.body.correo).toLowerCase();
    const password = String(req.body.password || '');

    if (!correo || !password) {
      return res.status(400).json({
        success: false,
        error: 'Correo electrónico y contraseña son requeridos.',
      });
    }

    const cliente = db.prepare('SELECT * FROM Clientes WHERE correo = ?').get(correo);

    if (!cliente) {
      return res.status(404).json({
        success: false,
        error: 'No existe una cuenta registrada con este correo. Por favor regístrate.',
      });
    }

    if (!verifyPassword(password, cliente.password)) {
      return res.status(401).json({
        success: false,
        error: 'Contraseña incorrecta. Por favor verifícala.',
      });
    }

    // Migración transparente si estaba en texto plano
    if (!cliente.password.startsWith('scrypt$')) {
      db.prepare('UPDATE Clientes SET password = ? WHERE id_cliente = ?').run(
        hashPassword(password),
        cliente.id_cliente
      );
    }

    res.json({
      success: true,
      mensaje: `¡Bienvenido de nuevo, ${cliente.nombre}!`,
      cliente: {
        id_cliente: cliente.id_cliente,
        nombre: cliente.nombre,
        correo: cliente.correo,
        telefono: cliente.telefono,
        direccion: cliente.direccion,
      },
    });
  } catch (error) {
    console.error('Error en login de cliente:', error);
    res.status(500).json({ success: false, error: 'Error interno al iniciar sesión: ' + error.message });
  }
});

// ----------------------------------------------------
// API REST: PRODUCTOS E INVENTARIO (CRUD COMPLETO)
// ----------------------------------------------------
app.get('/api/productos', (req, res) => {
  try {
    const { categoria, busqueda, incluirAgotados } = req.query;
    let query = 'SELECT * FROM Productos WHERE 1=1';
    const params = [];

    if (incluirAgotados === 'false') {
      query += ' AND existencia > 0';
    }

    if (categoria && categoria !== 'todos' && categoria !== 'Todos') {
      query += ' AND categoria = ?';
      params.push(categoria);
    }

    if (busqueda && String(busqueda).trim() !== '') {
      query += ' AND (LOWER(nombre) LIKE ? OR LOWER(descripcion) LIKE ? OR LOWER(categoria) LIKE ?)';
      const term = `%${String(busqueda).trim().toLowerCase()}%`;
      params.push(term, term, term);
    }

    query += ' ORDER BY id_producto ASC';

    const productos = db.prepare(query).all(...params);

    res.json({
      success: true,
      data: productos.map((p) => ({
        id: p.id_producto,
        name: p.nombre,
        description: p.descripcion,
        priceCRC: p.precio,
        priceUSD: Number((p.precio / EXCHANGE_RATE).toFixed(2)),
        category: p.categoria,
        stock: p.existencia,
        isAvailable: p.existencia > 0,
        imageUrl: p.imagen,
      })),
    });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
});

app.post('/api/productos', (req, res) => {
  try {
    const nombre = sanitizeText(req.body.name || req.body.nombre);
    const descripcion = sanitizeText(req.body.description || req.body.descripcion || '');
    const precio = Number(req.body.priceCRC ?? req.body.precio);
    const categoria = sanitizeText(req.body.category || req.body.categoria || req.body.categoryId);
    const existencia = req.body.stock !== undefined ? Number(req.body.stock) : Number(req.body.existencia ?? 25);
    const imagen = String(req.body.imageUrl || req.body.imagen || '').trim();

    if (!nombre || !categoria || !Number.isFinite(precio) || precio <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Nombre, categoría y un precio mayor a cero son obligatorios.',
      });
    }

    const stockFinal = Number.isFinite(existencia) && existencia >= 0 ? Math.floor(existencia) : 0;

    const result = db.prepare(
      'INSERT INTO Productos (nombre, descripcion, precio, categoria, existencia, imagen) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(nombre, descripcion, precio, categoria, stockFinal, imagen);

    const created = db.prepare('SELECT * FROM Productos WHERE id_producto = ?').get(Number(result.lastInsertRowid));

    res.status(201).json({
      success: true,
      mensaje: 'Platillo creado en la base de datos SQLite.',
      data: {
        id: created.id_producto,
        name: created.nombre,
        description: created.descripcion,
        priceCRC: created.precio,
        priceUSD: Number((created.precio / EXCHANGE_RATE).toFixed(2)),
        category: created.categoria,
        stock: created.existencia,
        isAvailable: created.existencia > 0,
        imageUrl: created.imagen,
      },
    });
  } catch (error) {
    console.error('Error al crear producto:', error);
    res.status(500).json({ success: false, error: 'Error al crear platillo: ' + error.message });
  }
});

app.put('/api/productos/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM Productos WHERE id_producto = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Platillo no encontrado.' });
    }

    const nombre = sanitizeText(req.body.name || req.body.nombre || existing.nombre);
    const descripcion = sanitizeText(req.body.description ?? req.body.descripcion ?? existing.descripcion);
    const precio = req.body.priceCRC !== undefined ? Number(req.body.priceCRC) : Number(req.body.precio ?? existing.precio);
    const categoria = sanitizeText(req.body.category || req.body.categoria || req.body.categoryId || existing.categoria);
    const existencia = req.body.stock !== undefined
      ? Math.max(0, Math.floor(Number(req.body.stock)))
      : (req.body.isAvailable === false ? 0 : (req.body.isAvailable === true && existing.existencia === 0 ? 20 : existing.existencia));
    const imagen = req.body.imageUrl !== undefined ? String(req.body.imageUrl).trim() : existing.imagen;

    if (!nombre || !categoria || !Number.isFinite(precio) || precio <= 0) {
      return res.status(400).json({ success: false, error: 'Datos de producto inválidos.' });
    }

    db.prepare(
      'UPDATE Productos SET nombre = ?, descripcion = ?, precio = ?, categoria = ?, existencia = ?, imagen = ? WHERE id_producto = ?'
    ).run(nombre, descripcion, precio, categoria, existencia, imagen, id);

    const updated = db.prepare('SELECT * FROM Productos WHERE id_producto = ?').get(id);

    res.json({
      success: true,
      mensaje: 'Platillo actualizado correctamente.',
      data: {
        id: updated.id_producto,
        name: updated.nombre,
        description: updated.descripcion,
        priceCRC: updated.precio,
        priceUSD: Number((updated.precio / EXCHANGE_RATE).toFixed(2)),
        category: updated.categoria,
        stock: updated.existencia,
        isAvailable: updated.existencia > 0,
        imageUrl: updated.imagen,
      },
    });
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    res.status(500).json({ success: false, error: 'Error al actualizar platillo: ' + error.message });
  }
});

app.patch('/api/productos/:id/stock', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existencia = Math.max(0, Math.floor(Number(req.body.stock ?? req.body.existencia ?? 0)));
    const info = db.prepare('UPDATE Productos SET existencia = ? WHERE id_producto = ?').run(existencia, id);
    if (info.changes === 0) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado.' });
    }
    res.json({ success: true, stock: existencia, isAvailable: existencia > 0 });
  } catch (error) {
    console.error('Error al actualizar stock:', error);
    res.status(500).json({ success: false, error: 'Error al actualizar inventario.' });
  }
});

app.delete('/api/productos/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const refs = db.prepare('SELECT COUNT(*) AS cnt FROM DetallePedido WHERE id_producto = ?').get(id);

    if (refs && refs.cnt > 0) {
      db.prepare('UPDATE Productos SET existencia = 0 WHERE id_producto = ?').run(id);
      return res.json({
        success: true,
        archived: true,
        mensaje: 'El platillo tiene historial de ventas; se marcó con stock 0 (Agotado) para preservar integridad referencial.',
      });
    }

    const info = db.prepare('DELETE FROM Productos WHERE id_producto = ?').run(id);
    if (info.changes === 0) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado.' });
    }

    res.json({ success: true, archived: false, mensaje: 'Platillo eliminado permanentemente.' });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    res.status(500).json({ success: false, error: 'Error al eliminar producto: ' + error.message });
  }
});

// ----------------------------------------------------
// API REST: CATEGORÍAS
// ----------------------------------------------------
app.get('/api/categorias', (req, res) => {
  try {
    const rows = db.prepare('SELECT DISTINCT categoria FROM Productos ORDER BY categoria ASC').all();
    res.json({ success: true, data: rows.map((r) => r.categoria) });
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
});

// ----------------------------------------------------
// API REST: PEDIDOS, LOGÍSTICA Y SEGUIMIENTO
// ----------------------------------------------------
const BASE_ORDER_SELECT = `
  SELECT 
    p.id_pedido,
    p.id_cliente,
    p.fecha,
    p.total,
    p.estado,
    p.modalidad_entrega,
    p.zona_cobertura,
    p.costo_envio,
    p.tiempo_estimado,
    p.responsable_entrega,
    p.notas_cliente,
    c.nombre AS cliente_nombre,
    c.correo AS cliente_correo,
    c.telefono AS cliente_telefono,
    c.direccion AS cliente_direccion,
    pg.id_pago,
    pg.metodo_pago,
    pg.estado_pago,
    pg.referencia_simulada
  FROM Pedidos p
  JOIN Clientes c ON p.id_cliente = c.id_cliente
  LEFT JOIN Pagos pg ON p.id_pedido = pg.id_pedido
`;

const GET_ITEMS_STMT = `
  SELECT 
    dp.id_detalle,
    dp.id_producto,
    dp.cantidad,
    dp.precio_unitario,
    pr.nombre AS producto_nombre
  FROM DetallePedido dp
  JOIN Productos pr ON dp.id_producto = pr.id_producto
  WHERE dp.id_pedido = ?
`;

app.get('/api/pedidos', (req, res) => {
  try {
    const pedidos = db.prepare(`${BASE_ORDER_SELECT} ORDER BY p.id_pedido DESC`).all();
    const getItemsStmt = db.prepare(GET_ITEMS_STMT);

    const result = pedidos.map((p) => {
      const items = getItemsStmt.all(p.id_pedido);
      return buildOrderPayload(p, items);
    });

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error al obtener lista de pedidos:', error);
    res.status(500).json({ success: false, error: 'Error interno del servidor: ' + error.message });
  }
});

app.get('/api/pedidos/seguimiento/:codigo', (req, res) => {
  try {
    const raw = sanitizeText(req.params.codigo).toUpperCase();
    const numericId = Number(raw.replace(/^CT-0*/, ''));

    if (!Number.isInteger(numericId) || numericId <= 0) {
      return res.status(400).json({ success: false, error: 'Código de pedido inválido. Ejemplo válido: CT-00001' });
    }

    const pedido = db.prepare(`${BASE_ORDER_SELECT} WHERE p.id_pedido = ?`).get(numericId);
    if (!pedido) {
      return res.status(404).json({ success: false, error: `No se encontró ningún pedido con el código ${raw}.` });
    }

    const items = db.prepare(GET_ITEMS_STMT).all(pedido.id_pedido);
    res.json({ success: true, data: buildOrderPayload(pedido, items) });
  } catch (error) {
    console.error('Error al rastrear pedido:', error);
    res.status(500).json({ success: false, error: 'Error al consultar seguimiento.' });
  }
});

app.get('/api/clientes/:id/pedidos', (req, res) => {
  try {
    const idCliente = Number(req.params.id);
    if (!Number.isInteger(idCliente) || idCliente <= 0) {
      return res.status(400).json({ success: false, error: 'ID de cliente inválido.' });
    }
    const pedidos = db.prepare(`${BASE_ORDER_SELECT} WHERE p.id_cliente = ? ORDER BY p.id_pedido DESC`).all(idCliente);
    const getItemsStmt = db.prepare(GET_ITEMS_STMT);
    const result = pedidos.map((p) => buildOrderPayload(p, getItemsStmt.all(p.id_pedido)));
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error al obtener pedidos del cliente:', error);
    res.status(500).json({ success: false, error: 'Error al consultar historial de pedidos.' });
  }
});

app.patch('/api/pedidos/:id/estado', (req, res) => {
  try {
    const { id } = req.params;
    const estado = sanitizeText(req.body.estado);

    const estadosValidos = ['confirmado', 'en_preparacion', 'en_camino', 'entregado', 'cancelado'];
    if (!estado || !estadosValidos.includes(estado)) {
      return res.status(400).json({ success: false, error: 'Estado logístico inválido.' });
    }

    const info = db.prepare('UPDATE Pedidos SET estado = ? WHERE id_pedido = ?').run(estado, id);

    if (info.changes === 0) {
      return res.status(404).json({ success: false, error: 'Pedido no encontrado' });
    }

    res.json({ success: true, mensaje: 'Estado logístico actualizado correctamente' });
  } catch (error) {
    console.error('Error al actualizar estado:', error);
    res.status(500).json({ success: false, error: 'Error al actualizar estado' });
  }
});

app.post('/api/pedidos', (req, res) => {
  try {
    const { cliente, items, metodo_pago, logistica } = req.body;

    if (!cliente || !cliente.nombre || !cliente.correo || !cliente.telefono || !cliente.direccion) {
      return res.status(400).json({
        success: false,
        error: 'Todos los campos del cliente son obligatorios (nombre, correo, teléfono, dirección).',
      });
    }

    const nombreClean = sanitizeText(cliente.nombre);
    const correoClean = sanitizeText(cliente.correo).toLowerCase();
    const telefonoClean = sanitizeText(cliente.telefono);
    const direccionClean = sanitizeText(cliente.direccion);
    const notasClean = sanitizeText(logistica?.notasCliente || '');

    // Control PCI-DSS académico: impedir ingreso accidental de tarjetas reales
    if (containsRealCardPattern(notasClean) || containsRealCardPattern(direccionClean)) {
      return res.status(400).json({
        success: false,
        error: 'Por seguridad y privacidad, nunca ingrese números reales de tarjetas en los formularios.',
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(correoClean)) {
      return res.status(400).json({
        success: false,
        error: 'El formato del correo electrónico no es válido.',
      });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'El carrito no contiene productos.',
      });
    }

    const metodoFinal = sanitizeText(metodo_pago) || 'Tarjeta de crédito (simulación)';
    const modalidadSolicitada = sanitizeText(logistica?.modalidad) || 'Delivery - Zona 1 (Tamarindo Centro)';
    const zoneRule = LOGISTIC_ZONES[modalidadSolicitada] || LOGISTIC_ZONES['Delivery - Zona 1 (Tamarindo Centro)'];

    db.exec('BEGIN TRANSACTION;');

    try {
      const clienteExistente = db.prepare('SELECT id_cliente FROM Clientes WHERE correo = ?').get(correoClean);

      if (!clienteExistente) {
        db.exec('ROLLBACK;');
        return res.status(403).json({
          success: false,
          requiresAuth: true,
          error: 'No se encontró un cliente registrado con este correo. Debes registrarte o iniciar sesión para poder comprar.',
        });
      }

      const idCliente = clienteExistente.id_cliente;

      db.prepare('UPDATE Clientes SET nombre = ?, telefono = ?, direccion = ? WHERE id_cliente = ?')
        .run(nombreClean, telefonoClean, direccionClean, idCliente);

      // Validar existencia en inventario y recalcular subtotal autoritativo desde SQLite
      let subtotalCRC = 0;
      const verifiedItems = [];

      const getProdStmt = db.prepare('SELECT id_producto, nombre, precio, existencia FROM Productos WHERE id_producto = ?');

      for (const item of items) {
        const prodId = Number(item.id_producto || item.id);
        const cant = Math.max(1, Math.floor(Number(item.quantity || 1)));
        const prodDB = getProdStmt.get(prodId);

        if (!prodDB) {
          db.exec('ROLLBACK;');
          return res.status(404).json({ success: false, error: `Producto ID ${prodId} no encontrado.` });
        }

        if (prodDB.existencia < cant) {
          db.exec('ROLLBACK;');
          return res.status(400).json({
            success: false,
            error: `Stock insuficiente para "${prodDB.nombre}". Disponible: ${prodDB.existencia} unidad(es).`,
          });
        }

        subtotalCRC += prodDB.precio * cant;
        verifiedItems.push({
          id_producto: prodDB.id_producto,
          name: prodDB.nombre,
          quantity: cant,
          priceCRC: prodDB.precio,
          priceUSD: Number((prodDB.precio / EXCHANGE_RATE).toFixed(2)),
        });
      }

      // Regla promocional: Envío gratis en órdenes >= ₡25,000
      const costoEnvio = subtotalCRC >= 25000 ? 0 : zoneRule.costo;
      const totalFinalCRC = subtotalCRC + costoEnvio;

      const resultPedido = db.prepare(`
        INSERT INTO Pedidos (
          id_cliente, total, estado,
          modalidad_entrega, zona_cobertura, costo_envio,
          tiempo_estimado, responsable_entrega, notas_cliente
        ) VALUES (?, ?, 'confirmado', ?, ?, ?, ?, ?, ?)
      `).run(
        idCliente,
        totalFinalCRC,
        modalidadSolicitada,
        zoneRule.zona,
        costoEnvio,
        zoneRule.tiempo,
        zoneRule.responsable,
        notasClean
      );

      const idPedido = Number(resultPedido.lastInsertRowid);

      const insertDetalle = db.prepare(
        'INSERT INTO DetallePedido (id_pedido, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)'
      );
      const updateStock = db.prepare(
        'UPDATE Productos SET existencia = existencia - ? WHERE id_producto = ?'
      );

      for (const item of verifiedItems) {
        insertDetalle.run(idPedido, item.id_producto, item.quantity, item.priceCRC);
        updateStock.run(item.quantity, item.id_producto);
      }

      const referenciaSimulada = `AUTH-CT-${crypto.randomInt(100000, 999999)}`;
      const resultPago = db.prepare(
        "INSERT INTO Pagos (id_pedido, metodo_pago, monto, estado_pago, referencia_simulada) VALUES (?, ?, ?, 'aprobado', ?)"
      ).run(idPedido, metodoFinal, totalFinalCRC, referenciaSimulada);
      const idPago = Number(resultPago.lastInsertRowid);

      db.exec('COMMIT;');

      const numeroPedidoFicticio = `CT-${String(idPedido).padStart(5, '0')}`;

      return res.status(201).json({
        success: true,
        numeroPedido: numeroPedidoFicticio,
        idPedido,
        fecha: new Date().toISOString(),
        cliente: {
          id: idCliente,
          nombre: nombreClean,
          correo: correoClean,
          telefono: telefonoClean,
          direccion: direccionClean,
        },
        logistica: {
          modalidad: modalidadSolicitada,
          zona: zoneRule.zona,
          costoEnvioCRC: costoEnvio,
          tiempoEstimado: zoneRule.tiempo,
          responsable: zoneRule.responsable,
          notasCliente: notasClean,
        },
        items: verifiedItems,
        subtotalCRC,
        totalCRC: totalFinalCRC,
        totalUSD: Number((totalFinalCRC / EXCHANGE_RATE).toFixed(2)),
        pago: {
          id: idPago,
          metodo: metodoFinal,
          estado: 'aprobado',
          referencia: referenciaSimulada,
        },
        mensaje: '¡Compra simulada exitosa! Su orden ha sido registrada en el sistema.',
      });
    } catch (errTrans) {
      db.exec('ROLLBACK;');
      throw errTrans;
    }
  } catch (error) {
    console.error('Error al procesar pedido:', error);
    res.status(500).json({
      success: false,
      error: 'Error al procesar la compra: ' + error.message,
    });
  }
});

// ----------------------------------------------------
// API REST: CLIENTES (CRM ADMIN SIN EXPONER CONTRASEÑAS)
// ----------------------------------------------------
app.get('/api/clientes', (req, res) => {
  try {
    const rows = db.prepare(`
      SELECT
        c.id_cliente,
        c.nombre,
        c.correo,
        c.telefono,
        c.direccion,
        COUNT(p.id_pedido) AS total_pedidos,
        COALESCE(SUM(p.total), 0) AS monto_acumulado
      FROM Clientes c
      LEFT JOIN Pedidos p ON c.id_cliente = p.id_cliente
      GROUP BY c.id_cliente
      ORDER BY c.id_cliente DESC
    `).all();

    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Error al listar clientes:', error);
    res.status(500).json({ success: false, error: 'Error interno al consultar clientes.' });
  }
});

// ----------------------------------------------------
// API REST: CONSULTAS, ATENCIÓN AL CLIENTE Y POSTVENTA
// ----------------------------------------------------
app.get('/api/consultas', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM Consultas ORDER BY id_consulta DESC').all();
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Error al obtener consultas:', error);
    res.status(500).json({ success: false, error: 'Error interno al obtener consultas.' });
  }
});

app.post('/api/consultas', (req, res) => {
  try {
    const nombre = sanitizeText(req.body.nombre);
    const correo = sanitizeText(req.body.correo).toLowerCase();
    const telefono = sanitizeText(req.body.telefono || '');
    const tipo = sanitizeText(req.body.tipo || 'Consulta General');
    const numeroPedido = sanitizeText(req.body.numeroPedido || req.body.numero_pedido || '');
    const mensaje = sanitizeText(req.body.mensaje);

    if (!nombre || !correo || !mensaje) {
      return res.status(400).json({
        success: false,
        error: 'Nombre, correo y mensaje son obligatorios para registrar su consulta.',
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(correo)) {
      return res.status(400).json({ success: false, error: 'El correo electrónico no es válido.' });
    }

    const result = db.prepare(
      'INSERT INTO Consultas (nombre, correo, telefono, tipo, numero_pedido, mensaje) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(nombre, correo, telefono, tipo, numeroPedido, mensaje);

    const idConsulta = Number(result.lastInsertRowid);
    const ticket = `TKT-${String(idConsulta).padStart(4, '0')}`;

    res.status(201).json({
      success: true,
      ticket,
      id_consulta: idConsulta,
      mensaje: `Consulta registrada con éxito (${ticket}). Nuestro equipo responderá a la brevedad.`,
    });
  } catch (error) {
    console.error('Error al registrar consulta:', error);
    res.status(500).json({ success: false, error: 'Error al registrar consulta.' });
  }
});

app.patch('/api/consultas/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const estado = sanitizeText(req.body.estado || 'atendida');
    const respuesta = sanitizeText(req.body.respuesta || '');

    const info = db.prepare('UPDATE Consultas SET estado = ?, respuesta = ? WHERE id_consulta = ?')
      .run(estado, respuesta, id);

    if (info.changes === 0) {
      return res.status(404).json({ success: false, error: 'Consulta no encontrada.' });
    }

    res.json({ success: true, mensaje: 'Ticket de soporte actualizado.' });
  } catch (error) {
    console.error('Error al actualizar consulta:', error);
    res.status(500).json({ success: false, error: 'Error al actualizar ticket.' });
  }
});

// ----------------------------------------------------
// API REST: MÉTRICAS Y KPIs DEL PANEL ADMINISTRATIVO
// ----------------------------------------------------
app.get('/api/metricas', (req, res) => {
  try {
    const resumenPedidos = db.prepare(`
      SELECT
        COUNT(*) AS totalPedidos,
        COALESCE(SUM(total), 0) AS ventasTotalesCRC,
        SUM(CASE WHEN estado = 'confirmado' THEN 1 ELSE 0 END) AS confirmados,
        SUM(CASE WHEN estado = 'en_preparacion' THEN 1 ELSE 0 END) AS enPreparacion,
        SUM(CASE WHEN estado = 'en_camino' THEN 1 ELSE 0 END) AS enCamino,
        SUM(CASE WHEN estado = 'entregado' THEN 1 ELSE 0 END) AS entregados
      FROM Pedidos
    `).get();

    const totalClientes = db.prepare('SELECT COUNT(*) AS cnt FROM Clientes').get().cnt;
    const totalProductos = db.prepare('SELECT COUNT(*) AS cnt FROM Productos').get().cnt;
    const stockBajo = db.prepare('SELECT id_producto, nombre, categoria, existencia FROM Productos WHERE existencia <= 10 ORDER BY existencia ASC').all();
    const consultasPendientes = db.prepare("SELECT COUNT(*) AS cnt FROM Consultas WHERE estado = 'pendiente'").get().cnt;

    const metodosPago = db.prepare(`
      SELECT metodo_pago AS metodo, COUNT(*) AS cantidad, COALESCE(SUM(monto), 0) AS totalCRC
      FROM Pagos
      GROUP BY metodo_pago
      ORDER BY cantidad DESC
    `).all();

    const topProductos = db.prepare(`
      SELECT pr.nombre, SUM(dp.cantidad) AS unidades, SUM(dp.cantidad * dp.precio_unitario) AS ingresosCRC
      FROM DetallePedido dp
      JOIN Productos pr ON dp.id_producto = pr.id_producto
      GROUP BY dp.id_producto
      ORDER BY unidades DESC
      LIMIT 5
    `).all();

    res.json({
      success: true,
      data: {
        totalPedidos: resumenPedidos.totalPedidos || 0,
        ventasTotalesCRC: resumenPedidos.ventasTotalesCRC || 0,
        ventasTotalesUSD: Number(((resumenPedidos.ventasTotalesCRC || 0) / EXCHANGE_RATE).toFixed(2)),
        porEstado: {
          confirmado: resumenPedidos.confirmados || 0,
          en_preparacion: resumenPedidos.enPreparacion || 0,
          en_camino: resumenPedidos.enCamino || 0,
          entregado: resumenPedidos.entregados || 0,
        },
        totalClientes,
        totalProductos,
        consultasPendientes,
        stockBajo,
        metodosPago,
        topProductos,
      },
    });
  } catch (error) {
    console.error('Error al calcular métricas:', error);
    res.status(500).json({ success: false, error: 'Error al calcular métricas del sistema.' });
  }
});

// ----------------------------------------------------
// SERVIR FRONTEND EN PRODUCCIÓN / BUILD
// ----------------------------------------------------
const distPath = path.join(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(distPath, 'index.html'));
    }
    next();
  });
}

app.listen(PORT, () => {
  console.log(`🚀 Servidor de Comercio Electrónico Casa Tamarindo listo en http://localhost:${PORT}`);
  console.log(`📊 Base de datos SQLite activa`);
});
