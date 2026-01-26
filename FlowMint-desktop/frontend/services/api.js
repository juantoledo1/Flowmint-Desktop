// Function to handle IPC communication
const invokeIPC = async (channel, ...args) => {
    if (window.api && window.api[channel]) {
        return await window.api[channel](...args);
    }
    throw new Error(`IPC channel '${channel}' not available or not properly exposed.`);
};

export const authAPI = {
    login: async (credentials) => invokeIPC('auth:login', credentials),
    logout: async () => invokeIPC('auth:logout'),
    getCurrentUser: async () => invokeIPC('auth:getCurrentUser'),
};

export const usersAPI = {
    getAll: async () => invokeIPC('users:getAll'),
    getById: async (id) => invokeIPC('users:getById', id),
    create: async (userData) => invokeIPC('users:create', userData),
    update: async (id, userData) => invokeIPC('users:update', id, userData),
    delete: async (id) => invokeIPC('users:delete', id),
};

export const rolesAPI = {
    getAll: async () => invokeIPC('roles:getAll'),
    getById: async (id) => invokeIPC('roles:getById', id),
    create: async (roleData) => invokeIPC('roles:create', roleData),
    update: async (id, roleData) => invokeIPC('roles:update', id, roleData),
    delete: async (id) => invokeIPC('roles:delete', id),
};

export const clientsAPI = {
    getAll: async () => invokeIPC('clients:getAll'),
    getById: async (id) => invokeIPC('clients:getById', id),
    create: async (clientData) => invokeIPC('clients:create', clientData),
    update: async (id, clientData) => invokeIPC('clients:update', id, clientData),
    delete: async (id) => invokeIPC('clients:delete', id),
};

export const employeesAPI = {
    getAll: async () => invokeIPC('employees:getAll'),
    getById: async (id) => invokeIPC('employees:getById', id),
    create: async (employeeData) => invokeIPC('employees:create', employeeData),
    update: async (id, employeeData) => invokeIPC('employees:update', id, employeeData),
    delete: async (id) => invokeIPC('employees:delete', id),
};

export const servicesAPI = {
    getAll: async () => invokeIPC('services:getAll'),
    getById: async (id) => invokeIPC('services:getById', id),
    create: async (serviceData) => invokeIPC('services:create', serviceData),
    update: async (id, serviceData) => invokeIPC('services:update', id, serviceData),
    delete: async (id) => invokeIPC('services:delete', id),
};

export const turnosAPI = {
    getAll: async () => invokeIPC('turnos:getAll'),
    getById: async (id) => invokeIPC('turnos:getById', id),
    create: async (appointmentData) => invokeIPC('turnos:create', appointmentData),
    update: async (id, appointmentData) => invokeIPC('turnos:update', id, appointmentData),
    delete: async (id) => invokeIPC('turnos:delete', id),
};

export const revenueAPI = {
    getDaily: async (startDate, endDate) => invokeIPC('revenue:getDaily', startDate, endDate),
    getWeekly: async (startDate, endDate) => invokeIPC('revenue:getWeekly', startDate, endDate),
    getMonthly: async (startDate, endDate) => invokeIPC('revenue:getMonthly', startDate, endDate),
    getYearly: async (startDate, endDate) => invokeIPC('revenue:getYearly', startDate, endDate),
    getMonthlyByService: async (startDate, endDate) => invokeIPC('revenue:getMonthlyByService', startDate, endDate),
    getYearlyByService: async (startDate, endDate) => invokeIPC('revenue:getYearlyByService', startDate, endDate),
    getMonthlyByEmployee: async (startDate, endDate) => invokeIPC('revenue:getMonthlyByEmployee', startDate, endDate),
    getYearlyByEmployee: async (startDate, endDate) => invokeIPC('revenue:getYearlyByEmployee', startDate, endDate),
    getSummary: async (startDate, endDate) => invokeIPC('revenue:getSummary', startDate, endDate),
};
