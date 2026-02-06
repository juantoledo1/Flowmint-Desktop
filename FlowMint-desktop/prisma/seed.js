#!/usr/bin/env node

const { PrismaClient } = require('@prisma/client');
const path = require('path');
const crypto = require('crypto');

async function seedDatabase() {
  const dbPath = path.resolve('./flowmint.db');
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: `file:${dbPath}`,
      },
    },
  });

  try {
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

    // Crear algunos servicios de ejemplo
    const serviciosEjemplo = [
      { nombre: 'Corte de Cabello', descripcion: 'Corte de cabello completo', duracion: 30, precio: 15.00 },
      { nombre: 'Coloración', descripcion: 'Aplicación de color', duracion: 90, precio: 45.00 },
      { nombre: 'Arreglo de Barba', descripcion: 'Recorte y arreglo de barba', duracion: 20, precio: 10.00 },
      { nombre: 'Masaje Capilar', descripcion: 'Relajante masaje capilar', duracion: 45, precio: 20.00 }
    ];

    for (const servicio of serviciosEjemplo) {
      await prisma.servicio.upsert({
        where: { nombre: servicio.nombre },
        update: {},
        create: servicio,
      });
    }

    console.log('✓ Servicios de ejemplo creados');

    // Crear algunos empleados de ejemplo
    const empleadosEjemplo = [
      { nombre: 'Juan', apellido: 'Pérez', puesto: 'Estilista Senior' },
      { nombre: 'María', apellido: 'González', puesto: 'Colorista' },
      { nombre: 'Carlos', apellido: 'Rodríguez', puesto: 'Barbero' }
    ];

    for (const empleado of empleadosEjemplo) {
      await prisma.empleado.upsert({
        where: { nombre: empleado.nombre, apellido: empleado.apellido },
        update: {},
        create: empleado,
      });
    }

    console.log('✓ Empleados de ejemplo creados');

    // Crear algunos clientes de ejemplo
    const clientesEjemplo = [
      { nombre: 'Ana', apellido: 'Martínez', email: 'ana.martinez@flowmint.local', telefono: '123-456-7890' },
      { nombre: 'Pedro', apellido: 'López', email: 'pedro.lopez@flowmint.local', telefono: '098-765-4321' },
      { nombre: 'Laura', apellido: 'Fernández', email: 'laura.fernandez@flowmint.local', telefono: '555-123-4567' }
    ];

    for (const cliente of clientesEjemplo) {
      await prisma.cliente.upsert({
        where: { email: cliente.email },
        update: {},
        create: cliente,
      });
    }

    console.log('✓ Clientes de ejemplo creados');

  } catch (error) {
    console.error('Error al inicializar la base de datos:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

seedDatabase()
  .then(() => {
    console.log('\n✓ Base de datos inicializada correctamente');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });