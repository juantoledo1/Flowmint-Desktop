const { prisma, initializePrisma } = require('./prisma/prisma.service');
const crypto = require('crypto');

async function createInitialData() {
  try {
    await initializePrisma();
    
    // Crear roles predeterminados
    const roles = [
      { nombre: 'Administrador' },
      { nombre: 'Empleado' },
      { nombre: 'Cliente' }
    ];

    for (const role of roles) {
      await prisma.rol.upsert({
        where: { nombre: role.nombre },
        update: {},
        create: role,
      });
    }

    console.log('✓ Roles creados');

    // Crear usuario administrador
    const adminRole = await prisma.rol.findUnique({
      where: { nombre: 'Administrador' },
    });

    if (adminRole) {
      const hashedPassword = crypto.createHash('sha256').update('admin123').digest('hex');

      await prisma.usuario.upsert({
        where: { user: 'admin' },
        update: {},
        create: {
          nombre: 'Admin',
          apellido: 'Principal',
          user: 'admin',
          pass: hashedPassword,
          rol_id: adminRole.id,
          estado: 'A'
        },
      });

      console.log('✓ Usuario administrador creado (admin/admin123)');
    }

    // Verificar si ya existen servicios antes de crearlos
    const existingServices = await prisma.servicio.count();
    if (existingServices === 0) {
      const serviciosEjemplo = [
        { nombre: 'Corte de Cabello', descripcion: 'Corte de cabello completo', duracion: 30, precio: 15.00 },
        { nombre: 'Coloración', descripcion: 'Aplicación de color', duracion: 90, precio: 45.00 },
        { nombre: 'Arreglo de Barba', descripcion: 'Recorte y arreglo de barba', duracion: 20, precio: 10.00 },
        { nombre: 'Masaje Capilar', descripcion: 'Relajante masaje capilar', duracion: 45, precio: 20.00 }
      ];

      for (const servicio of serviciosEjemplo) {
        await prisma.servicio.create({
          data: servicio,
        });
      }

      console.log('✓ Servicios de ejemplo creados');
    } else {
      console.log('ℹ Servicios ya existen, omitiendo creación');
    }

    // Verificar si ya existen empleados antes de crearlos
    const existingEmployees = await prisma.empleado.count();
    if (existingEmployees === 0) {
      const empleadosEjemplo = [
        { nombre: 'Juan', apellido: 'Pérez', puesto: 'Estilista Senior' },
        { nombre: 'María', apellido: 'González', puesto: 'Colorista' },
        { nombre: 'Carlos', apellido: 'Rodríguez', puesto: 'Barbero' }
      ];

      for (const empleado of empleadosEjemplo) {
        await prisma.empleado.create({
          data: empleado,
        });
      }

      console.log('✓ Empleados de ejemplo creados');
    } else {
      console.log('ℹ Empleados ya existen, omitiendo creación');
    }

    // Verificar si ya existen clientes antes de crearlos
    const existingClients = await prisma.cliente.count();
    if (existingClients === 0) {
      const clientesEjemplo = [
        { nombre: 'Ana', apellido: 'Martínez', email: 'ana.martinez@flowmint.local', telefono: '123-456-7890' },
        { nombre: 'Pedro', apellido: 'López', email: 'pedro.lopez@flowmint.local', telefono: '098-765-4321' },
        { nombre: 'Laura', apellido: 'Fernández', email: 'laura.fernandez@flowmint.local', telefono: '555-123-4567' }
      ];

      for (const cliente of clientesEjemplo) {
        await prisma.cliente.create({
          data: cliente,
        });
      }

      console.log('✓ Clientes de ejemplo creados');
    } else {
      console.log('ℹ Clientes ya existen, omitiendo creación');
    }

    console.log('\n✓ Base de datos inicializada correctamente');
  } catch (error) {
    console.error('Error al inicializar la base de datos:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createInitialData();