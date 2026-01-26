const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { initializePrisma } = require('./prisma/prisma.service');
const { registerIpcHandlers } = require('./src-main/ipcHandlers');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    icon: path.join(__dirname, 'assets/icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  // Load the index.html file
  mainWindow.loadFile(path.join(__dirname, 'frontend', 'index.html'));

  // Open DevTools in development mode
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }

  // Handle renderer process crashes
  mainWindow.webContents.on('render-process-gone', (event, details) => {
    console.error('Render process crashed:', details);
    // Optionally restart or show error
  });
}

// Initialize the application
async function initializeApp() {
  try {
    // Initialize Prisma
    await initializePrisma();
    
    // Register IPC handlers
    registerIpcHandlers();
    
    // Create the browser window
    createWindow();
    
    // Check for updates
    checkForUpdates();
  } catch (error) {
    console.error('Error initializing application:', error);
    app.quit();
  }
}

// Check for updates
function checkForUpdates() {
  // Implementation for checking updates
  console.log('Checking for updates...');
}

// Handle app startup
app.whenReady().then(initializeApp);

// Quit when all windows are closed, except on macOS
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});