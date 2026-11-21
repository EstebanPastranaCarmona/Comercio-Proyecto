import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'tienda.db');
const schemaPath = path.join(__dirname, 'schema.sql');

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

// Asegurar columna password en Clientes para autenticación
try {
  const columns = db.prepare('PRAGMA table_info(Clientes);').all();
  const hasPassword = columns.some((c) => c.name === 'password');
  if (!hasPassword) {
    db.exec("ALTER TABLE Clientes ADD COLUMN password TEXT DEFAULT '123456';");
    console.log('🔐 Columna password añadida a la tabla Clientes.');
  }
} catch (e) {
  console.warn('Verificación de columna password:', e);
}
