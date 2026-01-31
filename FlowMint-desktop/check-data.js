const Database = require('better-sqlite3');
const path = require('path');
const os = require('os');

// Ruta de la base de datos en el directorio userData
const dbPath = path.join(os.homedir(), '.config', 'flowmint-desktop', 'flowmint.db');

try {
  console.log('Verificando datos en la base de datos SQLite...');
  console.log('Ruta de la base de datos:', dbPath);
  
  const db = new Database(dbPath);
  
  // Verificar si existen las tablas
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table';").all();
  console.log('Tablas en la base de datos:', tables.map(t => t.name));
  
  // Contar registros en las tablas si existen
  if (tables.some(t => t.name === 'turnos')) {
    const turnosCount = db.prepare('SELECT COUNT(*) as count FROM turnos').get();
    console.log(`Total de turnos: ${turnosCount.count}`);
    
    // Contar turnos confirmados
    const turnosConfirmados = db.prepare('SELECT COUNT(*) as count FROM turnos WHERE estado = ?').get(['confirmado']);
    console.log(`Turnos confirmados: ${turnosConfirmados.count}`);
    
    // Contar turnos completados
    const turnosCompletados = db.prepare('SELECT COUNT(*) as count FROM turnos WHERE estado = ?').get(['completado']);
    console.log(`Turnos completados: ${turnosCompletados.count}`);
    
    // Mostrar algunos turnos de ejemplo
    const sampleTurnos = db.prepare(`
      SELECT t.*, c.nombre as cliente_nombre, c.apellido as cliente_apellido, 
             e.nombre as empleado_nombre, e.apellido as empleado_apellido,
             s.nombre as servicio_nombre, s.precio as servicio_precio
      FROM turnos t
      LEFT JOIN clientes c ON t.cliente_id = c.id
      LEFT JOIN empleados e ON t.empleado_id = e.id
      LEFT JOIN servicios s ON t.servicio_id = s.id
      LIMIT 5
    `).all();
    
    console.log('\nEjemplos de turnos:');
    sampleTurnos.forEach((turno, index) => {
      console.log(`${index + 1}. Fecha: ${turno.fecha_hora}, Estado: ${turno.estado}, Precio servicio: ${turno.servicio_precio || 'N/A'}, Cliente: ${turno.cliente_nombre || 'N/A'} ${turno.cliente_apellido || 'N/A'}, Empleado: ${turno.empleado_nombre || 'N/A'} ${turno.empleado_apellido || 'N/A'}`);
    });
  } else {
    console.log('La tabla "turnos" no existe en la base de datos');
  }
  
  if (tables.some(t => t.name === 'servicios')) {
    const serviciosCount = db.prepare('SELECT COUNT(*) as count FROM servicios').get();
    console.log(`\nTotal de servicios: ${serviciosCount.count}`);
    
    // Mostrar servicios
    const servicios = db.prepare('SELECT * FROM servicios').all();
    console.log('Servicios:');
    servicios.forEach(serv => {
      console.log(`- ${serv.nombre}: $${serv.precio} (${serv.descripcion || 'Sin descripción'})`);
    });
  }
  
  db.close();
} catch (error) {
  console.error('Error al leer la base de datos:', error.message);
}