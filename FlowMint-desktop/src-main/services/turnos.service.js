class TurnosService {
  constructor(prisma) {
    this.prisma = prisma;
  }

  // Validación de datos de turno
  validateAppointmentData(appointmentData, isUpdate = false) {
    const errors = [];

    // Validación de campos requeridos para creación
    if (!isUpdate) {
      if (!appointmentData.cliente_id || !Number.isInteger(appointmentData.cliente_id) || appointmentData.cliente_id <= 0) {
        errors.push('Cliente ID es requerido y debe ser un número entero positivo');
      }
      if (!appointmentData.empleado_id || !Number.isInteger(appointmentData.empleado_id) || appointmentData.empleado_id <= 0) {
        errors.push('Empleado ID es requerido y debe ser un número entero positivo');
      }
      if (!appointmentData.servicio_id || !Number.isInteger(appointmentData.servicio_id) || appointmentData.servicio_id <= 0) {
        errors.push('Servicio ID es requerido y debe ser un número entero positivo');
      }
      if (!appointmentData.fecha_hora || isNaN(Date.parse(appointmentData.fecha_hora))) {
        errors.push('Fecha y hora es requerida y debe ser una fecha válida');
      }
    }

    // Validación de campos
    if (appointmentData.cliente_id && (!Number.isInteger(appointmentData.cliente_id) || appointmentData.cliente_id <= 0)) {
      errors.push('Cliente ID debe ser un número entero positivo');
    }

    if (appointmentData.empleado_id && (!Number.isInteger(appointmentData.empleado_id) || appointmentData.empleado_id <= 0)) {
      errors.push('Empleado ID debe ser un número entero positivo');
    }

    if (appointmentData.servicio_id && (!Number.isInteger(appointmentData.servicio_id) || appointmentData.servicio_id <= 0)) {
      errors.push('Servicio ID debe ser un número entero positivo');
    }

    if (appointmentData.fecha_hora && isNaN(Date.parse(appointmentData.fecha_hora))) {
      errors.push('Fecha y hora debe ser una fecha válida');
    }

    if (appointmentData.estado && !['pendiente', 'confirmado', 'cancelado', 'completado'].includes(appointmentData.estado)) {
      errors.push('Estado debe ser uno de: pendiente, confirmado, cancelado, completado');
    }

    if (errors.length > 0) {
      throw new Error(`Errores de validación: ${errors.join(', ')}`);
    }

    return true;
  }

  async getAll(usuarioActual = null) {
    // Si es un empleado, solo mostrar turnos asignados a él
    if (usuarioActual && usuarioActual.rol === 'Empleado') {
      return this.prisma.turno.findMany({
        where: {
          empleado_id: usuarioActual.empleado_id // Suponiendo que se almacena el ID del empleado asociado al usuario
        },
        include: {
          cliente: true,
          empleado: true,
          servicio: true
        },
        orderBy: {
          fecha_hora: 'asc'
        }
      });
    }
    
    // Para otros roles, mostrar todos los turnos
    return this.prisma.turno.findMany({
      include: {
        cliente: true,
        empleado: true,
        servicio: true
      },
      orderBy: {
        fecha_hora: 'asc'
      }
    });
  }

  async getById(id, usuarioActual = null) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('ID de turno inválido');
    }

    const turno = await this.prisma.turno.findUnique({
      where: { turno_id: id },
      include: {
        cliente: true,
        empleado: true,
        servicio: true
      }
    });
    
    // Si es un empleado, verificar que el turno sea suyo
    if (usuarioActual && usuarioActual.rol === 'Empleado' && turno.empleado_id !== usuarioActual.empleado_id) {
      throw new Error('No autorizado: No puedes acceder a este turno');
    }
    
    return turno;
  }

  async create(appointmentData, usuarioActual = null) {
    this.validateAppointmentData(appointmentData);

    const { cliente_id, empleado_id, servicio_id, fecha_hora, estado } = appointmentData;

    // Verificar si los IDs relacionados existen
    const cliente = await this.prisma.cliente.findUnique({
      where: { cliente_id: cliente_id }
    });

    if (!cliente) {
      throw new Error('Cliente no encontrado');
    }

    const empleado = await this.prisma.empleado.findUnique({
      where: { empleado_id: empleado_id }
    });

    if (!empleado) {
      throw new Error('Empleado no encontrado');
    }

    const servicio = await this.prisma.servicio.findUnique({
      where: { servicio_id: servicio_id }
    });

    if (!servicio) {
      throw new Error('Servicio no encontrado');
    }

    // Verificar si ya existe un turno para el mismo empleado en la misma fecha/hora
    const existingAppointment = await this.prisma.turno.findFirst({
      where: {
        empleado_id: empleado_id,
        fecha_hora: new Date(fecha_hora)
      }
    });

    if (existingAppointment) {
      throw new Error('Ya existe un turno para este empleado en la fecha y hora especificada');
    }

    // Si el usuario actual es un empleado, verificar que sea él mismo quien se está asignando
    if (usuarioActual && usuarioActual.rol === 'Empleado') {
      // Si el empleado está creando un turno para otro empleado, verificar que sea para sí mismo
      if (empleado_id !== usuarioActual.empleado_id) {
        throw new Error('No autorizado: Solo puedes crear turnos para ti mismo');
      }
    }

    return this.prisma.turno.create({
      data: {
        cliente_id,
        empleado_id,
        servicio_id,
        fecha_hora: new Date(fecha_hora),
        estado: estado || 'pendiente'
      }
    });
  }

  async update(id, appointmentData, usuarioActual = null) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('ID de turno inválido');
    }

    this.validateAppointmentData(appointmentData, true);

    // Verificar si el turno existe
    const existingAppointment = await this.prisma.turno.findUnique({
      where: { turno_id: id }
    });

    if (!existingAppointment) {
      throw new Error('Turno no encontrado');
    }

    // Si el usuario actual es un empleado, verificar que el turno sea suyo
    if (usuarioActual && usuarioActual.rol === 'Empleado' && existingAppointment.empleado_id !== usuarioActual.empleado_id) {
      throw new Error('No autorizado: No puedes modificar este turno');
    }

    // Si el usuario es empleado, solo permitir cambiar el estado, no otros campos
    const updateData = {};
    if (usuarioActual && usuarioActual.rol === 'Empleado') {
      // Los empleados solo pueden cambiar el estado
      if (appointmentData.estado !== undefined) {
        updateData.estado = appointmentData.estado;
      }
    } else {
      // Los administradores pueden cambiar todos los campos
      const { cliente_id, empleado_id, servicio_id, fecha_hora, estado } = appointmentData;

      // Verificar si los IDs relacionados existen (si se están actualizando)
      if (cliente_id !== undefined) {
        const cliente = await this.prisma.cliente.findUnique({
          where: { cliente_id: cliente_id }
        });

        if (!cliente) {
          throw new Error('Cliente no encontrado');
        }
      }

      if (empleado_id !== undefined) {
        const empleado = await this.prisma.empleado.findUnique({
          where: { empleado_id: empleado_id }
        });

        if (!empleado) {
          throw new Error('Empleado no encontrado');
        }
      }

      if (servicio_id !== undefined) {
        const servicio = await this.prisma.servicio.findUnique({
          where: { servicio_id: servicio_id }
        });

        if (!servicio) {
          throw new Error('Servicio no encontrado');
        }
      }

      // Verificar si ya existe un turno para el mismo empleado en la misma fecha/hora (excluyendo el actual)
      if (empleado_id !== undefined && fecha_hora !== undefined) {
        const existingAppointmentForTime = await this.prisma.turno.findFirst({
          where: {
            empleado_id: empleado_id,
            fecha_hora: new Date(fecha_hora),
            turno_id: { not: id }  // Excluir el turno actual
          }
        });

        if (existingAppointmentForTime) {
          throw new Error('Ya existe un turno para este empleado en la fecha y hora especificada');
        }
      }

      if (cliente_id !== undefined) updateData.cliente_id = cliente_id;
      if (empleado_id !== undefined) updateData.empleado_id = empleado_id;
      if (servicio_id !== undefined) updateData.servicio_id = servicio_id;
      if (fecha_hora !== undefined) updateData.fecha_hora = new Date(fecha_hora);
    }

    // Permitir actualizar el estado siempre
    if (appointmentData.estado !== undefined) updateData.estado = appointmentData.estado;

    return this.prisma.turno.update({
      where: { turno_id: id },
      data: updateData
    });
  }

  async delete(id, usuarioActual = null) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('ID de turno inválido');
    }

    // Verificar si el turno existe
    const existingAppointment = await this.prisma.turno.findUnique({
      where: { turno_id: id }
    });

    if (!existingAppointment) {
      throw new Error('Turno no encontrado');
    }

    // Los empleados no pueden eliminar turnos
    if (usuarioActual && usuarioActual.rol === 'Empleado') {
      throw new Error('No autorizado: Los empleados no pueden eliminar turnos');
    }

    return this.prisma.turno.delete({
      where: { turno_id: id }
    });
  }
}

module.exports = TurnosService;