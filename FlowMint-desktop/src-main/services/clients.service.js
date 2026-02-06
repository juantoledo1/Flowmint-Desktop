class ClientsService {
  constructor(prisma) {
    this.prisma = prisma;
  }

  // Validación de datos de cliente
  validateClientData(clientData, isUpdate = false) {
    const errors = [];

    // Validación de campos requeridos para creación
    if (!isUpdate) {
      if (!clientData.nombre || typeof clientData.nombre !== 'string' || clientData.nombre.trim().length === 0) {
        errors.push('Nombre es requerido y debe ser una cadena válida');
      }
      if (!clientData.apellido || typeof clientData.apellido !== 'string' || clientData.apellido.trim().length === 0) {
        errors.push('Apellido es requerido y debe ser una cadena válida');
      }
    }

    // Validación de campos
    if (clientData.nombre && (typeof clientData.nombre !== 'string' || clientData.nombre.length > 100)) {
      errors.push('Nombre debe ser una cadena de máximo 100 caracteres');
    }

    if (clientData.apellido && (typeof clientData.apellido !== 'string' || clientData.apellido.length > 100)) {
      errors.push('Apellido debe ser una cadena de máximo 100 caracteres');
    }

    if (clientData.telefono && (typeof clientData.telefono !== 'string' || clientData.telefono.length > 20)) {
      errors.push('Teléfono debe ser una cadena de máximo 20 caracteres');
    }

    if (clientData.email) {
      if (typeof clientData.email !== 'string') {
        errors.push('Email debe ser una cadena de texto');
      } else if (clientData.email.length > 100) {
        errors.push('Email debe tener máximo 100 caracteres');
      } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(clientData.email)) {
          errors.push('Email inválido');
        }
      }
    }

    if (errors.length > 0) {
      throw new Error(`Errores de validación: ${errors.join(', ')}`);
    }

    return true;
  }

  async getAll(usuarioActual = null) {
    // Si es un empleado, puede ver todos los clientes
    // Si es un cliente, solo puede ver su propio perfil
    if (usuarioActual && usuarioActual.rol === 'Cliente') {
      throw new Error('No autorizado: Los clientes no pueden ver la lista de clientes');
    }
    
    return this.prisma.cliente.findMany({
      include: {
        turnos: true
      },
      orderBy: {
        nombre: 'asc'
      }
    });
  }

  async getById(id, usuarioActual = null) {
    // Si es un cliente, solo puede ver su propio perfil
    if (usuarioActual && usuarioActual.rol === 'Cliente') {
      // Aquí necesitamos una forma de asociar al cliente con el usuario
      // Suponiendo que hay un campo cliente_id en la tabla de usuarios o una relación
      throw new Error('No autorizado: Los clientes no pueden ver perfiles de otros clientes');
    }
    
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('ID de cliente inválido');
    }

    return this.prisma.cliente.findUnique({
      where: { cliente_id: id },
      include: {
        turnos: true
      }
    });
  }

  async create(clientData, usuarioActual = null) {
    // Verificar si el usuario actual tiene permiso para crear clientes
    if (usuarioActual && !['Administrador', 'Empleado'].includes(usuarioActual.rol)) {
      throw new Error('No autorizado: No tienes permiso para crear clientes');
    }
    
    this.validateClientData(clientData);

    const { nombre, apellido, email, telefono } = clientData;

    // Verificar si el email ya existe (si se proporciona)
    if (email) {
      const existingClient = await this.prisma.cliente.findUnique({
        where: { email: email.toLowerCase().trim() }
      });

      if (existingClient) {
        throw new Error('Ya existe un cliente con este email');
      }
    }

    return this.prisma.cliente.create({
      data: {
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        email: email ? email.toLowerCase().trim() : null,
        telefono: telefono ? telefono.trim() : null
      }
    });
  }

  async update(id, clientData, usuarioActual = null) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('ID de cliente inválido');
    }

    // Verificar si el usuario actual tiene permiso para actualizar clientes
    if (usuarioActual && !['Administrador', 'Empleado'].includes(usuarioActual.rol)) {
      throw new Error('No autorizado: No tienes permiso para actualizar clientes');
    }

    this.validateClientData(clientData, true);

    const { nombre, apellido, email, telefono } = clientData;

    // Verificar si el cliente existe
    const existingClient = await this.prisma.cliente.findUnique({
      where: { cliente_id: id }
    });

    if (!existingClient) {
      throw new Error('Cliente no encontrado');
    }

    // Verificar si el nuevo email ya está en uso por otro cliente
    if (email && email !== existingClient.email) {
      const emailExists = await this.prisma.cliente.findUnique({
        where: { email: email.toLowerCase().trim() }
      });

      if (emailExists) {
        throw new Error('Ya existe un cliente con este email');
      }
    }

    return this.prisma.cliente.update({
      where: { cliente_id: id },
      data: {
        nombre: nombre ? nombre.trim() : undefined,
        apellido: apellido ? apellido.trim() : undefined,
        email: email ? email.toLowerCase().trim() : undefined,
        telefono: telefono ? telefono.trim() : undefined
      }
    });
  }

  async delete(id, usuarioActual = null) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('ID de cliente inválido');
    }

    // Verificar si el usuario actual tiene permiso para eliminar clientes
    if (usuarioActual && !['Administrador'].includes(usuarioActual.rol)) {
      throw new Error('No autorizado: Solo los administradores pueden eliminar clientes');
    }

    // Verificar si el cliente existe
    const existingClient = await this.prisma.cliente.findUnique({
      where: { cliente_id: id }
    });

    if (!existingClient) {
      throw new Error('Cliente no encontrado');
    }

    // Verificar si tiene turnos asociados
    const clientTurnos = await this.prisma.turno.count({
      where: { cliente_id: id }
    });

    if (clientTurnos > 0) {
      throw new Error('No se puede eliminar un cliente que tiene turnos asociados');
    }

    return this.prisma.cliente.delete({
      where: { cliente_id: id }
    });
  }
}

module.exports = ClientsService;