const Database = require('better-sqlite3');
const path = require('path');
const os = require('os');

// Ruta de la base de datos en el directorio userData
const dbPath = path.join(os.homedir(), '.config', 'flowmint-desktop', 'flowmint.db');

try {
  console.log('Verificando datos en la base de datos SQLite...');
  console.log('Ruta de la base de datos:', dbPath);
  
  const db = new Database(dbPath);
  
  // Verificar si existen las tablas en español
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table';").all();
  console.log('Tablas en la base de datos:', tables.map(t => t.name));
  
  // Si existen tablas en español, insertar datos de prueba
  if (tables.some(t => t.name === 'turnos')) {
    console.log('✓ Se encontró la tabla "turnos" en español');
    
    // Verificar si hay servicios
    const serviciosCount = db.prepare('SELECT COUNT(*) as count FROM servicios').get();
    console.log(`Total de servicios existentes: ${serviciosCount.count}`);
    
    if (serviciosCount.count === 0) {
      // Insertar servicios de prueba
      db.prepare('INSERT OR IGNORE INTO servicios (nombre, descripcion, duracion, precio) VALUES (?, ?, ?, ?)').run('Corte de Cabello', 'Corte de cabello profesional', 30, 25.00);
      db.prepare('INSERT OR IGNORE INTO servicios (nombre, descripcion, duracion, precio) VALUES (?, ?, ?, ?)').run('Peinado', 'Peinado para ocasiones especiales', 45, 35.00);
      db.prepare('INSERT OR IGNORE INTO servicios (nombre, descripcion, duracion, precio) VALUES (?, ?, ?, ?)').run('Barba', 'Afeitado y arreglo de barba', 20, 15.00);
      console.log('✓ Servicios de prueba insertados');
    }
    
    // Verificar si hay clientes
    const clientesCount = db.prepare('SELECT COUNT(*) as count FROM clientes').get();
    console.log(`Total de clientes existentes: ${clientesCount.count}`);
    
    if (clientesCount.count === 0) {
      // Insertar clientes de prueba
      db.prepare('INSERT OR IGNORE INTO clientes (nombre, apellido, email, telefono) VALUES (?, ?, ?, ?)').run('Juan', 'Pérez', 'juan@example.com', '1234567890');
      db.prepare('INSERT OR IGNORE INTO clientes (nombre, apellido, email, telefono) VALUES (?, ?, ?, ?)').run('María', 'González', 'maria@example.com', '0987654321');
      console.log('✓ Clientes de prueba insertados');
    }
    
    // Verificar si hay empleados
    const empleadosCount = db.prepare('SELECT COUNT(*) as count FROM empleados').get();
    console.log(`Total de empleados existentes: ${empleadosCount.count}`);
    
    if (empleadosCount.count === 0) {
      // Insertar empleados de prueba
      db.prepare('INSERT OR IGNORE INTO empleados (nombre, apellido, especialidad) VALUES (?, ?, ?)').run('Carlos', 'López', 'Peluquero Senior');
      db.prepare('INSERT OR IGNORE INTO empleados (nombre, apellido, especialidad) VALUES (?, ?, ?)').run('Ana', 'Martínez', 'Estilista');
      console.log('✓ Empleados de prueba insertados');
    }
    
    // Verificar si hay turnos
    const turnosCount = db.prepare('SELECT COUNT(*) as count FROM turnos').get();
    console.log(`Total de turnos existentes: ${turnosCount.count}`);
    
    if (turnosCount.count === 0) {
      // Insertar turnos de prueba
      const now = new Date();
      const servicios = db.prepare('SELECT id FROM servicios').all();
      const clientes = db.prepare('SELECT id FROM clientes').all();
      const empleados = db.prepare('SELECT id FROM empleados').all();
      
      if (servicios.length > 0 && clientes.length > 0 && empleados.length > 0) {
        // Insertar turnos con diferentes estados
        db.prepare('INSERT INTO turnos (cliente_id, empleado_id, servicio_id, fecha_hora, estado) VALUES (?, ?, ?, ?, ?)').run(
          clientes[0].id, empleados[0].id, servicios[0].id, 
          new Date(now.getFullYear(), now.getMonth(), now.getDate() - 5).toISOString(), 
          'completado'
        );
        
        db.prepare('INSERT INTO turnos (cliente_id, empleado_id, servicio_id, fecha_hora, estado) VALUES (?, ?, ?, ?, ?)').run(
          clientes[1].id, empleados[1].id, servicios[1].id, 
          new Date(now.getFullYear(), now.getMonth(), now.getDate() - 3).toISOString(), 
          'completado'
        );
        
        db.prepare('INSERT INTO turnos (cliente_id, empleado_id, servicio_id, fecha_hora, estado) VALUES (?, ?, ?, ?, ?)').run(
          clientes[0].id, empleados[0].id, servicios[2].id, 
          new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).toISOString(), 
          'confirmado'
        );
        
        db.prepare('INSERT INTO turnos (cliente_id, empleado_id, servicio_id, fecha_hora, estado) VALUES (?, ?, ?, ?, ?)').run(
          clientes[1].id, empleados[1].id, servicios[0].id, 
          new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toISOString(), 
          'pendiente'
        );
        
        console.log('✓ Turnos de prueba insertados');
      }
    }
    
    // Mostrar algunos turnos de ejemplo
    const sampleTurnos = db.prepare(`
      SELECT t.*, c.nombre as cliente_nombre, c.apellido as cliente_apellido, 
             e.nombre as empleado_nombre, e.apellido as empleado_apellido,
             s.nombre as servicio_nombre, s.precio as servicio_precio
      FROM turnos t
      LEFT JOIN clientes c ON t.cliente_id = c.id
      LEFT JOIN empleados e ON t.empleado_id = e.id
      LEFT JOIN servicios s ON t.servicio_id = s.id
      LIMIT 10
    `).all();
    
    console.log('\nEjemplos de turnos:');
    sampleTurnos.forEach((turno, index) => {
      console.log(`${index + 1}. Fecha: ${turno.fecha_hora}, Estado: ${turno.estado}, Precio servicio: ${turno.servicio_precio || 'N/A'}, Cliente: ${turno.cliente_nombre || 'N/A'} ${turno.cliente_apellido || 'N/A'}, Empleado: ${turno.empleado_nombre || 'N/A'} ${turno.empleado_apellido || 'N/A'}`);
    });
  } else {
    console.log('✗ No se encontró la tabla "turnos" en español');
    console.log('Las tablas en la base de datos son:', tables.map(t => t.name));
  }
  
  db.close();
} catch (error) {
  console.error('Error al leer/escribir la base de datos:', error.message);
}