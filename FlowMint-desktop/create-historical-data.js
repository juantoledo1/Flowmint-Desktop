const { prisma } = require('./prisma/prisma.service');

async function createHistoricalData() {
  try {
    console.log('Creando datos históricos para mejorar la visualización...');
    
    // Obtener los IDs de los servicios, clientes y empleados existentes
    const servicios = await prisma.servicio.findMany();
    const clientes = await prisma.cliente.findMany();
    const empleados = await prisma.empleado.findMany();
    
    if (servicios.length === 0 || clientes.length === 0 || empleados.length === 0) {
      console.log('No se encontraron servicios, clientes o empleados existentes');
      return;
    }
    
    // Crear turnos históricos para diferentes meses
    const historicalDates = [
      // Enero 2026
      new Date(2026, 0, 15), // 15 de enero
      new Date(2026, 0, 20), // 20 de enero
      
      // Diciembre 2025
      new Date(2025, 11, 10), // 10 de diciembre
      new Date(2025, 11, 20), // 20 de diciembre
      new Date(2025, 11, 25), // 25 de diciembre
      
      // Noviembre 2025
      new Date(2025, 10, 5),  // 5 de noviembre
      new Date(2025, 10, 15), // 15 de noviembre
      new Date(2025, 10, 25), // 25 de noviembre
      
      // Octubre 2025
      new Date(2025, 9, 10),  // 10 de octubre
      new Date(2025, 9, 20),  // 20 de octubre
      
      // Septiembre 2025
      new Date(2025, 8, 15),  // 15 de septiembre
      new Date(2025, 8, 25),  // 25 de septiembre
    ];
    
    // Crear turnos para cada fecha histórica
    for (const fecha of historicalDates) {
      // Seleccionar aleatoriamente un cliente, empleado y servicio
      const cliente = clientes[Math.floor(Math.random() * clientes.length)];
      const empleado = empleados[Math.floor(Math.random() * empleados.length)];
      const servicio = servicios[Math.floor(Math.random() * servicios.length)];
      
      // Determinar estado aleatorio (mayormente completado o confirmado)
      const estados = ['completado', 'confirmado', 'pendiente'];
      const estado = estados[Math.floor(Math.random() * estados.length)];
      
      await prisma.turno.create({
        data: {
          fecha_hora: fecha,
          estado: estado,
          cliente_id: cliente.cliente_id,
          empleado_id: empleado.empleado_id,
          servicio_id: servicio.servicio_id
        }
      });
      
      console.log(`✓ Turno creado: ${fecha.toISOString().split('T')[0]}, Cliente: ${cliente.nombre}, Empleado: ${empleado.nombre}, Servicio: ${servicio.nombre}, Estado: ${estado}`);
    }
    
    console.log('\n✓ Datos históricos creados exitosamente!');
    console.log(`✓ Se crearon ${historicalDates.length} turnos históricos adicionales`);
    
  } catch (error) {
    console.error('Error al crear datos históricos:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

// Inicializar Prisma y luego crear los datos históricos
const { initializePrisma } = require('./prisma/prisma.service');

initializePrisma()
  .then(() => {
    console.log('Prisma inicializado correctamente');
    return createHistoricalData();
  })
  .catch(error => {
    console.error('Error al inicializar Prisma:', error.message);
  });