const crypto = require('crypto');

class AuthService {
  constructor(prisma) {
    this.prisma = prisma;
    this.currentUser = null; // Simple session management
  }

  async login(credentials) {
    const { user, pass } = credentials;
    const hashedPassword = crypto.createHash('sha256').update(pass).digest('hex');

    const foundUser = await this.prisma.usuario.findFirst({
      where: {
        user: user,
        pass: hashedPassword,
        estado: 'A' // Solo usuarios activos
      },
      include: {
        rol: true
      }
    });

    if (foundUser) {
      this.currentUser = {
        user_id: foundUser.usuario_id,
        nombre: foundUser.nombre,
        apellido: foundUser.apellido,
        user: foundUser.user,
        rol_id: foundUser.rol_id,
        rol: foundUser.rol.nombre,
        empleado_id: foundUser.empleado_id
      };
      return { access_token: 'fake-desktop-token', user: this.currentUser };
    }
    throw new Error('Credenciales inválidas');
  }

  async logout() {
    this.currentUser = null;
    return { success: true };
  }

  async getCurrentUser() {
    return this.currentUser;
  }

  isAuthenticated() {
    return !!this.currentUser;
  }

  // Método para verificar permisos basado en roles
  hasPermission(action, user) {
    if (!user) return false;
    
    // Definir permisos por rol
    const permissions = {
      'Administrador': {
        // Usuarios
        'users:getAll': true,
        'users:getById': true,
        'users:create': true,
        'users:update': true,
        'users:delete': true,
        
        // Roles
        'roles:getAll': true,
        'roles:getById': true,
        'roles:create': true,
        'roles:update': true,
        'roles:delete': true,
        
        // Clientes
        'clients:getAll': true,
        'clients:getById': true,
        'clients:create': true,
        'clients:update': true,
        'clients:delete': true,
        
        // Empleados
        'employees:getAll': true,
        'employees:getById': true,
        'employees:create': true,
        'employees:update': true,
        'employees:delete': true,
        
        // Servicios
        'services:getAll': true,
        'services:getById': true,
        'services:create': true,
        'services:update': true,
        'services:delete': true,
        
        // Turnos
        'turnos:getAll': true,
        'turnos:getById': true,
        'turnos:create': true,
        'turnos:update': true,
        'turnos:delete': true,
        
        // Ganancias
        'revenue:getDaily': true,
        'revenue:getWeekly': true,
        'revenue:getMonthly': true,
        'revenue:getYearly': true,
        'revenue:getMonthlyByService': true,
        'revenue:getYearlyByService': true,
        'revenue:getMonthlyByEmployee': true,
        'revenue:getYearlyByEmployee': true,
        'revenue:getSummary': true
      },
      
      'Empleado': {
        // Clientes - puede ver todos los clientes y crear nuevos
        'clients:getAll': true,
        'clients:getById': true,
        'clients:create': true,
        'clients:update': false,
        'clients:delete': false,

        // Empleados - solo lectura de sí mismo y otros
        'employees:getAll': true,
        'employees:getById': true,
        'employees:create': false,
        'employees:update': false,
        'employees:delete': false,

        // Servicios - solo lectura
        'services:getAll': true,
        'services:getById': true,
        'services:create': false,
        'services:update': false,
        'services:delete': false,

        // Turnos - puede crear, ver y actualizar sus turnos (excepto eliminar)
        'turnos:getAll': true,
        'turnos:getById': true,
        'turnos:create': true,
        'turnos:update': true, // Puede confirmar/cancelar/completar turnos
        'turnos:delete': false, // No puede eliminar turnos

        // Ganancias - solo lectura
        'revenue:getDaily': true,
        'revenue:getWeekly': true,
        'revenue:getMonthly': true,
        'revenue:getYearly': true,
        'revenue:getMonthlyByService': true,
        'revenue:getYearlyByService': true,
        'revenue:getMonthlyByEmployee': true,
        'revenue:getYearlyByEmployee': true,
        'revenue:getSummary': true
      },
      
      'Cliente': {
        // Clientes - solo acceso a su propia información
        'clients:getAll': false,
        'clients:getById': true,
        'clients:create': false,
        'clients:update': false,
        'clients:delete': false,
        
        // Turnos - puede ver y crear turnos para sí mismo
        'turnos:getAll': true,
        'turnos:getById': true,
        'turnos:create': true,
        'turnos:update': false, // No puede modificar turnos
        'turnos:delete': false, // No puede eliminar turnos
      }
    };

    const userPermissions = permissions[user.rol] || {};
    return userPermissions[action] === true;
  }
}

module.exports = AuthService;