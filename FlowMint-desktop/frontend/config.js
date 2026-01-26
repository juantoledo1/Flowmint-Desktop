// Configuración para la aplicación de escritorio
const config = {
  apiUrl: 'http://localhost:8080/api',
  appName: 'FlowMint Desktop',
  version: '1.0.0',
  isDesktopApp: true
};

if (window.electronAPI) {
  // Si estamos en Electron, usamos la URL del backend local
  config.apiUrl = `${window.electronAPI.getBackendUrl()}/api`;
}

export default config;