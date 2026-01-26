# Guía de Empaquetado y Distribución - FlowMint Desktop

Esta guía explica cómo empaquetar y distribuir la aplicación FlowMint Desktop como instaladores independientes para Windows, macOS y Linux.

## Requisitos Previos

Antes de empaquetar la aplicación, asegúrate de que:

1. Todos los módulos estén instalados:
   ```bash
   npm install
   ```

2. La base de datos esté inicializada:
   ```bash
   npm run prisma:seed
   ```

3. La aplicación funcione correctamente en modo desarrollo:
   ```bash
   npm start
   ```

## Empaquetado para Distribución

### Opción 1: Usar el script de compilación

El proyecto incluye un script automatizado para la compilación:

```bash
# Hacer ejecutable el script si no lo está
chmod +x build.sh

# Compilar para todas las plataformas
./build.sh all

# Compilar para una plataforma específica
./build.sh win   # Windows
./build.sh mac   # macOS
./build.sh linux # Linux
```

### Opción 2: Usar electron-builder directamente

```bash
# Para todas las plataformas
npm run dist

# Para una plataforma específica
npx electron-builder --win --config
npx electron-builder --mac --config
npx electron-builder --linux --config
```

## Resultados del Empaquetado

Los archivos empaquetados se generarán en la carpeta `dist/`:

### Windows
- `FlowMint Setup x.x.x.exe` - Instalador ejecutable
- `FlowMint Setup x.x.x.msi` - Instalador MSI (opcional)

### macOS
- `FlowMint-x.x.x.dmg` - Imagen de disco para instalación
- `FlowMint-x.x.x-mac.zip` - Archivo comprimido

### Linux
- `FlowMint-x.x.x.AppImage` - Archivo ejecutable portátil
- `FlowMint-x.x.x.deb` - Paquete Debian
- `FlowMint-x.x.x.rpm` - Paquete Red Hat

## Configuración del Empaquetado

La configuración del empaquetado está definida en el archivo `package.json` en la sección `build`:

```json
"build": {
  "appId": "com.flowmint.desktop",
  "productName": "FlowMint",
  "copyright": "Copyright © 2026 FlowMint Team",
  "directories": {
    "output": "dist"
  },
  "files": [
    "main.js",
    "preload.js",
    "index.html",
    "build/**/*",
    "node_modules/**/*",
    "prisma/schema.prisma",
    "prisma/migrations/**/*"
  ],
  ...
}
```

## Actualizaciones Automáticas

La aplicación está configurada para recibir actualizaciones automáticas mediante `electron-updater`. La configuración por defecto está preparada para usar GitHub Releases:

```javascript
autoUpdater.setFeedURL({
  provider: 'github',
  owner: 'tu-usuario',
  repo: 'flowmint-desktop'
});
```

Para habilitar actualizaciones:
1. Publica releases en GitHub con el formato `vX.X.X`
2. Asegúrate de que los archivos de release coincidan con los generados por electron-builder
3. La aplicación verificará actualizaciones automáticamente al iniciar

## Personalización del Empaquetado

### Iconos

Para personalizar los iconos:
1. Reemplaza los archivos en `assets/`:
   - `icon.ico` - Icono de Windows
   - `icon.icns` - Icono de macOS
   - `icon.png` - Icono de Linux

### Metadatos

Personaliza los metadatos en `package.json`:
- `productName` - Nombre de la aplicación
- `description` - Descripción de la aplicación
- `author` - Autor de la aplicación
- `license` - Licencia de la aplicación

## Distribución

### Opción 1: GitHub Releases (Recomendado)

1. Crea un nuevo release en GitHub
2. Sube los archivos generados en la carpeta `dist/`
3. Etiqueta el release con el formato `vX.X.X`
4. Asegúrate de incluir archivos para todas las plataformas objetivo

### Opción 2: Servidor Propio

Si decides alojar los instaladores en tu propio servidor:

1. Sube los archivos a tu servidor
2. Configura el feed de actualizaciones en `main.js`:
   ```javascript
   autoUpdater.setFeedURL({
     provider: 'generic',
     url: 'https://tu-servidor.com/downloads/'
   });
   ```

## Pruebas de Instalación

Después de empaquetar:

1. Prueba la instalación en sistemas limpios
2. Verifica que la aplicación inicie correctamente
3. Confirma que los datos se guarden localmente
4. Prueba las actualizaciones automáticas
5. Valida que los accesos directos se creen correctamente

## Problemas Comunes

### Error de Firmado en macOS

Para distribuir fuera de la Mac App Store, necesitarás firmar la aplicación:
```bash
npx electron-builder --mac --config --publish=never
```

### Problemas con Antivirus en Windows

Algunos antivirus pueden detectar falsos positivos en aplicaciones empaquetadas con Electron. Considera solicitar excepciones o firmar el instalador.

### Permisos en Linux

Asegúrate de que el archivo AppImage tenga permisos de ejecución:
```bash
chmod +x FlowMint-x.x.x.AppImage
```

## Optimización del Tamaño

La aplicación empaquetada puede pesar varios cientos de MB debido a Electron. Para reducir el tamaño:

1. Minimiza las dependencias innecesarias
2. Usa `externals` en webpack si estás usando un bundler
3. Considera usar `electron-updater` para actualizaciones diferenciales

## Versionado

Sigue el versionado semántico (SemVer):
- MAJOR.MINOR.PATCH (ej: 1.2.3)
- Incrementa MAJOR para cambios incompatibles
- Incrementa MINOR para nuevas características compatibles
- Incrementa PATCH para correcciones de errores

## Checklist de Lanzamiento

Antes de distribuir una versión:

- [ ] Prueba en todas las plataformas objetivo
- [ ] Verifica que la base de datos se cree correctamente
- [ ] Confirma que las actualizaciones automáticas funcionen
- [ ] Asegúrate de que los iconos sean correctos
- [ ] Prueba la instalación en sistemas limpios
- [ ] Verifica que los accesos directos se creen
- [ ] Confirma que la aplicación se inicie correctamente
- [ ] Prueba todas las funcionalidades principales
- [ ] Valida que los datos se guarden y persistan
- [ ] Verifica que la desinstalación funcione correctamente