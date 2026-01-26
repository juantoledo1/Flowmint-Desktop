/**
 * database.js - Módulo de manejo de base de datos SQLite para FlowMint Desktop
 * Proporciona funciones auxiliares para operaciones de base de datos
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { app } = require('electron');

class DatabaseManager {
  constructor() {
    this.db = null;
    this.dbPath = path.join(app.getPath('userData'), 'flowmint.db');
  }

  // Inicializar la base de datos
  initialize() {
    this.db = new sqlite3.Database(this.dbPath);
    
    // Definir las tablas
    this.createTables();
    
    return this.db;
  }

  // Crear tablas si no existen
  createTables() {
    this.db.serialize(() => {
      // Tabla de roles
      this.db.run(`CREATE TABLE IF NOT EXISTS roles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT UNIQUE NOT NULL
      )`);

      // Tabla de usuarios
      this.db.run(`CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        rol_id INTEGER,
        FOREIGN KEY (rol_id) REFERENCES roles (id)
      )`);

      // Tabla de clientes
      this.db.run(`CREATE TABLE IF NOT EXISTS clientes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        apellido TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        telefono TEXT,
        direccion TEXT
      )`);

      // Tabla de empleados
      this.db.run(`CREATE TABLE IF NOT EXISTS empleados (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        apellido TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        telefono TEXT,
        especialidad TEXT
      )`);

      // Tabla de servicios
      this.db.run(`CREATE TABLE IF NOT EXISTS servicios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        descripcion TEXT,
        duracion INTEGER, -- duración en minutos
        precio REAL
      )`);

      // Tabla de turnos
      this.db.run(`CREATE TABLE IF NOT EXISTS turnos (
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

      // Insertar roles predeterminados si no existen
      this.insertDefaultRoles();
      
      // Insertar usuario administrador si no existe
      this.insertDefaultAdminUser();
    });
  }

  // Insertar roles predeterminados
  insertDefaultRoles() {
    this.db.get("SELECT COUNT(*) as count FROM roles", [], (err, row) => {
      if (err) {
        console.error('Error checking roles:', err);
      } else if (row.count === 0) {
        const roles = ['administrador', 'empleado', 'cliente'];
        roles.forEach(role => {
          this.db.run("INSERT INTO roles (nombre) VALUES (?)", [role], (err) => {
            if (err) {
              console.error(`Error inserting role ${role}:`, err);
            }
          });
        });
        console.log('Roles predeterminados insertados');
      }
    });
  }

  // Insertar usuario administrador predeterminado
  insertDefaultAdminUser() {
    this.db.get("SELECT COUNT(*) as count FROM usuarios", [], (err, row) => {
      if (err) {
        console.error('Error checking usuarios:', err);
      } else if (row.count === 0) {
        const crypto = require('crypto');
        const hashedPassword = crypto.createHash('sha256').update('admin123').digest('hex');
        
        // Primero obtenemos el ID del rol de administrador
        this.db.get("SELECT id FROM roles WHERE nombre = ?", ['administrador'], (err, roleRow) => {
          if (err) {
            console.error('Error getting admin role:', err);
            return;
          }
          
          if (roleRow) {
            this.db.run(
              "INSERT INTO usuarios (username, password, rol_id) VALUES (?, ?, ?)",
              ['admin', hashedPassword, roleRow.id],
              (err) => {
                if (err) {
                  console.error('Error inserting admin user:', err);
                } else {
                  console.log('Usuario administrador predeterminado creado (admin/admin123)');
                }
              }
            );
          }
        });
      }
    });
  }

  // Método para ejecutar consultas SQL
  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ lastID: this.lastID, changes: this.changes });
        }
      });
    });
  }

  // Método para obtener una fila
  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  // Método para obtener todas las filas
  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  // Cerrar la base de datos
  close() {
    if (this.db) {
      this.db.close();
    }
  }
}

module.exports = DatabaseManager;