const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

const { prisma, initializePrisma } = require('./prisma/prisma.service');
const { registerIpcHandlers } = require('./src-main/ipcHandlers');

let autoUpdater = null;
let updaterImported = false;

try {
  ({ autoUpdater } = require('electron-updater'));
  updaterImported = true;
} catch (error) {
  console.log('electron-updater no disponible, usando autoUpdater de electron (modo desarrollo)');
  try {
    ({ autoUpdater } = require('electron'));
  } catch (error) {
    console.log('AutoUpdater no disponible');
  }
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'frontend/index.html'));

  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.webContents.on('render-process-gone', (event, details) => {
    console.error('¡El proceso del renderer ha crasheado!', details);
  });
}

function checkForUpdates() {
  if (updaterImported && autoUpdater) {
    autoUpdater.setFeedURL({
      provider: 'github',
      owner: process.env.GITHUB_OWNER || 'flowmint',
      repo: process.env.GITHUB_REPO || 'flowmint-desktop'
    });

    autoUpdater.on('update-available', (info) => {
      console.log('Nueva versión disponible:', info);
      dialog.showMessageBox({
        type: 'info',
        title: 'Actualización Disponible',
        message: `Una nueva versión (${info.version}) está disponible. ¿Deseas descargarla ahora?`,
        buttons: ['Sí', 'No'],
        defaultId: 0,
        cancelId: 1
      }).then(result => {
        if (result.response === 0) {
          autoUpdater.downloadUpdate();
        }
      });
    });

    autoUpdater.on('update-downloaded', (info) => {
      dialog.showMessageBox({
        type: 'info',
        title: 'Actualización Descargada',
        message: 'La actualización se ha descargada. ¿Deseas reiniciar la aplicación para aplicarla?',
        buttons: ['Reiniciar', 'Más tarde'],
        defaultId: 0,
        cancelId: 1
      }).then(result => {
        if (result.response === 0) {
          autoUpdater.quitAndInstall();
        }
      });
    });

    autoUpdater.on('error', (error) => {
      console.error('Error en autoUpdater:', error);
    });

    autoUpdater.on('download-progress', (progressObj) => {
      console.log(`Progreso de descarga: ${progressObj.percent}%`);
    });

    setTimeout(() => {
      autoUpdater.checkForUpdatesAndNotify();
    }, 5000);
  } else {
    console.log('AutoUpdater no está disponible');
  }
}

app.whenReady().then(async () => {
  try {
    await initializePrisma();
    registerIpcHandlers(prisma); // Register IPC handlers after Prisma is initialized

    createWindow();
    checkForUpdates();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  } catch (error) {
    console.error('Error al inicializar la aplicación:', error);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});