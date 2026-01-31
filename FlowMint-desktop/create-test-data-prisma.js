const { prisma } = require('./prisma/prisma.service');
const crypto = require('crypto');

async function createTestDataWithPrisma() {
  try {
    console.log('Creando datos de prueba usando Prisma...');
    
    // Crear algunos servicios
    const servicio1 = await prisma.servicio.upsert({
      where: { servicio_id: 1 },
      update: {},
      create: {
        nombre: 'Corte de Cabello',
        descripcion: 'Corte de cabello profesional',
        precio: 25.00,
        duracion: 30
      }
    });
    
    const servicio2 = await prisma.servicio.upsert({
      where: { servicio_id: 2 },
      update: {},
      create: {
        nombre: 'Peinado',
        descripcion: 'Peinado para ocasiones especiales',
        precio: 35.00,
        duracion: 45
      }
    });
    
    const servicio3 = await prisma.servicio.upsert({
      where: { servicio_id: 3 },
      update: {},
      create: {
        nombre: 'Barba',
        descripcion: 'Afeitado y arreglo de barba',
        precio: 15.00,
        duracion: 20
      }
    });
    
    console.log('✓ Servicios creados con Prisma');
    
    // Crear algunos clientes
    const cliente1 = await prisma.cliente.upsert({
      where: { cliente_id: 1 },
      update: {},
      create: {
        nombre: 'Juan',
        apellido: 'Pérez',
        email: 'juan@example.com',
        telefono: '1234567890'
      }
    });
    
    const cliente2 = await prisma.cliente.upsert({
      where: { cliente_id: 2 },
      update: {},
      create: {
        nombre: 'María',
        apellido: 'González',
        email: 'maria@example.com',
        telefono: '0987654321'
      }
    });
    
    console.log('✓ Clientes creados con Prisma');
    
    // Crear algunos empleados
    const empleado1 = await prisma.empleado.upsert({
      where: { empleado_id: 1 },
      update: {},
      create: {
        nombre: 'Carlos',
        apellido: 'López',
        puesto: 'Peluquero Senior'
      }
    });
    
    const empleado2 = await prisma.empleado.upsert({
      where: { empleado_id: 2 },
      update: {},
      create: {
        nombre: 'Ana',
        apellido: 'Martínez',
        puesto: 'Estilista'
      }
    });
    
    console.log('✓ Empleados creados con Prisma');
    
    // Crear algunos turnos
    const now = new Date();
    
    const turno1 = await prisma.turno.create({
      data: {
        fecha_hora: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 5),
        estado: 'completado',
        cliente_id: cliente1.cliente_id,
        empleado_id: empleado1.empleado_id,
        servicio_id: servicio1.servicio_id
      }
    });
    
    const turno2 = await prisma.turno.create({
      data: {
        fecha_hora: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 3),
        estado: 'completado',
        cliente_id: cliente2.cliente_id,
        empleado_id: empleado2.empleado_id,
        servicio_id: servicio2.servicio_id
      }
    });
    
    const turno3 = await prisma.turno.create({
      data: {
        fecha_hora: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1),
        estado: 'confirmado',
        cliente_id: cliente1.cliente_id,
        empleado_id: empleado1.empleado_id,
        servicio_id: servicio3.servicio_id
      }
    });
    
    const turno4 = await prisma.turno.create({
      data: {
        fecha_hora: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
        estado: 'pendiente',
        cliente_id: cliente2.cliente_id,
        empleado_id: empleado2.empleado_id,
        servicio_id: servicio1.servicio_id
      }
    });
    
    console.log('✓ Turnos creados con Prisma');
    
    console.log('\nDatos de prueba creados exitosamente usando Prisma!');
    console.log('- 3 servicios: Corte de Cabello ($25), Peinado ($35), Barba ($15)');
    console.log('- 2 clientes: Juan Pérez, María González');
    console.log('- 2 empleados: Carlos López, Ana Martínez');
    console.log('- 4 turnos: 2 completados, 1 confirmado, 1 pendiente');
    
  } catch (error) {
    console.error('Error al crear datos de prueba con Prisma:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

// Inicializar Prisma y luego crear los datos
const { initializePrisma } = require('./prisma/prisma.service');

initializePrisma()
  .then(() => {
    console.log('Prisma inicializado correctamente');
    return createTestDataWithPrisma();
  })
  .catch(error => {
    console.error('Error al inicializar Prisma:', error.message);
  });