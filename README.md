# FlowMint Desktop - Sistema de Gestión de Turnos

FlowMint Desktop es una aplicación de escritorio para la gestión de turnos, clientes, empleados y servicios. La aplicación se empaqueta como un instalador independiente para Windows, macOS y Linux.

## Características

- ✅ Gestión completa de clientes, empleados, servicios y turnos
- ✅ Base de datos local SQLite integrada
- ✅ Actualizaciones automáticas
- ✅ Interfaz web moderna integrada
- ✅ Empaquetado como aplicación de escritorio con Electron
- ✅ Instalador independiente para distribución fácil
- ✅ Asistente de IA integrado (funcionalidad simulada/local)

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

## Estructura del Proyecto

```
FlowMint/
├── FlowMint-desktop/        # Aplicación Electron completa
│   ├── main.js             # Proceso principal de Electron
│   ├── preload.js          # Proceso de precarga de Electron
│   ├── index.html          # Página principal de la aplicación
│   ├── database.js         # Manejo de base de datos SQLite
│   ├── prisma/
│   │   ├── schema.prisma   # Esquema de la base de datos
│   │   ├── seed.js         # Script de inicialización de datos
│   │   └── prisma.service.js # Servicio de Prisma
│   ├── frontend/           # Archivos de interfaz de usuario
│   ├── assets/             # Recursos estáticos
│   ├── build.sh            # Script de construcción
│   ├── dev.sh              # Script de desarrollo
│   └── package.json        # Configuración del proyecto
└── README.md               # Este archivo
```

## Licencia

Este proyecto está licenciado bajo la Licencia MIT.