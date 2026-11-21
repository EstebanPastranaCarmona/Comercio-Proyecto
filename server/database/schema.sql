-- ==============================================================================
-- UNIVERSIDAD LATINA DE COSTA RICA
-- Práctica de Laboratorio - Tema 6: Comercio Electrónico
-- Script de Creación de Base de Datos (SQLite / SQL Estándar)
-- Empresa: Casa Tamarindo - Restaurante con Pedidos en Línea
-- ==============================================================================

PRAGMA foreign_keys = ON;

-- 1. TABLA: Clientes (Con credenciales para pedidos en línea)
CREATE TABLE IF NOT EXISTS Clientes (
    id_cliente INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    correo TEXT NOT NULL UNIQUE,
    telefono TEXT NOT NULL,
    direccion TEXT NOT NULL,
    password TEXT DEFAULT '123456'
);

-- 2. TABLA: Productos
CREATE TABLE IF NOT EXISTS Productos (
    id_producto INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    precio REAL NOT NULL,
    categoria TEXT NOT NULL,
    existencia INTEGER NOT NULL DEFAULT 50,
    imagen TEXT
);

-- 3. TABLA: Pedidos
CREATE TABLE IF NOT EXISTS Pedidos (
    id_pedido INTEGER PRIMARY KEY AUTOINCREMENT,
    id_cliente INTEGER NOT NULL,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    total REAL NOT NULL,
    estado TEXT DEFAULT 'confirmado',
    FOREIGN KEY (id_cliente) REFERENCES Clientes(id_cliente) ON DELETE CASCADE
);

-- 4. TABLA: DetallePedido
CREATE TABLE IF NOT EXISTS DetallePedido (
    id_detalle INTEGER PRIMARY KEY AUTOINCREMENT,
    id_pedido INTEGER NOT NULL,
    id_producto INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario REAL NOT NULL,
    FOREIGN KEY (id_pedido) REFERENCES Pedidos(id_pedido) ON DELETE CASCADE,
    FOREIGN KEY (id_producto) REFERENCES Productos(id_producto) ON DELETE RESTRICT
);

-- 5. TABLA: Pagos (Simulación Académica - Sin almacenar datos sensibles)
CREATE TABLE IF NOT EXISTS Pagos (
    id_pago INTEGER PRIMARY KEY AUTOINCREMENT,
    id_pedido INTEGER NOT NULL,
    metodo_pago TEXT NOT NULL, -- 'Tarjeta de crédito', 'Tarjeta de débito', 'Transferencia bancaria / SINPE'
    monto REAL NOT NULL,
    estado_pago TEXT DEFAULT 'aprobado',
    FOREIGN KEY (id_pedido) REFERENCES Pedidos(id_pedido) ON DELETE CASCADE
);

-- ==============================================================================
-- INSERCIÓN DE PRODUCTOS DE PRUEBA (Mínimo 5 requeridos, 8 incluidos)
-- ==============================================================================

INSERT INTO Productos (id_producto, nombre, descripcion, precio, categoria, existencia, imagen) VALUES
(1, 'Ceviche Mixto Casa Tamarindo', 'Pescado fresco del Pacífico, camarones, cebolla morada, cilantro, maíz dulce y marinada en leche de tigre con infusión de tamarindo.', 6500.00, 'Entradas', 25, 'https://images.unsplash.com/photo-1535400255456-984241443b29?w=600&auto=format&fit=crop&q=80'),
(2, 'Patacones con Mechada y Guacamole', 'Cuatro patacones crocantes acompañados de carne mechada cocinada a fuego lento, frijoles molidos y guacamole artesanal.', 5200.00, 'Entradas', 30, 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=600&auto=format&fit=crop&q=80'),
(3, 'Ribeye Steak en Mantequilla de Romero', 'Corte Premium de 350g a la parrilla con mantequilla aromatizada de hierbas, puré rústico de papa y vegetales salteados.', 14500.00, 'Platos Fuertes', 15, 'https://images.unsplash.com/photo-1558030006-450675393462?w=600&auto=format&fit=crop&q=80'),
(4, 'Salmón Glaseado al Maracuyá', 'Filete de salmón fresco a la plancha con glaseado agridulce de maracuyá, servido con arroz con coco y ensalada verde.', 12800.00, 'Platos Fuertes', 20, 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600&auto=format&fit=crop&q=80'),
(5, 'Hamburguesa Tamarindo Prime', '200g de carne de res Angus, queso provolone ahumado, tocineta crujiente, cebolla caramelizada y salsa BBQ de tamarindo.', 8200.00, 'Platos Fuertes', 40, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80'),
(6, 'Risotto de Hongos Portobello', 'Arroz arborio cocido al dente en caldo de hongos, queso parmesano reggiano y aceite de trufas blancas.', 9800.00, 'Platos Fuertes', 18, 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?w=600&auto=format&fit=crop&q=80'),
(7, 'Cheesecake de Frutos Rojos', 'Clásico cheesecake estilo New York con base de galleta crocante y coulis casero de frutos silvestres.', 3800.00, 'Postres', 25, 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600&auto=format&fit=crop&q=80'),
(8, 'Limonada de Hierbabuena y Jengibre', 'Bebida artesanal refrescante con jugo natural de limón criollo, hierbabuena fresca y un toque sutil de jengibre.', 2200.00, 'Bebidas', 50, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&auto=format&fit=crop&q=80');
