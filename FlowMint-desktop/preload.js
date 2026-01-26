const { contextBridge, ipcRenderer } = require('electron');

// Validación de tipos para prevenir inyección de datos maliciosos
function validateInput(input, type) {
  switch(type) {
    case 'id':
      return Number.isInteger(Number(input)) && Number(input) > 0;
    case 'string':
      return typeof input === 'string' && input.length <= 255;
    case 'email':
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return typeof input === 'string' && input.length <= 255 && emailRegex.test(input);
    case 'object':
      return typeof input === 'object' && input !== null && !Array.isArray(input);
    default:
      return true;
  }
}

contextBridge.exposeInMainWorld('api', {
  authAPI: {
    login: (credentials) => {
      if (!validateInput(credentials, 'object')) {
        throw new Error('Credenciales inválidas');
      }
      return ipcRenderer.invoke('auth:login', credentials);
    },
    logout: () => ipcRenderer.invoke('auth:logout'),
    getCurrentUser: () => ipcRenderer.invoke('auth:getCurrentUser'),
  },
  usersAPI: {
    getAll: () => ipcRenderer.invoke('users:getAll'),
    getById: (id) => {
      if (!validateInput(id, 'id')) {
        throw new Error('ID de usuario inválido');
      }
      return ipcRenderer.invoke('users:getById', id);
    },
    create: (userData) => {
      if (!validateInput(userData, 'object')) {
        throw new Error('Datos de usuario inválidos');
      }
      return ipcRenderer.invoke('users:create', userData);
    },
    update: (id, userData) => {
      if (!validateInput(id, 'id') || !validateInput(userData, 'object')) {
        throw new Error('Parámetros inválidos para actualizar usuario');
      }
      return ipcRenderer.invoke('users:update', id, userData);
    },
    delete: (id) => {
      if (!validateInput(id, 'id')) {
        throw new Error('ID de usuario inválido');
      }
      return ipcRenderer.invoke('users:delete', id);
    },
  },
  rolesAPI: {
    getAll: () => ipcRenderer.invoke('roles:getAll'),
    getById: (id) => {
      if (!validateInput(id, 'id')) {
        throw new Error('ID de rol inválido');
      }
      return ipcRenderer.invoke('roles:getById', id);
    },
    create: (roleData) => {
      if (!validateInput(roleData, 'object')) {
        throw new Error('Datos de rol inválidos');
      }
      return ipcRenderer.invoke('roles:create', roleData);
    },
    update: (id, roleData) => {
      if (!validateInput(id, 'id') || !validateInput(roleData, 'object')) {
        throw new Error('Parámetros inválidos para actualizar rol');
      }
      return ipcRenderer.invoke('roles:update', id, roleData);
    },
    delete: (id) => {
      if (!validateInput(id, 'id')) {
        throw new Error('ID de rol inválido');
      }
      return ipcRenderer.invoke('roles:delete', id);
    },
  },
  clientsAPI: {
    getAll: () => ipcRenderer.invoke('clients:getAll'),
    getById: (id) => {
      if (!validateInput(id, 'id')) {
        throw new Error('ID de cliente inválido');
      }
      return ipcRenderer.invoke('clients:getById', id);
    },
    create: (clientData) => {
      if (!validateInput(clientData, 'object')) {
        throw new Error('Datos de cliente inválidos');
      }
      // Validar campos específicos
      if (clientData.email && !validateInput(clientData.email, 'email')) {
        throw new Error('Email de cliente inválido');
      }
      return ipcRenderer.invoke('clients:create', clientData);
    },
    update: (id, clientData) => {
      if (!validateInput(id, 'id') || !validateInput(clientData, 'object')) {
        throw new Error('Parámetros inválidos para actualizar cliente');
      }
      if (clientData.email && !validateInput(clientData.email, 'email')) {
        throw new Error('Email de cliente inválido');
      }
      return ipcRenderer.invoke('clients:update', id, clientData);
    },
    delete: (id) => {
      if (!validateInput(id, 'id')) {
        throw new Error('ID de cliente inválido');
      }
      return ipcRenderer.invoke('clients:delete', id);
    },
  },
  employeesAPI: {
    getAll: () => ipcRenderer.invoke('employees:getAll'),
    getById: (id) => {
      if (!validateInput(id, 'id')) {
        throw new Error('ID de empleado inválido');
      }
      return ipcRenderer.invoke('employees:getById', id);
    },
    create: (employeeData) => {
      if (!validateInput(employeeData, 'object')) {
        throw new Error('Datos de empleado inválidos');
      }
      if (employeeData.email && !validateInput(employeeData.email, 'email')) {
        throw new Error('Email de empleado inválido');
      }
      return ipcRenderer.invoke('employees:create', employeeData);
    },
    update: (id, employeeData) => {
      if (!validateInput(id, 'id') || !validateInput(employeeData, 'object')) {
        throw new Error('Parámetros inválidos para actualizar empleado');
      }
      if (employeeData.email && !validateInput(employeeData.email, 'email')) {
        throw new Error('Email de empleado inválido');
      }
      return ipcRenderer.invoke('employees:update', id, employeeData);
    },
    delete: (id) => {
      if (!validateInput(id, 'id')) {
        throw new Error('ID de empleado inválido');
      }
      return ipcRenderer.invoke('employees:delete', id);
    },
  },
  servicesAPI: {
    getAll: () => ipcRenderer.invoke('services:getAll'),
    getById: (id) => {
      if (!validateInput(id, 'id')) {
        throw new Error('ID de servicio inválido');
      }
      return ipcRenderer.invoke('services:getById', id);
    },
    create: (serviceData) => {
      if (!validateInput(serviceData, 'object')) {
        throw new Error('Datos de servicio inválidos');
      }
      return ipcRenderer.invoke('services:create', serviceData);
    },
    update: (id, serviceData) => {
      if (!validateInput(id, 'id') || !validateInput(serviceData, 'object')) {
        throw new Error('Parámetros inválidos para actualizar servicio');
      }
      return ipcRenderer.invoke('services:update', id, serviceData);
    },
    delete: (id) => {
      if (!validateInput(id, 'id')) {
        throw new Error('ID de servicio inválido');
      }
      return ipcRenderer.invoke('services:delete', id);
    },
  },
  turnosAPI: {
    getAll: () => ipcRenderer.invoke('turnos:getAll'),
    getById: (id) => {
      if (!validateInput(id, 'id')) {
        throw new Error('ID de turno inválido');
      }
      return ipcRenderer.invoke('turnos:getById', id);
    },
    create: (appointmentData) => {
      if (!validateInput(appointmentData, 'object')) {
        throw new Error('Datos de turno inválidos');
      }
      return ipcRenderer.invoke('turnos:create', appointmentData);
    },
    update: (id, appointmentData) => {
      if (!validateInput(id, 'id') || !validateInput(appointmentData, 'object')) {
        throw new Error('Parámetros inválidos para actualizar turno');
      }
      return ipcRenderer.invoke('turnos:update', id, appointmentData);
    },
    delete: (id) => {
      if (!validateInput(id, 'id')) {
        throw new Error('ID de turno inválido');
      }
      return ipcRenderer.invoke('turnos:delete', id);
    },
  },
  revenueAPI: {
    getDaily: (startDate, endDate) => {
      if (!validateInput(startDate, 'string') || !validateInput(endDate, 'string')) {
        throw new Error('Fechas inválidas para reporte diario');
      }
      return ipcRenderer.invoke('revenue:getDaily', startDate, endDate);
    },
    getWeekly: (startDate, endDate) => {
      if (!validateInput(startDate, 'string') || !validateInput(endDate, 'string')) {
        throw new Error('Fechas inválidas para reporte semanal');
      }
      return ipcRenderer.invoke('revenue:getWeekly', startDate, endDate);
    },
    getMonthly: (startDate, endDate) => {
      if (!validateInput(startDate, 'string') || !validateInput(endDate, 'string')) {
        throw new Error('Fechas inválidas para reporte mensual');
      }
      return ipcRenderer.invoke('revenue:getMonthly', startDate, endDate);
    },
    getYearly: (startDate, endDate) => {
      if (!validateInput(startDate, 'string') || !validateInput(endDate, 'string')) {
        throw new Error('Fechas inválidas para reporte anual');
      }
      return ipcRenderer.invoke('revenue:getYearly', startDate, endDate);
    },
    getMonthlyByService: (startDate, endDate) => {
      if (!validateInput(startDate, 'string') || !validateInput(endDate, 'string')) {
        throw new Error('Fechas inválidas para reporte mensual por servicio');
      }
      return ipcRenderer.invoke('revenue:getMonthlyByService', startDate, endDate);
    },
    getYearlyByService: (startDate, endDate) => {
      if (!validateInput(startDate, 'string') || !validateInput(endDate, 'string')) {
        throw new Error('Fechas inválidas para reporte anual por servicio');
      }
      return ipcRenderer.invoke('revenue:getYearlyByService', startDate, endDate);
    },
    getMonthlyByEmployee: (startDate, endDate) => {
      if (!validateInput(startDate, 'string') || !validateInput(endDate, 'string')) {
        throw new Error('Fechas inválidas para reporte mensual por empleado');
      }
      return ipcRenderer.invoke('revenue:getMonthlyByEmployee', startDate, endDate);
    },
    getYearlyByEmployee: (startDate, endDate) => {
      if (!validateInput(startDate, 'string') || !validateInput(endDate, 'string')) {
        throw new Error('Fechas inválidas para reporte anual por empleado');
      }
      return ipcRenderer.invoke('revenue:getYearlyByEmployee', startDate, endDate);
    },
    getSummary: (startDate, endDate) => {
      if (!validateInput(startDate, 'string') || !validateInput(endDate, 'string')) {
        throw new Error('Fechas inválidas para resumen de ingresos');
      }
      return ipcRenderer.invoke('revenue:getSummary', startDate, endDate);
    },
  },
});
