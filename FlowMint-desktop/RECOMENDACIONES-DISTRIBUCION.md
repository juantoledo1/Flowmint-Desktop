# Recomendaciones para Distribución Cross-Platform con Electron

## Análisis de la Situación Actual

FlowMint Desktop es una aplicación Electron que ya tiene buena parte de la infraestructura necesaria para distribución multiplataforma, pero necesita mejoras para prepararla para venta comercial.

## 1. Correcciones Técnicas Realizadas

### 1.1. Problemas de Integración Prisma/SQLite
- **Problema**: El esquema de la base de datos no coincidía con el código de la aplicación
- **Solución**:
  - Actualizado el archivo `schema.prisma` para usar `env("DATABASE_URL")` en lugar de una ruta fija
  - Corregidos los servicios para usar los nombres de campo correctos
  - Actualizado el prisma.service.js para usar los campos correctos (user/pass en lugar de username/password)
  - Documentada la estrategia de migración para actualizar la base de datos

### 1.2. Campo `updatedAt` no nulo
- **Problema**: Las tablas tenían campos `createdAt` y `updatedAt` no nulos que no estaban definidos en el esquema original
- **Solución**: El nuevo esquema elimina estos campos para simplificar la estructura

### 1.3. Referencia incorrecta en prisma.service.js
- **Problema**: El código usaba campos incorrectos para la autenticación de usuario
- **Solución**: Corregido para usar los campos correctos (user/pass en lugar de username/password)

### 1.4. Configuración de electron-updater
- **Problema**: Valores codificados de `owner: 'tu-usuario'` y `repo: 'flowmint-desktop'`
- **Solución**: Actualizado para usar variables de entorno con valores por defecto

### 1.5. Estrategia de Migración de Base de Datos
Debido a la complejidad de la migración de datos entre esquemas diferentes, se recomienda:

```sql
-- Estrategia de migración paso a paso
-- 1. Backup de la base de datos actual
-- 2. Crear nueva base de datos con el esquema deseado
-- 3. Migrar datos con transformación adecuada
-- 4. Validar integridad de datos
-- 5. Reemplazar base de datos antigua

-- Ejemplo de script de migración:
BEGIN TRANSACTION;

-- Crear nuevas tablas con el esquema deseado
CREATE TABLE "NuevoUsuario" (
    "usuario_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "apellido" TEXT NOT NULL,
    "dni" TEXT,
    "user" TEXT NOT NULL UNIQUE,
    "pass" TEXT NOT NULL,
    "correo" TEXT,
    "rol_id" INTEGER NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'A'
);

-- Migrar datos desde la tabla antigua
INSERT INTO "NuevoUsuario" (usuario_id, nombre, apellido, dni, user, pass, correo, rol_id, estado)
SELECT
    id as usuario_id,
    'Usuario' as nombre,  -- Valor por defecto temporal
    'Temporal' as apellido,  -- Valor por defecto temporal
    NULL as dni,
    username as user,
    password as pass,
    NULL as correo,
    rolId as rol_id,
    'A' as estado
FROM "Usuario";

-- Renombrar tablas
DROP TABLE "Usuario";
ALTER TABLE "NuevoUsuario" RENAME TO "Usuario";

-- Repetir para otras tablas...

COMMIT;
```

## 2. Recomendaciones para Distribución Comercial

### 2.1. Configuración de electron-builder (package.json)

```json
{
  "build": {
    "appId": "com.tudominio.flowmint",
    "productName": "FlowMint",
    "copyright": "Copyright © 2026 ${author}",
    "directories": {
      "output": "dist"
    },
    "files": [
      "main.js",
      "preload.js", 
      "dist/frontend/**/*",
      "node_modules/**/*",
      "prisma/schema.prisma",
      "prisma/migrations/**/*"
    ],
    "extraResources": [
      {
        "from": "flowmint.db",
        "to": "flowmint.db"
      }
    ],
    "win": {
      "target": [
        {
          "target": "nsis",
          "arch": ["x64"]
        }
      ],
      "publisherName": "Tu Empresa",
      "icon": "assets/icon.ico",
      "signingHashAlgorithms": ["sha256"],
      "certificateFile": "./certs/certificate.pfx",
      "certificatePassword": "${env.CERT_PASSWORD}"
    },
    "mac": {
      "category": "public.app-category.business",
      "icon": "assets/icon.icns",
      "hardenedRuntime": true,
      "gatekeeperAssess": false,
      "entitlements": "build/entitlements.mac.plist",
      "entitlementsInherit": "build/entitlements.mac.plist",
      "identity": "Tu Identidad (XXXXXXXXXX)"
    },
    "linux": {
      "target": [
        {
          "target": "AppImage",
          "arch": ["x64"]
        },
        {
          "target": "deb", 
          "arch": ["x64"]
        },
        {
          "target": "rpm",
          "arch": ["x64"]
        }
      ],
      "category": "Office",
      "icon": "assets/icon.png",
      "maintainer": "tu-email@dominio.com"
    },
    "nsis": {
      "oneClick": false,
      "allowToChangeInstallationDirectory": true,
      "createDesktopShortcut": true,
      "createStartMenuShortcut": true,
      "installerIcon": "assets/installer-icon.ico",
      "uninstallerIcon": "assets/uninstaller-icon.ico",
      "installerHeader": "assets/installer-header.bmp",
      "installerSidebar": "assets/installer-sidebar.bmp"
    }
  }
}
```

### 2.2. Configuración de Actualizaciones Automáticas

```javascript
// main.js - Mejorado para producción
function checkForUpdates() {
  if (updaterImported && autoUpdater) {
    // Configuración para GitHub Releases
    autoUpdater.setFeedURL({
      provider: 'github',
      owner: process.env.GITHUB_OWNER || 'tu-usuario',
      repo: process.env.GITHUB_REPO || 'flowmint-desktop'
    });

    // Alternativa: servidor propio
    // autoUpdater.setFeedURL({
    //   provider: 'generic',
    //   url: process.env.UPDATE_SERVER_URL || 'https://updates.tudominio.com'
    // });

    autoUpdater.signals.progress((progress) => {
      console.log(`Progreso de descarga: ${Math.round(progress.percent)}%`);
    });

    autoUpdater.signals.updateDownloaded((info) => {
      // Mostrar diálogo de confirmación antes de instalar
      dialog.showMessageBox({
        type: 'info',
        title: 'Actualización Descargada',
        message: `La versión ${info.version} está lista para instalarse.`,
        detail: '¿Reiniciar ahora para aplicar la actualización?',
        buttons: ['Reiniciar Ahora', 'Más Tarde'],
        defaultId: 0,
        cancelId: 1
      }).then(result => {
        if (result.response === 0) {
          autoUpdater.quitAndInstall();
        }
      });
    });

    autoUpdater.signals.error((error) => {
      console.error('Error en actualizaciones:', error);
      // Registrar error para análisis posterior
      logUpdateError(error);
    });

    // Verificar actualizaciones periódicamente (configurable)
    const checkInterval = process.env.UPDATE_CHECK_INTERVAL || 24 * 60 * 60 * 1000; // 24 horas
    setInterval(() => {
      if (isOnline()) {
        autoUpdater.checkForUpdates();
      }
    }, checkInterval);

    // Verificar al inicio (después de un breve delay)
    setTimeout(() => {
      if (isOnline()) {
        autoUpdater.checkForUpdates();
      }
    }, 5000);
  }
}
```

### 2.3. Sistema de Licenciamiento

```javascript
// src-main/licensing.js
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

class LicenseManager {
  constructor() {
    this.licenseFile = path.join(require('os').homedir(), '.flowmint', 'license.key');
    this.publicKey = `-----BEGIN PUBLIC KEY-----
    ...tu clave pública aquí...
    -----END PUBLIC KEY-----`;
  }

  validateLicense(licenseKey) {
    try {
      // Verificar firma digital del license
      const [data, signature] = licenseKey.split('.');
      const verify = crypto.createVerify('SHA256');
      verify.update(data);
      
      return verify.verify(this.publicKey, signature, 'base64');
    } catch (error) {
      console.error('Error validando licencia:', error);
      return false;
    }
  }

  isLicensed() {
    if (!fs.existsSync(this.licenseFile)) {
      return false;
    }

    const licenseKey = fs.readFileSync(this.licenseFile, 'utf8');
    return this.validateLicense(licenseKey);
  }

  activateLicense(licenseKey) {
    if (!this.validateLicense(licenseKey)) {
      throw new Error('Licencia inválida');
    }

    // Crear directorio si no existe
    const dir = path.dirname(this.licenseFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(this.licenseFile, licenseKey);
    return true;
  }

  getLicenseInfo() {
    if (!this.isLicensed()) {
      return null;
    }

    const licenseKey = fs.readFileSync(this.licenseFile, 'utf8');
    const [data] = licenseKey.split('.');
    return JSON.parse(Buffer.from(data, 'base64').toString());
  }
}

module.exports = LicenseManager;
```

### 2.4. Scripts de Build Mejorados

```bash
#!/bin/bash
# build-prod.sh - Script de build para producción

set -e  # Salir si hay error

echo "🚀 Iniciando build para producción..."

# Variables de entorno
export NODE_ENV=production
export GITHUB_OWNER="tu-usuario"
export GITHUB_REPO="flowmint-desktop"

# Limpiar builds anteriores
rm -rf dist/

# Build del frontend
echo "🔨 Building frontend..."
npm run build-frontend

# Verificar dependencias
echo "📦 Verificando dependencias..."
npm ci --production

# Generar cliente Prisma
echo "🔄 Generando cliente Prisma..."
npx prisma generate

# Build de Electron
echo "🖥️  Building Electron app..."
if [ "$1" == "win" ]; then
    npx electron-builder --win --publish=never
elif [ "$1" == "mac" ]; then
    npx electron-builder --mac --publish=never
elif [ "$1" == "linux" ]; then
    npx electron-builder --linux --publish=never
else
    npx electron-builder --publish=never
fi

echo "✅ Build completado exitosamente!"
echo "📁 Artifacts disponibles en: dist/"
```

### 2.5. Configuración de Seguridad

```javascript
// preload.js - Seguridad reforzada
const { contextBridge, ipcRenderer } = require('electron');

// API segura para el renderer
contextBridge.exposeInMainWorld('electronAPI', {
  // API de base de datos (segura)
  db: {
    query: (sql, params) => ipcRenderer.invoke('db:query', sql, params),
    execute: (sql, params) => ipcRenderer.invoke('db:execute', sql, params)
  },
  
  // API de actualizaciones
  updates: {
    checkForUpdates: () => ipcRenderer.invoke('updates:check'),
    downloadUpdate: () => ipcRenderer.invoke('updates:download'),
    quitAndInstall: () => ipcRenderer.invoke('updates:quitAndInstall')
  },
  
  // API de licenciamiento
  licensing: {
    isLicensed: () => ipcRenderer.invoke('licensing:isLicensed'),
    activateLicense: (key) => ipcRenderer.invoke('licensing:activate', key),
    getLicenseInfo: () => ipcRenderer.invoke('licensing:info')
  },
  
  // API de sistema
  system: {
    getPath: (name) => ipcRenderer.invoke('system:getPath', name),
    showItemInFolder: (path) => ipcRenderer.invoke('system:showItemInFolder', path)
  }
});
```

### 2.6. Configuración de CI/CD

```yaml
# .github/workflows/release.yml
name: Release

on:
  push:
    tags:
      - 'v*'

jobs:
  release:
    runs-on: ${{ matrix.os }}
    
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
        
    steps:
      - name: Checkout
        uses: actions/checkout@v3
        
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Build
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        run: npm run dist
```

### 2.7. Optimización de Tamaño

```json
// package.json - Configuración de optimización
{
  "build": {
    "compression": "maximum",
    "extraResources": [],
    "files": [
      "**/*",
      "!**/node_modules/*/{CHANGELOG.md,README.md,README,readme.md,readme}",
      "!**/node_modules/*/{test,__tests__,tests,powered-test,example,examples}",
      "!**/node_modules/*.d.ts",
      "!**/node_modules/.bin",
      "!**/*.{iml,o,hprof,orig,pyc,pyo,rbc,swp,csproj,sln,xproj}",
      "!.editorconfig",
      "!**/._*",
      "!**/{.DS_Store,.git,.hg,.svn,CVS,RCS,SCCS,.gitignore,.gitattributes}",
      "!**/{__pycache__,thumbs.db,.flowconfig,.idea,.vs,.nyc_output}",
      "!**/{appveyor.yml,.travis.yml,circle.yml}",
      "!**/{npm-debug.log,yarn.lock,.yarn-integrity,.yarn-metadata.json}"
    ]
  }
}
```

## 3. Estrategia de Distribución y Venta

### 3.1. Canales de Distribución
- **Sitio Web**: Página de descargas con sistema de licencias
- **Marketplaces**: Softpedia, SourceForge, GitHub Releases
- **Plataformas de pago**: Gumroad, Paddle, Stripe con sistema de licencias

### 3.2. Modelos de Negocio
- **Compra única**: Licencia perpetua
- **Suscripción**: Acceso a actualizaciones y soporte
- **Freemium**: Versión limitada gratuita, completa paga

### 3.3. Protección contra Piratería
- Licenciamiento con verificación online/offline
- Obfuscación de código JavaScript
- Firmas digitales para verificación de integridad

## 4. Checklist de Lanzamiento

- [ ] Pruebas en todas las plataformas objetivo
- [ ] Verificación de actualizaciones automáticas
- [ ] Pruebas de licenciamiento
- [ ] Pruebas de instalación/desinstalación
- [ ] Verificación de permisos y seguridad
- [ ] Pruebas de rendimiento
- [ ] Validación de copia de datos
- [ ] Pruebas de restauración de datos

## 5. Recomendaciones Finales

1. **Versionado Semántico**: Usar formato MAJOR.MINOR.PATCH
2. **Changelog**: Documentar cambios en cada versión
3. **Backup**: Sistema de respaldo automático de datos
4. **Soporte**: Documentación clara y canales de ayuda
5. **Monitoreo**: Sistema de reporte de errores y uso
6. **Marketing**: Presencia profesional en línea

Con estas mejoras, FlowMint Desktop estará completamente preparado para su distribución comercial en múltiples plataformas con un sistema robusto de actualizaciones, licenciamiento y seguridad.