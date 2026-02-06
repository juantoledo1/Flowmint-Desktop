class EmployeesService {
  constructor(prisma) {
    this.prisma = prisma;
  }

  // Validación de datos de empleado
  validateEmployeeData(employeeData, isUpdate = false) {
    const errors = [];

    // Validación de campos requeridos para creación
    if (!isUpdate) {
      if (!employeeData.nombre || typeof employeeData.nombre !== 'string' || employeeData.nombre.trim().length === 0) {
        errors.push('Nombre es requerido y debe ser una cadena válida');
      }
      if (!employeeData.apellido || typeof employeeData.apellido !== 'string' || employeeData.apellido.trim().length === 0) {
        errors.push('Apellido es requerido y debe ser una cadena válida');
      }
    }

    // Validación de campos
    if (employeeData.nombre && (typeof employeeData.nombre !== 'string' || employeeData.nombre.length > 100)) {
      errors.push('Nombre debe ser una cadena de máximo 100 caracteres');
    }

    if (employeeData.apellido && (typeof employeeData.apellido !== 'string' || employeeData.apellido.length > 100)) {
      errors.push('Apellido debe ser una cadena de máximo 100 caracteres');
    }

    if (employeeData.puesto && (typeof employeeData.puesto !== 'string' || employeeData.puesto.length > 100)) {
      errors.push('Puesto debe ser una cadena de máximo 100 caracteres');
    }

    if (errors.length > 0) {
      throw new Error(`Errores de validación: ${errors.join(', ')}`);
    }

    return true;
  }

  async getAll(usuarioActual = null) {
    // Si es un empleado, puede ver todos los empleados
    // Si es un cliente, no puede ver la lista de empleados
    if (usuarioActual && usuarioActual.rol === 'Cliente') {
      throw new Error('No autorizado: Los clientes no pueden ver la lista de empleados');
    }
    
    return this.prisma.empleado.findMany({
      orderBy: {
        nombre: 'asc'
      }
    });
  }

  async getById(id, usuarioActual = null) {
    // Si es un cliente, no puede ver perfiles de empleados
    if (usuarioActual && usuarioActual.rol === 'Cliente') {
      throw new Error('No autorizado: Los clientes no pueden ver perfiles de empleados');
    }
    
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('ID de empleado inválido');
    }

    return this.prisma.empleado.findUnique({
      where: { empleado_id: id }
    });
  }

  async create(employeeData, usuarioActual = null) {
    // Verificar si el usuario actual tiene permiso para crear empleados
    if (usuarioActual && !['Administrador'].includes(usuarioActual.rol)) {
      throw new Error('No autorizado: Solo los administradores pueden crear empleados');
    }
    
    this.validateEmployeeData(employeeData);

    const { nombre, apellido, puesto } = employeeData;

    return this.prisma.empleado.create({
      data: {
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        puesto: puesto ? puesto.trim() : null
      }
    });
  }

  async update(id, employeeData, usuarioActual = null) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('ID de empleado inválido');
    }

    // Verificar si el usuario actual tiene permiso para actualizar empleados
    if (usuarioActual && !['Administrador'].includes(usuarioActual.rol)) {
      throw new Error('No autorizado: Solo los administradores pueden actualizar empleados');
    }

    this.validateEmployeeData(employeeData, true);

    const { nombre, apellido, puesto } = employeeData;

    // Verificar si el empleado existe
    const existingEmployee = await this.prisma.empleado.findUnique({
      where: { empleado_id: id }
    });

    if (!existingEmployee) {
      throw new Error('Empleado no encontrado');
    }

    return this.prisma.empleado.update({
      where: { empleado_id: id },
      data: {
        nombre: nombre ? nombre.trim() : undefined,
        apellido: apellido ? apellido.trim() : undefined,
        puesto: puesto ? puesto.trim() : undefined
      }
    });
  }

  async delete(id, usuarioActual = null) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('ID de empleado inválido');
    }

    // Verificar si el usuario actual tiene permiso para eliminar empleados
    if (usuarioActual && !['Administrador'].includes(usuarioActual.rol)) {
      throw new Error('No autorizado: Solo los administradores pueden eliminar empleados');
    }

    // Verificar si el empleado existe
    const existingEmployee = await this.prisma.empleado.findUnique({
      where: { empleado_id: id }
    });

    if (!existingEmployee) {
      throw new Error('Empleado no encontrado');
    }

    // Verificar si tiene turnos asociados
    const employeeTurnos = await this.prisma.turno.count({
      where: { empleado_id: id }
    });

    if (employeeTurnos > 0) {
      throw new Error('No se puede eliminar un empleado que tiene turnos asociados');
    }

    return this.prisma.empleado.delete({
      where: { empleado_id: id }
    });
  }
}

module.exports = EmployeesService;