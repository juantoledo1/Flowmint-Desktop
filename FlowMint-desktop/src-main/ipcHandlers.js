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

  // Auth Handlers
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

  // Users Handlers
  ipcMain.handle('users:getAll', async () => usersService.getAll());
  ipcMain.handle('users:getById', async (event, id) => usersService.getById(id));
  ipcMain.handle('users:create', async (event, userData) => usersService.create(userData));
  ipcMain.handle('users:update', async (event, id, userData) => usersService.update(id, userData));
  ipcMain.handle('users:delete', async (event, id) => usersService.delete(id));

  // Roles Handlers
  ipcMain.handle('roles:getAll', async () => rolesService.getAll());
  ipcMain.handle('roles:getById', async (event, id) => rolesService.getById(id));
  ipcMain.handle('roles:create', async (event, roleData) => rolesService.create(roleData));
  ipcMain.handle('roles:update', async (event, id, roleData) => rolesService.update(id, roleData));
  ipcMain.handle('roles:delete', async (event, id) => rolesService.delete(id));

  // Clients Handlers
  ipcMain.handle('clients:getAll', async () => clientsService.getAll());
  ipcMain.handle('clients:getById', async (event, id) => clientsService.getById(id));
  ipcMain.handle('clients:create', async (event, clientData) => clientsService.create(clientData));
  ipcMain.handle('clients:update', async (event, id, clientData) => clientsService.update(id, clientData));
  ipcMain.handle('clients:delete', async (event, id) => clientsService.delete(id));

  // Employees Handlers
  ipcMain.handle('employees:getAll', async () => employeesService.getAll());
  ipcMain.handle('employees:getById', async (event, id) => employeesService.getById(id));
  ipcMain.handle('employees:create', async (event, employeeData) => employeesService.create(employeeData));
  ipcMain.handle('employees:update', async (event, id, employeeData) => employeesService.update(id, employeeData));
  ipcMain.handle('employees:delete', async (event, id) => employeesService.delete(id));

  // Services Handlers
  ipcMain.handle('services:getAll', async () => servicesService.getAll());
  ipcMain.handle('services:getById', async (event, id) => servicesService.getById(id));
  ipcMain.handle('services:create', async (event, serviceData) => servicesService.create(serviceData));
  ipcMain.handle('services:update', async (event, id, serviceData) => servicesService.update(id, serviceData));
  ipcMain.handle('services:delete', async (event, id) => servicesService.delete(id));

  // Turnos Handlers
  ipcMain.handle('turnos:getAll', async () => turnosService.getAll());
  ipcMain.handle('turnos:getById', async (event, id) => turnosService.getById(id));
  ipcMain.handle('turnos:create', async (event, appointmentData) => turnosService.create(appointmentData));
  ipcMain.handle('turnos:update', async (event, id, appointmentData) => turnosService.update(id, appointmentData));
  ipcMain.handle('turnos:delete', async (event, id) => turnosService.delete(id));

  // Revenue Handlers
  ipcMain.handle('revenue:getDaily', async (event, startDate, endDate) => revenueService.getDaily(startDate, endDate));
  ipcMain.handle('revenue:getWeekly', async (event, startDate, endDate) => revenueService.getWeekly(startDate, endDate));
  ipcMain.handle('revenue:getMonthly', async (event, startDate, endDate) => revenueService.getMonthly(startDate, endDate));
  ipcMain.handle('revenue:getYearly', async (event, startDate, endDate) => revenueService.getYearly(startDate, endDate));
  ipcMain.handle('revenue:getMonthlyByService', async (event, startDate, endDate) => revenueService.getMonthlyByService(startDate, endDate));
  ipcMain.handle('revenue:getYearlyByService', async (event, startDate, endDate) => revenueService.getYearlyByService(startDate, endDate));
  ipcMain.handle('revenue:getMonthlyByEmployee', async (event, startDate, endDate) => revenueService.getMonthlyByEmployee(startDate, endDate));
  ipcMain.handle('revenue:getYearlyByEmployee', async (event, startDate, endDate) => revenueService.getYearlyByEmployee(startDate, endDate));
  ipcMain.handle('revenue:getSummary', async (event, startDate, endDate) => revenueService.getSummary(startDate, endDate));
}

module.exports = {
  registerIpcHandlers
};
