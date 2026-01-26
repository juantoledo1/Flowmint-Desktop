# FlowMint Desktop - Documentación

FlowMint Desktop es una aplicación de escritorio para la gestión de turnos, clientes, empleados y servicios. La aplicación se empaqueta como un instalador independiente para Windows, macOS y Linux.

## Características

- ✅ Gestión completa de clientes, empleados, servicios y turnos
- ✅ Base de datos local SQLite integrada
- ✅ Actualizaciones automáticas
- ✅ Interfaz web moderna integrada
- ✅ Empaquetado como aplicación de escritorio con Electron
- ✅ Instalador independiente para distribución fácil

## Tecnología

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Express.js integrado
- **Base de datos**: SQLite local gestionada con Prisma ORM
- **Empaquetado**: Electron + electron-builder
- **Actualizaciones**: electron-updater

## Instalación y Ejecución

### Para Desarrolladores

1. Clonar el repositorio
2. Navegar al directorio `FlowMint-desktop`
3. Instalar dependencias:
   ```bash
   npm install
   ```
4. Iniciar la aplicación en modo desarrollo:
   ```bash
   npm start
   ```

### Para Usuarios Finales

1. Descargar el instalador desde la página de releases
2. Ejecutar el instalador
3. Iniciar la aplicación desde el menú de inicio o el escritorio

## Configuración de Desarrollo

### Requisitos

- Node.js 18 o superior
- npm o yarn

### Scripts Disponibles

- `npm start` - Iniciar la aplicación en modo desarrollo
- `npm run build` - Construir la aplicación para distribución
- `npm run dist` - Crear instaladores para todas las plataformas
- `npm run prisma:generate` - Regenerar el cliente de Prisma
- `npm run prisma:seed` - Poblar la base de datos con datos de ejemplo
- `npm run prisma:studio` - Abrir Prisma Studio para inspeccionar la base de datos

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
├── assets/                 # Recursos estáticos
├── build.sh                # Script de construcción
├── dev.sh                  # Script de desarrollo
└── package.json            # Configuración del proyecto
```

## API Endpoints

La aplicación incluye un servidor backend Express integrado que expone los siguientes endpoints:

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/profile` - Obtener perfil de usuario

### Clientes
- `GET /api/clientes` - Listar clientes
- `GET /api/clientes/:id` - Obtener cliente por ID
- `POST /api/clientes` - Crear nuevo cliente
- `PATCH /api/clientes/:id` - Actualizar cliente
- `DELETE /api/clientes/:id` - Eliminar cliente

### Empleados
- `GET /api/empleados` - Listar empleados
- `GET /api/empleados/:id` - Obtener empleado por ID
- `POST /api/empleados` - Crear nuevo empleado
- `PATCH /api/empleados/:id` - Actualizar empleado
- `DELETE /api/empleados/:id` - Eliminar empleado

### Servicios
- `GET /api/servicios` - Listar servicios
- `GET /api/servicios/:id` - Obtener servicio por ID
- `POST /api/servicios` - Crear nuevo servicio
- `PATCH /api/servicios/:id` - Actualizar servicio
- `DELETE /api/servicios/:id` - Eliminar servicio

### Turnos
- `GET /api/turnos` - Listar turnos
- `GET /api/turnos/:id` - Obtener turno por ID
- `POST /api/turnos` - Crear nuevo turno
- `PATCH /api/turnos/:id` - Actualizar turno
- `DELETE /api/turnos/:id` - Eliminar turno

### Usuarios
- `GET /api/usuarios` - Listar usuarios
- `GET /api/usuarios/:id` - Obtener usuario por ID
- `POST /api/usuarios` - Crear nuevo usuario
- `PATCH /api/usuarios/:id` - Actualizar usuario
- `DELETE /api/usuarios/:id` - Eliminar usuario

## Empaquetado y Distribución

Para crear instaladores para distribución:

```bash
# Para todas las plataformas
npm run dist

# Para una plataforma específica
./build.sh win    # Windows
./build.sh mac    # macOS
./build.sh linux  # Linux
```

Los instaladores se generarán en la carpeta `dist/`.

## Actualizaciones Automáticas

La aplicación incluye soporte para actualizaciones automáticas mediante `electron-updater`. La configuración está lista para usar GitHub Releases como fuente de actualizaciones.

## Base de Datos

La aplicación utiliza SQLite como base de datos local, gestionada mediante Prisma ORM. La base de datos se almacena en el directorio userData del usuario, asegurando la privacidad y persistencia de los datos locales.

## Contribución

1. Haz un fork del proyecto
2. Crea una rama para tu característica (`git checkout -b feature/nueva-caracteristica`)
3. Haz commit de tus cambios (`git commit -am 'Añadir nueva característica'`)
4. Sube tus cambios (`git push origin feature/nueva-caracteristica`)
5. Crea un nuevo Pull Request

## Licencia

Este proyecto está licenciado bajo la Licencia MIT.