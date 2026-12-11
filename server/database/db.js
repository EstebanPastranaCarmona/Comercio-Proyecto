import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'tienda.db');
const schemaPath = path.join(__dirname, 'schema.sql');

// Utilidad criptográfica para hash de contraseñas con salt (scrypt)
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash) return false;
  if (storedHash.startsWith('scrypt$')) {
    const parts = storedHash.split('$');
    if (parts.length !== 3) return false;
    const [, salt, keyHex] = parts;
    const derived = crypto.scryptSync(String(password), salt, 64);
    const keyBuf = Buffer.from(keyHex, 'hex');
    if (derived.length !== keyBuf.length) return false;
    return crypto.timingSafeEqual(derived, keyBuf);
  }
  // Compatibilidad con registros legados en texto plano
  return storedHash === password;
}

// Inicializar base de datos SQLite
export const db = new DatabaseSync(dbPath);

// Asegurar claves foráneas activas
db.exec('PRAGMA foreign_keys = ON;');

// Si la tabla Clientes no existe, ejecutar schema.sql
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='Clientes'").all();
if (tables.length === 0) {
  console.log('📦 Inicializando base de datos SQLite desde schema.sql...');
  const schemaSQL = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSQL);
  console.log('✅ Base de datos SQLite creada e inicializada con éxito.');
} else {
  console.log('💾 Base de datos SQLite conectada correctamente.');
}

// Helper idempotente para agregar columnas faltantes
function ensureColumn(tableName, columnName, columnDef) {
  const columns = db.prepare(`PRAGMA table_info(${tableName});`).all();
  const exists = columns.some((c) => c.name === columnName);
  if (!exists) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef};`);
    console.log(`🔧 Columna ${columnName} agregada a ${tableName}.`);
  }
}

try {
  // 1. Migraciones en Clientes
  ensureColumn('Clientes', 'password', "TEXT DEFAULT '123456'");

  // 2. Migraciones logísticas en Pedidos
  ensureColumn('Pedidos', 'modalidad_entrega', "TEXT DEFAULT 'Delivery - Zona 1 (Tamarindo Centro)'");
  ensureColumn('Pedidos', 'zona_cobertura', "TEXT DEFAULT 'Playa Tamarindo Centro'");
  ensureColumn('Pedidos', 'costo_envio', 'REAL DEFAULT 1000');
  ensureColumn('Pedidos', 'tiempo_estimado', "TEXT DEFAULT '25 - 35 min'");
  ensureColumn('Pedidos', 'responsable_entrega', "TEXT DEFAULT 'Flota Motorizada Casa Tamarindo'");
  ensureColumn('Pedidos', 'notas_cliente', "TEXT DEFAULT ''");

  // 3. Migración de referencia simulada en Pagos
  ensureColumn('Pagos', 'referencia_simulada', "TEXT DEFAULT 'AUTH-CT-100001'");

  // 4. Tabla nueva Consultas (Atención al Cliente y Postventa)
  db.exec(`
    CREATE TABLE IF NOT EXISTS Consultas (
      id_consulta INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      correo TEXT NOT NULL,
      telefono TEXT DEFAULT '',
      tipo TEXT NOT NULL DEFAULT 'Consulta General',
      numero_pedido TEXT DEFAULT '',
      mensaje TEXT NOT NULL,
      estado TEXT NOT NULL DEFAULT 'pendiente',
      respuesta TEXT DEFAULT '',
      fecha DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 5. Limpieza de registros basura de pruebas previas (e2e2)
  const testUser = db.prepare("SELECT id_cliente FROM Clientes WHERE correo = 'e2e2@gmail.com'").get();
  if (testUser) {
    db.prepare('DELETE FROM Clientes WHERE id_cliente = ?').run(testUser.id_cliente);
    console.log('🧹 Registro de prueba residual e2e2@gmail.com limpiado.');
  }

  // Corregir caracteres mal codificados si quedaron en registros previos
  db.prepare("UPDATE Clientes SET nombre = 'Carlos González Fonseca' WHERE correo = 'carlos.gonzalez@ulatina.net'").run();
  db.prepare("UPDATE Clientes SET nombre = 'Sofía Ramírez Mora' WHERE correo = 'sofia.ramirez@gmail.com'").run();
  db.prepare("UPDATE Pagos SET metodo_pago = 'Tarjeta de crédito (simulación)' WHERE metodo_pago LIKE 'Tarjeta de cr%dito%'").run();

  // 6. Asegurar clientes demo con contraseña segura (scrypt)
  const demoEmail = 'esteban.pastrana@ulatina.net';
  const existingDemo = db.prepare('SELECT id_cliente FROM Clientes WHERE correo = ?').get(demoEmail);
  if (!existingDemo) {
    db.prepare(
      'INSERT INTO Clientes (nombre, correo, telefono, direccion, password) VALUES (?, ?, ?, ?, ?)'
    ).run(
      'Esteban Pastrana Carmona',
      demoEmail,
      '+506 8812 3456',
      'Playa Tamarindo, Condominio Vista Pacífico #8, Guanacaste',
      hashPassword('demo1234')
    );
  }

  // Hashear contraseñas que aún estén en texto plano
  const plainClients = db.prepare("SELECT id_cliente, password FROM Clientes WHERE password IS NOT NULL AND password NOT LIKE 'scrypt$%'").all();
  for (const c of plainClients) {
    db.prepare('UPDATE Clientes SET password = ? WHERE id_cliente = ?').run(hashPassword(c.password || '123456'), c.id_cliente);
  }

  // 7. Enriquecer catálogo si hay menos de 10 productos
  const prodCount = db.prepare('SELECT COUNT(*) AS total FROM Productos').get().total;
  if (prodCount < 10) {
    const extraProducts = [
      {
        nombre: 'Casado Gourmet Guanacasteco',
        descripcion: 'Lomito sellado a la parrilla con chimichurri de culantro coyote, arroz, frijoles tiernos, plátano maduro caramelizado y ensalada fresca.',
        precio: 7400,
        categoria: 'Platos Fuertes',
        existencia: 28,
        imagen: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&auto=format&fit=crop&q=80',
      },
      {
        nombre: 'Tres Leches Artesanal de Coco',
        descripcion: 'Bizcocho esponjoso bañado en mezcla cremosa de tres leches con infusión de coco tostado de la costa y merengue flameado.',
        precio: 3600,
        categoria: 'Postres',
        existencia: 22,
        imagen: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600&auto=format&fit=crop&q=80',
      },
      {
        nombre: 'Café Chorreado Reserva Guanacaste',
        descripcion: 'Café de altura tueste medio de Tilarán preparado en bolsa tradicional, notas de cacao y caramelo.',
        precio: 2400,
        categoria: 'Bebidas',
        existencia: 45,
        imagen: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&auto=format&fit=crop&q=80',
      },
    ];

    const checkStmt = db.prepare('SELECT id_producto FROM Productos WHERE nombre = ?');
    const insertStmt = db.prepare(
      'INSERT INTO Productos (nombre, descripcion, precio, categoria, existencia, imagen) VALUES (?, ?, ?, ?, ?, ?)'
    );

    for (const p of extraProducts) {
      if (!checkStmt.get(p.nombre)) {
        insertStmt.run(p.nombre, p.descripcion, p.precio, p.categoria, p.existencia, p.imagen);
      }
    }
    console.log('🍽️ Catálogo ampliado a 11 platillos representativos.');
  }

  // 8. Sembrar al menos una consulta inicial de ejemplo si la tabla está vacía
  const consultasCount = db.prepare('SELECT COUNT(*) AS total FROM Consultas').get().total;
  if (consultasCount === 0) {
    db.prepare(
      'INSERT INTO Consultas (nombre, correo, telefono, tipo, numero_pedido, mensaje, estado, respuesta) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(
      'Sofía Ramírez Mora',
      'sofia.ramirez@gmail.com',
      '+506 8899 0011',
      'Consulta de Cobertura Logística',
      '',
      '¿Realizan entregas en Residencial Las Palmas después de las 8:00 PM?',
      'atendida',
      '¡Hola Sofía! Sí, cubrimos Residencial Las Palmas (Zona 1) todos los días hasta las 10:00 PM con nuestra flota motorizada.'
    );
  }
} catch (e) {
  console.warn('Error en migraciones/semilla SQLite:', e);
}
