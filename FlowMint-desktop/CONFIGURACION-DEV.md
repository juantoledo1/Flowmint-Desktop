# Configuración de Desarrollo - FlowMint Desktop

## Variables de Entorno

El proyecto utiliza variables de entorno para configurar diferentes aspectos de la aplicación.

### Archivo `.env`

```env
# URL de la base de datos
DATABASE_URL=file:./flowmint.db

# Puerto del servidor backend
BACKEND_PORT=8080

# Modo de desarrollo
NODE_ENV=development
```

## Configuración del Editor

### VS Code (recomendado)

Crea un directorio `.vscode` en la raíz del proyecto con los siguientes archivos:

#### `.vscode/settings.json`
```json
{
  "editor.tabSize": 2,
  "editor.indentSize": 2,
  "editor.detectIndentation": false,
  "files.trimTrailingWhitespace": true,
  "files.insertFinalNewline": true,
  "files.trimFinalNewlines": true,
  "[javascript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[json]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

#### `.vscode/extensions.json`
```json
{
  "recommendations": [
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-json",
    "bradlc.vscode-tailwindcss",
    "ms-playwright.playwright"
  ]
}
```

## Scripts de Desarrollo

### Scripts disponibles en `package.json`

```json
{
  "scripts": {
    "start": "electron .",                           // Iniciar la aplicación
    "build": "electron-builder --dir",              // Construir para desarrollo
    "dist": "electron-builder",                     // Crear instaladores
    "pack": "electron-builder --dir",               // Empaquetar para pruebas
    "prisma:generate": "npx prisma generate",       // Generar cliente de Prisma
    "prisma:migrate": "npx prisma migrate dev",     // Aplicar migraciones
    "prisma:studio": "npx prisma studio",           // Abrir Prisma Studio
    "prisma:seed": "node prisma/seed.js"            // Poblar base de datos
  }
}
```

## Dependencias

### Dependencias de Producción

- `electron` - Framework para aplicaciones de escritorio
- `electron-updater` - Sistema de actualizaciones automáticas
- `express` - Servidor web para el backend
- `cors` - Configuración de políticas CORS
- `body-parser` - Parseo de cuerpos de solicitud
- `@prisma/client` - Cliente de Prisma ORM
- `better-sqlite3` - Driver de SQLite
- `sqlite3` - Otro driver de SQLite

### Dependencias de Desarrollo

- `electron-builder` - Herramienta de empaquetado
- `prisma` - Herramienta de gestión de base de datos

## Estructura del Proyecto

```
FlowMint-desktop/
├── main.js                 # Proceso principal de Electron
├── preload.js              # Proceso de precarga de Electron
├── index.html              # Página principal de la aplicación
├── database.js             # Manejo de base de datos SQLite
├── prisma/
│   ├── schema.prisma       # Esquema de la base de datos
│   ├── seed.js             # Script de inicialización de datos
│   └── prisma.service.js   # Servicio de Prisma
├── frontend/               # Archivos de interfaz de usuario
│   ├── index.html          # Página de login
│   ├── dashboard.html      # Página principal
│   └── config.js           # Configuración del frontend
├── assets/                 # Recursos estáticos
├── build.sh                # Script de construcción
├── dev.sh                  # Script de desarrollo
├── .env                    # Variables de entorno
├── .gitignore              # Archivos ignorados por Git
└── package.json            # Configuración del proyecto
```

## Configuración de Prisma

### Esquema de la base de datos (`prisma/schema.prisma`)

El esquema define las siguientes entidades:

- `Usuario` - Usuarios del sistema
- `Rol` - Roles y permisos
- `Cliente` - Clientes del negocio
- `Empleado` - Personal que atiende
- `Servicio` - Servicios ofrecidos
- `Turno` - Citas programadas

### Relaciones

- `Usuario` pertenece a un `Rol`
- `Turno` pertenece a un `Cliente`, `Empleado` y `Servicio`
- `Empleado` y `Cliente` tienen muchos `Turno`s

## Configuración del Servidor Backend

### Puerto

Por defecto, el servidor backend se ejecuta en el puerto `8080`. Puedes cambiarlo modificando la constante `BACKEND_PORT` en `main.js`.

### Endpoints

Todos los endpoints están protegidos por autenticación JWT (en versiones futuras) y se acceden a través del prefijo `/api`.

## Configuración de Electron

### Proceso Principal (`main.js`)

- Crea la ventana del navegador
- Inicia el servidor backend Express
- Maneja la base de datos
- Configura actualizaciones automáticas
- Maneja el ciclo de vida de la aplicación

### Proceso de Precarga (`preload.js`)

- Expone APIs seguras al renderer
- Comunicación entre procesos
- Acceso controlado a funcionalidades del sistema

## Configuración de Empaquetado

### electron-builder (`package.json`)

Configuración para crear instaladores para diferentes plataformas:

- Windows: NSIS installer
- macOS: DMG image
- Linux: AppImage y paquetes DEB/RPM

### Iconos

- `assets/icon.ico` - Icono para Windows
- `assets/icon.icns` - Icono para macOS
- `assets/icon.png` - Icono para Linux

## Configuración de Actualizaciones

### electron-updater

La aplicación está configurada para recibir actualizaciones desde GitHub Releases:

```javascript
autoUpdater.setFeedURL({
  provider: 'github',
  owner: 'tu-usuario',
  repo: 'flowmint-desktop'
});
```

## Desarrollo Local

### Iniciar la aplicación

```bash
# Instalar dependencias
npm install

# Iniciar la aplicación
npm start
```

### Reiniciar la base de datos

```bash
# Regenerar cliente de Prisma
npm run prisma:generate

# Reiniciar base de datos y aplicar migraciones
npm run prisma:migrate

# Poblar con datos de ejemplo
npm run prisma:seed
```

### Depurar la aplicación

1. En modo desarrollo, las herramientas de desarrollo se abren automáticamente
2. Para depurar el proceso principal, usa el inspector de Node.js
3. Para depurar el proceso de renderer, usa las herramientas de desarrollo del navegador

## Pruebas

### Pruebas manuales

1. Verifica que la aplicación inicie correctamente
2. Prueba todas las funcionalidades principales
3. Verifica que los datos se guarden y persistan
4. Prueba la creación, edición y eliminación de registros
5. Verifica que la base de datos se mantenga intacta entre reinicios

### Pruebas de empaquetado

1. Crea un build de desarrollo: `npm run build`
2. Prueba la aplicación empaquetada
3. Verifica que todas las funcionalidades trabajen correctamente

## Solución de Problemas

### Problemas comunes

1. **La aplicación no inicia**: Verifica que todas las dependencias estén instaladas
2. **Error de base de datos**: Ejecuta `npm run prisma:seed` para reiniciar la base de datos
3. **Errores de CORS**: Verifica la configuración del servidor Express
4. **Problemas de empaquetado**: Asegúrate de tener electron-builder instalado globalmente

### Comandos útiles

```bash
# Limpiar caché de npm
npm cache clean --force

# Eliminar node_modules y reinstalar
rm -rf node_modules package-lock.json && npm install

# Regenerar cliente de Prisma
npx prisma generate

# Abrir Prisma Studio para inspeccionar la base de datos
npx prisma studio
```

## Contribuciones

### Estilo de código

- Usa 2 espacios para indentación
- Nombres de variables en camelCase
- Nombres de constantes en UPPER_SNAKE_CASE
- Comentarios en español
- Documentación en español

### Convención de commits

- Usa mensajes de commit claros y descriptivos
- Prefijo opcional: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`
- Ejemplo: `feat: Añadir funcionalidad de login`

### Flujo de trabajo

1. Crea una rama para tu funcionalidad: `git checkout -b feature/nueva-funcionalidad`
2. Haz tus cambios
3. Prueba localmente
4. Haz commit de tus cambios
5. Sube tu rama: `git push origin feature/nueva-funcionalidad`
6. Crea un pull request