class ServicesService {
  constructor(prisma) {
    this.prisma = prisma;
  }

  // Validación de datos de servicio
  validateServiceData(serviceData, isUpdate = false) {
    const errors = [];
    
    // Validación de campos requeridos para creación
    if (!isUpdate) {
      if (!serviceData.nombre || typeof serviceData.nombre !== 'string' || serviceData.nombre.trim().length === 0) {
        errors.push('Nombre es requerido y debe ser una cadena válida');
      }
      if (serviceData.precio === undefined || serviceData.precio === null || typeof serviceData.precio !== 'number' || serviceData.precio < 0) {
        errors.push('Precio es requerido y debe ser un número no negativo');
      }
      if (serviceData.duracion === undefined || serviceData.duracion === null || typeof serviceData.duracion !== 'number' || serviceData.duracion <= 0) {
        errors.push('Duración es requerida y debe ser un número positivo');
      }
    }
    
    // Validación de campos
    if (serviceData.nombre && (typeof serviceData.nombre !== 'string' || serviceData.nombre.length > 100)) {
      errors.push('Nombre debe ser una cadena de máximo 100 caracteres');
    }
    
    if (serviceData.descripcion && (typeof serviceData.descripcion !== 'string' || serviceData.descripcion.length > 500)) {
      errors.push('Descripción debe ser una cadena de máximo 500 caracteres');
    }
    
    if (serviceData.precio !== undefined && (typeof serviceData.precio !== 'number' || serviceData.precio < 0)) {
      errors.push('Precio debe ser un número no negativo');
    }
    
    if (serviceData.duracion !== undefined && (typeof serviceData.duracion !== 'number' || serviceData.duracion <= 0)) {
      errors.push('Duración debe ser un número positivo');
    }
    
    if (errors.length > 0) {
      throw new Error(`Errores de validación: ${errors.join(', ')}`);
    }
    
    return true;
  }

  async getAll() {
    return this.prisma.servicio.findMany({
      orderBy: {
        nombre: 'asc'
      }
    });
  }

  async getById(id) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('ID de servicio inválido');
    }
    
    return this.prisma.servicio.findUnique({
      where: { servicio_id: id }
    });
  }

  async create(serviceData) {
    this.validateServiceData(serviceData);
    
    const { nombre, descripcion, precio, duracion } = serviceData;

    return this.prisma.servicio.create({
      data: {
        nombre: nombre.trim(),
        descripcion: descripcion ? descripcion.trim() : null,
        precio,
        duracion
      }
    });
  }

  async update(id, serviceData) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('ID de servicio inválido');
    }
    
    this.validateServiceData(serviceData, true);
    
    const { nombre, descripcion, precio, duracion } = serviceData;

    // Verificar si el servicio existe
    const existingService = await this.prisma.servicio.findUnique({
      where: { servicio_id: id }
    });
    
    if (!existingService) {
      throw new Error('Servicio no encontrado');
    }

    return this.prisma.servicio.update({
      where: { servicio_id: id },
      data: {
        nombre: nombre ? nombre.trim() : undefined,
        descripcion: descripcion ? descripcion.trim() : undefined,
        precio: precio !== undefined ? precio : undefined,
        duracion: duracion !== undefined ? duracion : undefined
      }
    });
  }

  async delete(id) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('ID de servicio inválido');
    }
    
    // Verificar si el servicio existe
    const existingService = await this.prisma.servicio.findUnique({
      where: { servicio_id: id }
    });
    
    if (!existingService) {
      throw new Error('Servicio no encontrado');
    }
    
    // Verificar si tiene turnos asociados
    const serviceTurnos = await this.prisma.turno.count({
      where: { servicio_id: id }
    });
    
    if (serviceTurnos > 0) {
      throw new Error('No se puede eliminar un servicio que tiene turnos asociados');
    }

    return this.prisma.servicio.delete({
      where: { servicio_id: id }
    });
  }
}

module.exports = ServicesService;