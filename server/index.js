import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { db } from './database/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// ----------------------------------------------------
// API REST: AUTENTICACIÓN Y REGISTRO DE CLIENTES
// ----------------------------------------------------
app.post('/api/auth/cliente/registro', (req, res) => {
  try {
    const { nombre, correo, telefono, direccion, password } = req.body;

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

    // Verificar si ya existe
    const existente = db.prepare('SELECT id_cliente FROM Clientes WHERE correo = ?').get(correo.toLowerCase().trim());
    if (existente) {
      return res.status(400).json({
        success: false,
        error: 'Este correo electrónico ya se encuentra registrado. Inicia sesión con tus credenciales.',
      });
    }

    const result = db.prepare(
      'INSERT INTO Clientes (nombre, correo, telefono, direccion, password) VALUES (?, ?, ?, ?, ?)'
    ).run(nombre.trim(), correo.toLowerCase().trim(), telefono.trim(), direccion.trim(), password);

    const idCliente = Number(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      mensaje: '¡Registro exitoso! Bienvenido a Casa Tamarindo.',
      cliente: {
        id_cliente: idCliente,
        nombre: nombre.trim(),
        correo: correo.toLowerCase().trim(),
        telefono: telefono.trim(),
        direccion: direccion.trim(),
      },
    });
  } catch (error) {
    console.error('Error en registro de cliente:', error);
    res.status(500).json({ success: false, error: 'Error interno al registrar cliente: ' + error.message });
  }
});

app.post('/api/auth/cliente/login', (req, res) => {
  try {
    const { correo, password } = req.body;

    if (!correo || !password) {
      return res.status(400).json({
        success: false,
        error: 'Correo electrónico y contraseña son requeridos.',
      });
    }

    const cliente = db.prepare('SELECT * FROM Clientes WHERE correo = ?').get(correo.toLowerCase().trim());

    if (!cliente) {
      return res.status(404).json({
        success: false,
        error: 'No existe una cuenta registrada con este correo. Por favor regístrate.',
      });
    }

    if (cliente.password && cliente.password !== password) {
      return res.status(401).json({
        success: false,
        error: 'Contraseña incorrecta. Por favor verifícala.',
      });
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
// API REST: PRODUCTOS
// ----------------------------------------------------
app.get('/api/productos', (req, res) => {
  try {
    const { categoria } = req.query;
    let query = 'SELECT * FROM Productos WHERE existencia > 0';
    const params = [];

    if (categoria && categoria !== 'todos') {
      query += ' AND categoria = ?';
      params.push(categoria);
    }
    query += ' ORDER BY id_producto ASC';

    const stmt = db.prepare(query);
    const productos = stmt.all(...params);

    res.json({
      success: true,
      data: productos.map((p) => ({
        id: p.id_producto,
        name: p.nombre,
        description: p.descripcion,
        priceCRC: p.precio,
        priceUSD: Number((p.precio / 515).toFixed(2)),
        category: p.categoria,
        stock: p.existencia,
        imageUrl: p.imagen,
      })),
    });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
});

// ----------------------------------------------------
// API REST: CATEGORÍAS
// ----------------------------------------------------
app.get('/api/categorias', (req, res) => {
  try {
    const rows = db.prepare('SELECT DISTINCT categoria FROM Productos ORDER BY categoria ASC').all();
    const categorias = rows.map((r) => r.categoria);
    res.json({ success: true, data: categorias });
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
});

// ----------------------------------------------------
// API REST: LISTAR TODOS LOS PEDIDOS (PARA PANEL ADMIN)
// ----------------------------------------------------
app.get('/api/pedidos', (req, res) => {
  try {
    const pedidos = db.prepare(`
      SELECT 
        p.id_pedido,
        p.id_cliente,
        p.fecha,
        p.total,
        p.estado,
        c.nombre AS cliente_nombre,
        c.correo AS cliente_correo,
        c.telefono AS cliente_telefono,
        c.direccion AS cliente_direccion,
        pg.id_pago,
        pg.metodo_pago,
        pg.estado_pago
      FROM Pedidos p
      JOIN Clientes c ON p.id_cliente = c.id_cliente
      LEFT JOIN Pagos pg ON p.id_pedido = pg.id_pedido
      ORDER BY p.id_pedido DESC
    `).all();

    const getItemsStmt = db.prepare(`
      SELECT 
        dp.id_detalle,
        dp.id_producto,
        dp.cantidad,
        dp.precio_unitario,
        pr.nombre AS producto_nombre
      FROM DetallePedido dp
      JOIN Productos pr ON dp.id_producto = pr.id_producto
      WHERE dp.id_pedido = ?
    `);

    const result = pedidos.map((p) => {
      const items = getItemsStmt.all(p.id_pedido);
      return {
        id: p.id_pedido,
        numeroPedido: `CT-${String(p.id_pedido).padStart(5, '0')}`,
        fecha: p.fecha,
        totalCRC: p.total,
        totalUSD: Number((p.total / 515).toFixed(2)),
        estado: p.estado,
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
        },
        items: items.map((it) => ({
          id_detalle: it.id_detalle,
          id_producto: it.id_producto,
          name: it.producto_nombre,
          quantity: it.cantidad,
          priceCRC: it.precio_unitario,
        })),
      };
    });

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error al obtener lista de pedidos:', error);
    res.status(500).json({ success: false, error: 'Error interno del servidor: ' + error.message });
  }
});

// ----------------------------------------------------
// API REST: ACTUALIZAR ESTADO DE UN PEDIDO
// ----------------------------------------------------
app.patch('/api/pedidos/:id/estado', (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    if (!estado) {
      return res.status(400).json({ success: false, error: 'El estado es requerido.' });
    }

    const info = db.prepare('UPDATE Pedidos SET estado = ? WHERE id_pedido = ?').run(estado, id);

    if (info.changes === 0) {
      return res.status(404).json({ success: false, error: 'Pedido no encontrado' });
    }

    res.json({ success: true, mensaje: 'Estado actualizado correctamente' });
  } catch (error) {
    console.error('Error al actualizar estado:', error);
    res.status(500).json({ success: false, error: 'Error al actualizar estado' });
  }
});

// ----------------------------------------------------
// API REST: CREAR PEDIDO (TRANSACCIÓN COMPLETA ECOMMERCE)
// ----------------------------------------------------
app.post('/api/pedidos', (req, res) => {
  try {
    const { cliente, items, metodo_pago, totalCRC, totalUSD } = req.body;

    // 1. Validaciones requeridas por la Actividad 7
    if (!cliente || !cliente.nombre || !cliente.correo || !cliente.telefono || !cliente.direccion) {
      return res.status(400).json({
        success: false,
        error: 'Todos los campos del cliente son obligatorios (nombre, correo, teléfono, dirección).',
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cliente.correo)) {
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

    // Métodos válidos según la Actividad 8
    const metodosValidos = [
      'Tarjeta de crédito (simulación)',
      'Tarjeta de débito (simulación)',
      'Transferencia bancaria / SINPE (simulación)',
      'Tarjeta de crédito',
      'Tarjeta de débito',
      'Transferencia bancaria',
    ];

    const metodoFinal = metodo_pago || 'Tarjeta de crédito (simulación)';

    // Iniciar transacción en SQLite
    db.exec('BEGIN TRANSACTION;');

    try {
      // 2. Verificar que el cliente esté registrado en la base de datos (Requisito estricto)
      const correoNormalizado = cliente.correo.toLowerCase().trim();
      let clienteExistente = db.prepare('SELECT id_cliente FROM Clientes WHERE correo = ?').get(correoNormalizado);

      if (!clienteExistente) {
        db.exec('ROLLBACK;');
        return res.status(403).json({
          success: false,
          requiresAuth: true,
          error: 'No se encontró un cliente registrado con este correo. Debes registrarte o iniciar sesión para poder comprar.',
        });
      }

      const idCliente = clienteExistente.id_cliente;

      // Actualizar datos de entrega y contacto si cambiaron
      db.prepare('UPDATE Clientes SET nombre = ?, telefono = ?, direccion = ? WHERE id_cliente = ?')
        .run(cliente.nombre.trim(), cliente.telefono.trim(), cliente.direccion.trim(), idCliente);

      // 3. Registrar Pedido
      const totalFinal = Number(totalCRC) || items.reduce((acc, it) => acc + (it.priceCRC * it.quantity), 0);
      const resultPedido = db.prepare(
        "INSERT INTO Pedidos (id_cliente, total, estado) VALUES (?, ?, 'confirmado')"
      ).run(idCliente, totalFinal);
      const idPedido = Number(resultPedido.lastInsertRowid);

      // 4. Registrar DetallePedido y descontar stock
      const insertDetalle = db.prepare(
        'INSERT INTO DetallePedido (id_pedido, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)'
      );
      const updateStock = db.prepare(
        'UPDATE Productos SET existencia = MAX(0, existencia - ?) WHERE id_producto = ?'
      );

      for (const item of items) {
        const prodId = Number(item.id_producto || item.id);
        const cant = Number(item.quantity || 1);
        const precioUnit = Number(item.priceCRC || item.precio);

        insertDetalle.run(idPedido, prodId, cant, precioUnit);
        updateStock.run(cant, prodId);
      }

      // 5. Registrar Pago simulado (sin almacenar datos sensibles según especificación)
      const resultPago = db.prepare(
        "INSERT INTO Pagos (id_pedido, metodo_pago, monto, estado_pago) VALUES (?, ?, ?, 'aprobado')"
      ).run(idPedido, metodoFinal, totalFinal);
      const idPago = Number(resultPago.lastInsertRowid);

      db.exec('COMMIT;');

      // Número de pedido ficticio con formato profesional
      const numeroPedidoFicticio = `CT-${String(idPedido).padStart(5, '0')}`;

      return res.status(201).json({
        success: true,
        numeroPedido: numeroPedidoFicticio,
        idPedido,
        fecha: new Date().toISOString(),
        cliente: {
          id: idCliente,
          nombre: cliente.nombre,
          correo: cliente.correo,
          telefono: cliente.telefono,
          direccion: cliente.direccion,
        },
        items,
        totalCRC: totalFinal,
        totalUSD: Number(totalUSD) || Number((totalFinal / 515).toFixed(2)),
        pago: {
          id: idPago,
          metodo: metodoFinal,
          estado: 'aprobado',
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
