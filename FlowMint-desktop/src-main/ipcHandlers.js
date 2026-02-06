const { ipcMain } = require('electron');

const AuthService = require('./services/auth.service');
const UsersService = require('./services/users.service');
const RolesService = require('./services/roles.service');
const ClientsService = require('./services/clients.service');
const EmployeesService = require('./services/employees.service');
const ServicesService = require('./services/services.service');
const TurnosService = require('./services/turnos.service');
const RevenueService = require('./services/revenue.service');

function registerIpcHandlers(prisma) {
  const authService = new AuthService(prisma);
  const usersService = new UsersService(prisma);
  const rolesService = new RolesService(prisma);
  const clientsService = new ClientsService(prisma);
  const employeesService = new EmployeesService(prisma);
  const servicesService = new ServicesService(prisma);
  const turnosService = new TurnosService(prisma);
  const revenueService = new RevenueService(prisma);

  // Función para verificar permisos
  const checkPermission = async (event, action) => {
    const currentUser = await authService.getCurrentUser();
    if (!currentUser) {
      throw new Error('No autorizado: Usuario no autenticado');
    }

    if (!authService.hasPermission(action, currentUser)) {
      throw new Error(`No autorizado: Permiso denegado para ${action}`);
    }

    return currentUser;
  };

  // Auth Handlers (sin restricción)
  ipcMain.handle('auth:login', async (event, credentials) => {
    try {
      return await authService.login(credentials);
    } catch (error) {
      throw new Error(error.message);
    }
  });
  ipcMain.handle('auth:logout', async (event) => {
    try {
      return await authService.logout();
    } catch (error) {
      throw new Error(error.message);
    }
  });
  ipcMain.handle('auth:getCurrentUser', async (event) => {
    try {
      return await authService.getCurrentUser();
    } catch (error) {
      throw new Error(error.message);
    }
  });

  // Users Handlers (restringido)
  ipcMain.handle('users:getAll', async (event) => {
    const currentUser = await checkPermission(event, 'users:getAll');
    return usersService.getAll(currentUser);
  });
  ipcMain.handle('users:getById', async (event, id) => {
    const currentUser = await checkPermission(event, 'users:getById');
    return usersService.getById(id, currentUser);
  });
  ipcMain.handle('users:create', async (event, userData) => {
    const currentUser = await checkPermission(event, 'users:create');
    return usersService.create(userData, currentUser);
  });
  ipcMain.handle('users:update', async (event, id, userData) => {
    const currentUser = await checkPermission(event, 'users:update');
    return usersService.update(id, userData, currentUser);
  });
  ipcMain.handle('users:delete', async (event, id) => {
    const currentUser = await checkPermission(event, 'users:delete');
    return usersService.delete(id, currentUser);
  });

  // Roles Handlers (restringido)
  ipcMain.handle('roles:getAll', async (event) => {
    const currentUser = await checkPermission(event, 'roles:getAll');
    return rolesService.getAll(currentUser);
  });
  ipcMain.handle('roles:getById', async (event, id) => {
    const currentUser = await checkPermission(event, 'roles:getById');
    return rolesService.getById(id, currentUser);
  });
  ipcMain.handle('roles:create', async (event, roleData) => {
    const currentUser = await checkPermission(event, 'roles:create');
    return rolesService.create(roleData, currentUser);
  });
  ipcMain.handle('roles:update', async (event, id, roleData) => {
    const currentUser = await checkPermission(event, 'roles:update');
    return rolesService.update(id, roleData, currentUser);
  });
  ipcMain.handle('roles:delete', async (event, id) => {
    const currentUser = await checkPermission(event, 'roles:delete');
    return rolesService.delete(id, currentUser);
  });

  // Clients Handlers (restringido)
  ipcMain.handle('clients:getAll', async (event) => {
    const currentUser = await checkPermission(event, 'clients:getAll');
    return clientsService.getAll(currentUser);
  });
  ipcMain.handle('clients:getById', async (event, id) => {
    const currentUser = await checkPermission(event, 'clients:getById');
    return clientsService.getById(id, currentUser);
  });
  ipcMain.handle('clients:create', async (event, clientData) => {
    const currentUser = await checkPermission(event, 'clients:create');
    return clientsService.create(clientData, currentUser);
  });
  ipcMain.handle('clients:update', async (event, id, clientData) => {
    const currentUser = await checkPermission(event, 'clients:update');
    return clientsService.update(id, clientData, currentUser);
  });
  ipcMain.handle('clients:delete', async (event, id) => {
    const currentUser = await checkPermission(event, 'clients:delete');
    return clientsService.delete(id, currentUser);
  });

  // Employees Handlers (restringido)
  ipcMain.handle('employees:getAll', async (event) => {
    const currentUser = await checkPermission(event, 'employees:getAll');
    return employeesService.getAll(currentUser);
  });
  ipcMain.handle('employees:getById', async (event, id) => {
    const currentUser = await checkPermission(event, 'employees:getById');
    return employeesService.getById(id, currentUser);
  });
  ipcMain.handle('employees:create', async (event, employeeData) => {
    const currentUser = await checkPermission(event, 'employees:create');
    return employeesService.create(employeeData, currentUser);
  });
  ipcMain.handle('employees:update', async (event, id, employeeData) => {
    const currentUser = await checkPermission(event, 'employees:update');
    return employeesService.update(id, employeeData, currentUser);
  });
  ipcMain.handle('employees:delete', async (event, id) => {
    const currentUser = await checkPermission(event, 'employees:delete');
    return employeesService.delete(id, currentUser);
  });

  // Services Handlers (restringido)
  ipcMain.handle('services:getAll', async (event) => {
    const currentUser = await checkPermission(event, 'services:getAll');
    return servicesService.getAll(currentUser);
  });
  ipcMain.handle('services:getById', async (event, id) => {
    const currentUser = await checkPermission(event, 'services:getById');
    return servicesService.getById(id, currentUser);
  });
  ipcMain.handle('services:create', async (event, serviceData) => {
    const currentUser = await checkPermission(event, 'services:create');
    return servicesService.create(serviceData, currentUser);
  });
  ipcMain.handle('services:update', async (event, id, serviceData) => {
    const currentUser = await checkPermission(event, 'services:update');
    return servicesService.update(id, serviceData, currentUser);
  });
  ipcMain.handle('services:delete', async (event, id) => {
    const currentUser = await checkPermission(event, 'services:delete');
    return servicesService.delete(id, currentUser);
  });

  // Turnos Handlers (restringido)
  ipcMain.handle('turnos:getAll', async (event) => {
    const currentUser = await checkPermission(event, 'turnos:getAll');
    return turnosService.getAll(currentUser);
  });
  ipcMain.handle('turnos:getById', async (event, id) => {
    const currentUser = await checkPermission(event, 'turnos:getById');
    return turnosService.getById(id, currentUser);
  });
  ipcMain.handle('turnos:create', async (event, appointmentData) => {
    const currentUser = await checkPermission(event, 'turnos:create');
    return turnosService.create(appointmentData, currentUser);
  });
  ipcMain.handle('turnos:update', async (event, id, appointmentData) => {
    const currentUser = await checkPermission(event, 'turnos:update');
    return turnosService.update(id, appointmentData, currentUser);
  });
  ipcMain.handle('turnos:delete', async (event, id) => {
    const currentUser = await checkPermission(event, 'turnos:delete');
    return turnosService.delete(id, currentUser);
  });

  // Revenue Handlers (restringido)
  ipcMain.handle('revenue:getDaily', async (event, startDate, endDate) => {
    await checkPermission(event, 'revenue:getDaily');
    return revenueService.getDaily(startDate, endDate);
  });
  ipcMain.handle('revenue:getWeekly', async (event, startDate, endDate) => {
    await checkPermission(event, 'revenue:getWeekly');
    return revenueService.getWeekly(startDate, endDate);
  });
  ipcMain.handle('revenue:getMonthly', async (event, startDate, endDate) => {
    await checkPermission(event, 'revenue:getMonthly');
    return revenueService.getMonthly(startDate, endDate);
  });
  ipcMain.handle('revenue:getYearly', async (event, startDate, endDate) => {
    await checkPermission(event, 'revenue:getYearly');
    return revenueService.getYearly(startDate, endDate);
  });
  ipcMain.handle('revenue:getMonthlyByService', async (event, startDate, endDate) => {
    await checkPermission(event, 'revenue:getMonthlyByService');
    return revenueService.getMonthlyByService(startDate, endDate);
  });
  ipcMain.handle('revenue:getYearlyByService', async (event, startDate, endDate) => {
    await checkPermission(event, 'revenue:getYearlyByService');
    return revenueService.getYearlyByService(startDate, endDate);
  });
  ipcMain.handle('revenue:getMonthlyByEmployee', async (event, startDate, endDate) => {
    await checkPermission(event, 'revenue:getMonthlyByEmployee');
    return revenueService.getMonthlyByEmployee(startDate, endDate);
  });
  ipcMain.handle('revenue:getYearlyByEmployee', async (event, startDate, endDate) => {
    await checkPermission(event, 'revenue:getYearlyByEmployee');
    return revenueService.getYearlyByEmployee(startDate, endDate);
  });
  ipcMain.handle('revenue:getSummary', async (event, startDate, endDate) => {
    await checkPermission(event, 'revenue:getSummary');
    return revenueService.getSummary(startDate, endDate);
  });
}

module.exports = {
  registerIpcHandlers
};