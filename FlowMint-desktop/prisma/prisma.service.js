// prisma/prisma.service.js
const { PrismaClient } = require('@prisma/client');
const path = require('path');
const { app } = require('electron');
const crypto = require('crypto');

// Determine database path
let dbPath;
if (app) {
  // Use app.getPath('userData') for production in Electron
  dbPath = path.join(app.getPath('userData'), 'flowmint.db');
} else {
  // Fallback for development outside Electron context, or for tests
  dbPath = path.resolve(__dirname, 'dev.db');
}

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL || `file:${dbPath}`,
    },
  },
});

async function initializePrisma() {
  try {
    await prisma.$connect();
    console.log('Conexión a la base de datos establecida');

    // Asegurarse de que existan los roles predeterminados
    await ensureDefaultRoles(prisma);

    // Asegurarse de que exista un usuario administrador
    await ensureAdminUser(prisma);

  } catch (error) {
    console.error('Error al conectar con la base de datos:', error);
    throw error;
  }
}

async function ensureDefaultRoles(prismaInstance) {
  const roles = [
    { nombre: 'Administrador' },
    { nombre: 'Empleado' },
    { nombre: 'Cliente' }
  ];

  for (const roleData of roles) {
    const existingRole = await prismaInstance.rol.findFirst({
      where: { nombre: roleData.nombre },
    });

    if (!existingRole) {
      await prismaInstance.rol.create({
        data: {
          nombre: roleData.nombre,
        },
      });
      console.log(`Rol '${roleData.nombre}' creado.`);
    }
  }
}

async function ensureAdminUser(prismaInstance) {
  const adminRole = await prismaInstance.rol.findFirst({
    where: { nombre: 'Administrador' },
  });

  if (adminRole) {
    const existingAdmin = await prismaInstance.usuario.findFirst({
      where: { user: 'admin' }, // Using the correct field name from the new schema
    });

    if (!existingAdmin) {
      const hashedPassword = crypto.createHash('sha256').update('admin123').digest('hex');

      await prismaInstance.usuario.create({
        data: {
          nombre: 'Admin',
          apellido: 'User',
          user: 'admin', // Using the correct field name from the new schema
          pass: hashedPassword, // Using the correct field name from the new schema
          rol_id: adminRole.id, // Using the correct field name from the new schema
          estado: 'A',
        },
      });

      console.log('Usuario administrador predeterminado creado (admin/admin123)');
    }
  }
}

module.exports = {
  prisma,
  initializePrisma,
};