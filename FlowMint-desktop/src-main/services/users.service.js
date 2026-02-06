const crypto = require('crypto');

class UsersService {
  constructor(prisma) {
    this.prisma = prisma;
  }

  // Validación de datos de usuario
  validateUserData(userData, isUpdate = false) {
    const errors = [];

    // Validación de campos requeridos para creación
    if (!isUpdate) {
      if (!userData.nombre || typeof userData.nombre !== 'string' || userData.nombre.trim().length === 0) {
        errors.push('Nombre es requerido y debe ser una cadena válida');
      }
      if (!userData.user || typeof userData.user !== 'string' || userData.user.trim().length === 0) {
        errors.push('Usuario es requerido y debe ser una cadena válida');
      }
      if (!userData.pass || typeof userData.pass !== 'string' || userData.pass.length < 8) {
        errors.push('La contraseña es requerida y debe tener al menos 8 caracteres');
      }
      if (!userData.rol_id || !Number.isInteger(userData.rol_id) || userData.rol_id <= 0) {
        errors.push('Rol ID es requerido y debe ser un número entero positivo');
      }
    }

    // Validación de campos
    if (userData.nombre && (typeof userData.nombre !== 'string' || userData.nombre.length > 100)) {
      errors.push('Nombre debe ser una cadena de máximo 100 caracteres');
    }

    if (userData.apellido && (typeof userData.apellido !== 'string' || userData.apellido.length > 100)) {
      errors.push('Apellido debe ser una cadena de máximo 100 caracteres');
    }

    if (userData.dni && (typeof userData.dni !== 'string' || userData.dni.length > 20)) {
      errors.push('DNI debe ser una cadena de máximo 20 caracteres');
    }

    if (userData.user && (typeof userData.user !== 'string' || userData.user.length > 50)) {
      errors.push('Usuario debe ser una cadena de máximo 50 caracteres');
    }

    if (userData.correo && userData.correo.length > 0) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (typeof userData.correo !== 'string' || !emailRegex.test(userData.correo)) {
        errors.push('Correo electrónico inválido');
      }
    }

    if (userData.pass && userData.pass.length > 128) {
      errors.push('La contraseña debe tener máximo 128 caracteres');
    }

    if (userData.estado && !['A', 'I'].includes(userData.estado)) {
      errors.push('Estado debe ser "A" (Activo) o "I" (Inactivo)');
    }

    if (errors.length > 0) {
      throw new Error(`Errores de validación: ${errors.join(', ')}`);
    }

    return true;
  }

  async getAll(usuarioActual = null) {
    // Si es un empleado, no puede ver la lista de usuarios
    if (usuarioActual && usuarioActual.rol === 'Empleado') {
      throw new Error('No autorizado: Los empleados no pueden ver la lista de usuarios');
    }
    
    return this.prisma.usuario.findMany({
      include: {
        rol: true
      },
      orderBy: {
        user: 'asc'
      }
    });
  }

  async getById(id, usuarioActual = null) {
    // Si es un empleado, solo puede ver su propio perfil
    if (usuarioActual && usuarioActual.rol === 'Empleado' && id !== usuarioActual.user_id) {
      throw new Error('No autorizado: No puedes ver perfiles de otros usuarios');
    }
    
    return this.prisma.usuario.findUnique({
      where: { usuario_id: id },
      include: {
        rol: true
      }
    });
  }

  async create(userData, usuarioActual = null) {
    // Verificar si el usuario actual tiene permiso para crear usuarios
    if (usuarioActual && !['Administrador'].includes(usuarioActual.rol)) {
      throw new Error('No autorizado: Solo los administradores pueden crear usuarios');
    }
    
    this.validateUserData(userData);

    const { nombre, apellido, dni, user, pass, correo, rol_id, estado, empleado_id } = userData;

    // Verificar si el usuario ya existe
    const existingUser = await this.prisma.usuario.findUnique({
      where: { user: user }
    });

    if (existingUser) {
      throw new Error('El nombre de usuario ya está en uso');
    }

    const hashedPassword = crypto.createHash('sha256').update(pass).digest('hex');

    return this.prisma.usuario.create({
      data: {
        nombre: nombre.trim(),
        apellido: apellido ? apellido.trim() : '',
        dni: dni || null,
        user: user.trim(),
        pass: hashedPassword,
        correo: correo ? correo.trim().toLowerCase() : null,
        rol_id,
        empleado_id: employee_id || null, // Asociar con empleado si se proporciona
        estado: estado || 'A'
      }
    });
  }

  async update(id, userData, usuarioActual = null) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('ID de usuario inválido');
    }

    // Verificar si el usuario actual tiene permiso para actualizar usuarios
    if (usuarioActual && !['Administrador'].includes(usuarioActual.rol)) {
      // Un empleado solo puede actualizar su propio perfil
      if (usuarioActual.rol !== 'Empleado' || id !== usuarioActual.user_id) {
        throw new Error('No autorizado: No tienes permiso para actualizar este usuario');
      }
    }

    this.validateUserData(userData, true);

    const { nombre, apellido, dni, user, pass, correo, rol_id, estado, empleado_id } = userData;

    // Verificar si el usuario existe
    const existingUser = await this.prisma.usuario.findUnique({
      where: { usuario_id: id }
    });

    if (!existingUser) {
      throw new Error('Usuario no encontrado');
    }

    // Verificar si el nuevo nombre de usuario ya está en uso por otro usuario
    if (user && user !== existingUser.user) {
      const userExists = await this.prisma.usuario.findUnique({
        where: { user: user }
      });

      if (userExists) {
        throw new Error('El nombre de usuario ya está en uso');
      }
    }

    const updateData = {
      nombre: nombre ? nombre.trim() : undefined,
      apellido: apellido ? apellido.trim() : undefined,
      dni: dni !== undefined ? dni : undefined,
      user: user ? user.trim() : undefined,
      correo: correo ? correo.trim().toLowerCase() : undefined,
      rol_id: rol_id !== undefined ? rol_id : undefined,
      empleado_id: empleado_id !== undefined ? empleado_id : undefined,
      estado: estado !== undefined ? estado : undefined
    };

    if (pass) {
      if (pass.length < 8) {
        throw new Error('La contraseña debe tener al menos 8 caracteres');
      }
      updateData.pass = crypto.createHash('sha256').update(pass).digest('hex');
    }

    return this.prisma.usuario.update({
      where: { usuario_id: id },
      data: updateData
    });
  }

  async delete(id, usuarioActual = null) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('ID de usuario inválido');
    }

    // Verificar si el usuario actual tiene permiso para eliminar usuarios
    if (usuarioActual && !['Administrador'].includes(usuarioActual.rol)) {
      throw new Error('No autorizado: Solo los administradores pueden eliminar usuarios');
    }

    // Verificar si el usuario existe
    const existingUser = await this.prisma.usuario.findUnique({
      where: { usuario_id: id }
    });

    if (!existingUser) {
      throw new Error('Usuario no encontrado');
    }

    // No permitir eliminar al usuario admin por defecto (id = 1)
    if (id === 1) {
      throw new Error('No se puede eliminar el usuario administrador por defecto');
    }

    return this.prisma.usuario.delete({
      where: { usuario_id: id }
    });
  }
}

module.exports = UsersService;