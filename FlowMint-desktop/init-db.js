const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Crear directorio si no existe
const dbDir = '/home/juan/.config/flowmint-desktop';
if (!fs.existsSync(dbDir)){
    fs.mkdirSync(dbDir, { recursive: true });
}

// Ruta de la base de datos
const dbPath = path.join(dbDir, 'flowmint.db');

console.log('Creando base de datos en:', dbPath);

// Crear la base de datos
const db = new sqlite3.Database(dbPath);

// Crear tablas como en database.js
db.serialize(() => {
  // Tabla de roles
  db.run(`CREATE TABLE IF NOT EXISTS roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT UNIQUE NOT NULL
  )`);

  // Tabla de usuarios
  db.run(`CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    rol_id INTEGER,
    FOREIGN KEY (rol_id) REFERENCES roles (id)
  )`);

  // Tabla de clientes
  db.run(`CREATE TABLE IF NOT EXISTS clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    apellido TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    telefono TEXT,
    direccion TEXT
  )`);

  // Tabla de empleados
  db.run(`CREATE TABLE IF NOT EXISTS empleados (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    apellido TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    telefono TEXT,
    especialidad TEXT
  )`);

  // Tabla de servicios
  db.run(`CREATE TABLE IF NOT EXISTS servicios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    duracion INTEGER, -- duración en minutos
    precio REAL
  )`);

  // Tabla de turnos
  db.run(`CREATE TABLE IF NOT EXISTS turnos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id INTEGER,
    empleado_id INTEGER,
    servicio_id INTEGER,
    fecha_hora TEXT, -- formato ISO 8601
    estado TEXT DEFAULT 'pendiente', -- pendiente, confirmado, completado, cancelado
    FOREIGN KEY (cliente_id) REFERENCES clientes (id),
    FOREIGN KEY (empleado_id) REFERENCES empleados (id),
    FOREIGN KEY (servicio_id) REFERENCES servicios (id)
  )`);

  console.log('Tablas creadas correctamente');

  // Insertar roles predeterminados si no existen
  db.run("INSERT OR IGNORE INTO roles (nombre) VALUES ('administrador')");
  db.run("INSERT OR IGNORE INTO roles (nombre) VALUES ('empleado')");
  db.run("INSERT OR IGNORE INTO roles (nombre) VALUES ('cliente')");
  console.log('Roles insertados');

  // Insertar usuario administrador si no existe
  const crypto = require('crypto');
  const hashedPassword = crypto.createHash('sha256').update('admin123').digest('hex');

  // Obtener el ID del rol de administrador
  db.get("SELECT id FROM roles WHERE nombre = 'administrador'", [], (err, row) => {
    if (err) {
      console.error('Error obteniendo rol admin:', err);
      return;
    }

    if (row) {
      db.run(
        "INSERT OR IGNORE INTO usuarios (username, password, rol_id) VALUES (?, ?, ?)",
        ['admin', hashedPassword, row.id],
        (err) => {
          if (err) {
            console.error('Error insertando usuario admin:', err);
          } else {
            console.log('Usuario administrador creado (admin/admin123)');
          }
        }
      );
    }
  });

  // Insertar servicios de prueba
  db.run("INSERT OR IGNORE INTO servicios (nombre, descripcion, duracion, precio) VALUES (?, ?, ?, ?)", 
    ['Corte de Cabello', 'Corte de cabello profesional', 30, 25.00]);
  db.run("INSERT OR IGNORE INTO servicios (nombre, descripcion, duracion, precio) VALUES (?, ?, ?, ?)", 
    ['Peinado', 'Peinado para ocasiones especiales', 45, 35.00]);
  db.run("INSERT OR IGNORE INTO servicios (nombre, descripcion, duracion, precio) VALUES (?, ?, ?, ?)", 
    ['Barba', 'Afeitado y arreglo de barba', 20, 15.00]);
  console.log('Servicios de prueba insertados');

  // Insertar clientes de prueba
  db.run("INSERT OR IGNORE INTO clientes (nombre, apellido, email, telefono) VALUES (?, ?, ?, ?)", 
    ['Juan', 'Pérez', 'juan@example.com', '1234567890']);
  db.run("INSERT OR IGNORE INTO clientes (nombre, apellido, email, telefono) VALUES (?, ?, ?, ?)", 
    ['María', 'González', 'maria@example.com', '0987654321']);
  console.log('Clientes de prueba insertados');

  // Insertar empleados de prueba
  db.run("INSERT OR IGNORE INTO empleados (nombre, apellido, email, especialidad) VALUES (?, ?, ?, ?)", 
    ['Carlos', 'López', 'carlos@example.com', 'Peluquero Senior']);
  db.run("INSERT OR IGNORE INTO empleados (nombre, apellido, email, especialidad) VALUES (?, ?, ?, ?)", 
    ['Ana', 'Martínez', 'ana@example.com', 'Estilista']);
  console.log('Empleados de prueba insertados');

  // Insertar turnos de prueba
  const now = new Date();
  db.run("INSERT OR IGNORE INTO turnos (cliente_id, empleado_id, servicio_id, fecha_hora, estado) VALUES (?, ?, ?, ?, ?)", 
    [1, 1, 1, new Date(now.getFullYear(), now.getMonth(), now.getDate() - 5).toISOString(), 'completado']);
  db.run("INSERT OR IGNORE INTO turnos (cliente_id, empleado_id, servicio_id, fecha_hora, estado) VALUES (?, ?, ?, ?, ?)", 
    [2, 2, 2, new Date(now.getFullYear(), now.getMonth(), now.getDate() - 3).toISOString(), 'completado']);
  db.run("INSERT OR IGNORE INTO turnos (cliente_id, empleado_id, servicio_id, fecha_hora, estado) VALUES (?, ?, ?, ?, ?)", 
    [1, 1, 3, new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).toISOString(), 'confirmado']);
  db.run("INSERT OR IGNORE INTO turnos (cliente_id, empleado_id, servicio_id, fecha_hora, estado) VALUES (?, ?, ?, ?, ?)", 
    [2, 2, 1, new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toISOString(), 'pendiente']);
  console.log('Turnos de prueba insertados');

  // Cerrar la base de datos después de completar todas las operaciones
  setTimeout(() => {
    db.close((err) => {
      if (err) {
        console.error('Error cerrando la base de datos:', err);
      } else {
        console.log('Base de datos cerrada correctamente');
      }
    });
  }, 2000); // Esperar 2 segundos para que todas las operaciones se completen
});