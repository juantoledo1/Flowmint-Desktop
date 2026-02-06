class RolesService {
  constructor(prisma) {
    this.prisma = prisma;
  }

  async getAll(usuarioActual = null) {
    // Solo los administradores pueden ver los roles
    if (usuarioActual && !['Administrador'].includes(usuarioActual.rol)) {
      throw new Error('No autorizado: Solo los administradores pueden ver los roles');
    }
    
    return this.prisma.rol.findMany({
      orderBy: {
        nombre: 'asc'
      }
    });
  }

  async getById(id, usuarioActual = null) {
    // Solo los administradores pueden ver un rol específico
    if (usuarioActual && !['Administrador'].includes(usuarioActual.rol)) {
      throw new Error('No autorizado: Solo los administradores pueden ver roles');
    }
    
    return this.prisma.rol.findUnique({
      where: { rol_id: id }
    });
  }

  async create(roleData, usuarioActual = null) {
    // Solo los administradores pueden crear roles
    if (usuarioActual && !['Administrador'].includes(usuarioActual.rol)) {
      throw new Error('No autorizado: Solo los administradores pueden crear roles');
    }

    const { nombre } = roleData;

    // No permitir crear el rol 'Cliente'
    if (nombre.toLowerCase() === 'cliente') {
      throw new Error('No se puede crear el rol Cliente');
    }

    return this.prisma.rol.create({
      data: { nombre }
    });
  }

  async update(id, roleData, usuarioActual = null) {
    // Solo los administradores pueden actualizar roles
    if (usuarioActual && !['Administrador'].includes(usuarioActual.rol)) {
      throw new Error('No autorizado: Solo los administradores pueden actualizar roles');
    }

    const { nombre } = roleData;

    // No permitir cambiar un rol a 'Cliente'
    if (nombre.toLowerCase() === 'cliente') {
      throw new Error('No se puede cambiar a rol Cliente');
    }

    return this.prisma.rol.update({
      where: { rol_id: id },
      data: { nombre }
    });
  }

  async delete(id, usuarioActual = null) {
    // Solo los administradores pueden eliminar roles
    if (usuarioActual && !['Administrador'].includes(usuarioActual.rol)) {
      throw new Error('No autorizado: Solo los administradores pueden eliminar roles');
    }
    
    // No permitir eliminar roles importantes como Administrador
    const role = await this.prisma.rol.findUnique({
      where: { rol_id: id }
    });
    
    if (role && role.nombre === 'Administrador') {
      throw new Error('No se puede eliminar el rol de Administrador');
    }
    
    return this.prisma.rol.delete({
      where: { rol_id: id }
    });
  }
}

module.exports = RolesService;