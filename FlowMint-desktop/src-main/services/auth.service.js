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
        pass: hashedPassword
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
        rol: foundUser.rol.nombre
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
}

module.exports = AuthService;
