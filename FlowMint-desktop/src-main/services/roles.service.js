class RolesService {
  constructor(prisma) {
    this.prisma = prisma;
  }

  async getAll() {
    return this.prisma.rol.findMany({
      orderBy: {
        nombre: 'asc'
      }
    });
  }

  async getById(id) {
    return this.prisma.rol.findUnique({
      where: { rol_id: id }
    });
  }

  async create(roleData) {
    const { nombre } = roleData;
    return this.prisma.rol.create({
      data: { nombre }
    });
  }

  async update(id, roleData) {
    const { nombre } = roleData;
    return this.prisma.rol.update({
      where: { rol_id: id },
      data: { nombre }
    });
  }

  async delete(id) {
    return this.prisma.rol.delete({
      where: { rol_id: id }
    });
  }
}

module.exports = RolesService;