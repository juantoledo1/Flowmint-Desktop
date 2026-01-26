# Documentación de la API - FlowMint Desktop

## Descripción General

La aplicación FlowMint Desktop incluye un servidor backend Express integrado que expone una API RESTful para gestionar clientes, empleados, servicios y turnos. La API está diseñada para trabajar con la base de datos local SQLite a través de Prisma ORM.

## Información del Servidor

- **URL Base**: `http://localhost:8080/api`
- **Protocolo**: HTTP
- **Formato de Datos**: JSON
- **Autenticación**: JWT Bearer Token (en futuras versiones)

## Convenciones de la API

- Todas las respuestas JSON incluyen un objeto con los datos o un mensaje de error
- Los códigos de estado HTTP siguen las convenciones REST
- Las fechas se manejan en formato ISO 8601

## Códigos de Estado HTTP

- `200 OK` - Solicitud exitosa
- `201 Created` - Recurso creado exitosamente
- `400 Bad Request` - Solicitud inválida
- `401 Unauthorized` - Autenticación requerida o fallida
- `404 Not Found` - Recurso no encontrado
- `500 Internal Server Error` - Error interno del servidor

---

## Autenticación

### Iniciar Sesión
- **Endpoint**: `POST /api/auth/login`
- **Descripción**: Autentica un usuario y devuelve un token JWT
- **Cuerpo de la solicitud**:
```json
{
  "username": "string",
  "password": "string"
}
```
- **Respuesta exitosa (200)**:
```json
{
  "success": true,
  "user": {
    "id": 1,
    "username": "admin",
    "rol": "administrador"
  },
  "token": "jwt-token-string"
}
```
- **Respuesta de error (401)**:
```json
{
  "success": false,
  "message": "Credenciales inválidas"
}
```

### Obtener Perfil de Usuario
- **Endpoint**: `GET /api/auth/profile`
- **Descripción**: Obtiene la información del usuario autenticado
- **Encabezados requeridos**: `Authorization: Bearer {token}`
- **Respuesta (200)**:
```json
{
  "id": 1,
  "username": "admin",
  "rol": "administrador"
}
```

---

## Gestión de Clientes

### Listar Clientes
- **Endpoint**: `GET /api/clientes`
- **Descripción**: Obtiene todos los clientes ordenados por nombre y apellido
- **Parámetros**: Ninguno
- **Respuesta (200)**:
```json
[
  {
    "id": 1,
    "nombre": "Juan",
    "apellido": "Pérez",
    "email": "juan.perez@ejemplo.com",
    "telefono": "+1234567890",
    "direccion": "Calle Falsa 123",
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-01T00:00:00.000Z"
  }
]
```

### Obtener Cliente por ID
- **Endpoint**: `GET /api/clientes/:id`
- **Descripción**: Obtiene un cliente específico por su ID
- **Parámetros de ruta**: `id` (número)
- **Respuesta (200)**:
```json
{
  "id": 1,
  "nombre": "Juan",
  "apellido": "Pérez",
  "email": "juan.perez@ejemplo.com",
  "telefono": "+1234567890",
  "direccion": "Calle Falsa 123",
  "createdAt": "2023-01-01T00:00:00.000Z",
  "updatedAt": "2023-01-01T00:00:00.000Z"
}
```

### Crear Cliente
- **Endpoint**: `POST /api/clientes`
- **Descripción**: Crea un nuevo cliente
- **Cuerpo de la solicitud**:
```json
{
  "nombre": "string",
  "apellido": "string",
  "email": "string",
  "telefono": "string", // opcional
  "direccion": "string" // opcional
}
```
- **Respuesta exitosa (201)**:
```json
{
  "id": 1,
  "message": "Cliente agregado correctamente"
}
```

### Actualizar Cliente
- **Endpoint**: `PATCH /api/clientes/:id`
- **Descripción**: Actualiza un cliente existente
- **Parámetros de ruta**: `id` (número)
- **Cuerpo de la solicitud**:
```json
{
  "nombre": "string", // opcional
  "apellido": "string", // opcional
  "email": "string", // opcional
  "telefono": "string", // opcional
  "direccion": "string" // opcional
}
```
- **Respuesta (200)**:
```json
{
  "message": "Cliente actualizado correctamente"
}
```

### Eliminar Cliente
- **Endpoint**: `DELETE /api/clientes/:id`
- **Descripción**: Elimina un cliente por su ID
- **Parámetros de ruta**: `id` (número)
- **Respuesta (200)**:
```json
{
  "message": "Cliente eliminado correctamente"
}
```

---

## Gestión de Empleados

### Listar Empleados
- **Endpoint**: `GET /api/empleados`
- **Descripción**: Obtiene todos los empleados ordenados por nombre y apellido
- **Respuesta (200)**:
```json
[
  {
    "id": 1,
    "nombre": "María",
    "apellido": "González",
    "email": "maria.gonzalez@ejemplo.com",
    "telefono": "+1234567890",
    "especialidad": "Estilista Senior",
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-01T00:00:00.000Z"
  }
]
```

### Obtener Empleado por ID
- **Endpoint**: `GET /api/empleados/:id`
- **Descripción**: Obtiene un empleado específico por su ID
- **Parámetros de ruta**: `id` (número)
- **Respuesta (200)**:
```json
{
  "id": 1,
  "nombre": "María",
  "apellido": "González",
  "email": "maria.gonzalez@ejemplo.com",
  "telefono": "+1234567890",
  "especialidad": "Estilista Senior",
  "createdAt": "2023-01-01T00:00:00.000Z",
  "updatedAt": "2023-01-01T00:00:00.000Z"
}
```

### Crear Empleado
- **Endpoint**: `POST /api/empleados`
- **Descripción**: Crea un nuevo empleado
- **Cuerpo de la solicitud**:
```json
{
  "nombre": "string",
  "apellido": "string",
  "email": "string",
  "telefono": "string", // opcional
  "especialidad": "string" // opcional
}
```
- **Respuesta exitosa (201)**:
```json
{
  "id": 1,
  "message": "Empleado agregado correctamente"
}
```

### Actualizar Empleado
- **Endpoint**: `PATCH /api/empleados/:id`
- **Descripción**: Actualiza un empleado existente
- **Parámetros de ruta**: `id` (número)
- **Cuerpo de la solicitud**:
```json
{
  "nombre": "string", // opcional
  "apellido": "string", // opcional
  "email": "string", // opcional
  "telefono": "string", // opcional
  "especialidad": "string" // opcional
}
```
- **Respuesta (200)**:
```json
{
  "message": "Empleado actualizado correctamente"
}
```

### Eliminar Empleado
- **Endpoint**: `DELETE /api/empleados/:id`
- **Descripción**: Elimina un empleado por su ID
- **Parámetros de ruta**: `id` (número)
- **Respuesta (200)**:
```json
{
  "message": "Empleado eliminado correctamente"
}
```

---

## Gestión de Servicios

### Listar Servicios
- **Endpoint**: `GET /api/servicios`
- **Descripción**: Obtiene todos los servicios ordenados por nombre
- **Respuesta (200)**:
```json
[
  {
    "id": 1,
    "nombre": "Corte de Cabello",
    "descripcion": "Corte de cabello completo",
    "duracion": 30,
    "precio": 15.00,
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-01T00:00:00.000Z"
  }
]
```

### Obtener Servicio por ID
- **Endpoint**: `GET /api/servicios/:id`
- **Descripción**: Obtiene un servicio específico por su ID
- **Parámetros de ruta**: `id` (número)
- **Respuesta (200)**:
```json
{
  "id": 1,
  "nombre": "Corte de Cabello",
  "descripcion": "Corte de cabello completo",
  "duracion": 30,
  "precio": 15.00,
  "createdAt": "2023-01-01T00:00:00.000Z",
  "updatedAt": "2023-01-01T00:00:00.000Z"
}
```

### Crear Servicio
- **Endpoint**: `POST /api/servicios`
- **Descripción**: Crea un nuevo servicio
- **Cuerpo de la solicitud**:
```json
{
  "nombre": "string",
  "descripcion": "string", // opcional
  "duracion": "number", // duración en minutos
  "precio": "number"
}
```
- **Respuesta exitosa (201)**:
```json
{
  "id": 1,
  "message": "Servicio agregado correctamente"
}
```

### Actualizar Servicio
- **Endpoint**: `PATCH /api/servicios/:id`
- **Descripción**: Actualiza un servicio existente
- **Parámetros de ruta**: `id` (número)
- **Cuerpo de la solicitud**:
```json
{
  "nombre": "string", // opcional
  "descripcion": "string", // opcional
  "duracion": "number", // opcional
  "precio": "number" // opcional
}
```
- **Respuesta (200)**:
```json
{
  "message": "Servicio actualizado correctamente"
}
```

### Eliminar Servicio
- **Endpoint**: `DELETE /api/servicios/:id`
- **Descripción**: Elimina un servicio por su ID
- **Parámetros de ruta**: `id` (número)
- **Respuesta (200)**:
```json
{
  "message": "Servicio eliminado correctamente"
}
```

---

## Gestión de Turnos

### Listar Turnos
- **Endpoint**: `GET /api/turnos`
- **Descripción**: Obtiene todos los turnos con información relacionada
- **Respuesta (200)**:
```json
[
  {
    "id": 1,
    "clienteId": 1,
    "empleadoId": 1,
    "servicioId": 1,
    "fechaHora": "2023-01-01T10:00:00.000Z",
    "estado": "confirmado",
    "cliente": {
      "id": 1,
      "nombre": "Juan",
      "apellido": "Pérez"
    },
    "empleado": {
      "id": 1,
      "nombre": "María",
      "apellido": "González"
    },
    "servicio": {
      "id": 1,
      "nombre": "Corte de Cabello"
    },
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-01T00:00:00.000Z"
  }
]
```

### Obtener Turno por ID
- **Endpoint**: `GET /api/turnos/:id`
- **Descripción**: Obtiene un turno específico por su ID
- **Parámetros de ruta**: `id` (número)
- **Respuesta (200)**:
```json
{
  "id": 1,
  "clienteId": 1,
  "empleadoId": 1,
  "servicioId": 1,
  "fechaHora": "2023-01-01T10:00:00.000Z",
  "estado": "confirmado",
  "cliente": {
    "id": 1,
    "nombre": "Juan",
    "apellido": "Pérez"
  },
  "empleado": {
    "id": 1,
    "nombre": "María",
    "apellido": "González"
  },
  "servicio": {
    "id": 1,
    "nombre": "Corte de Cabello"
  },
  "createdAt": "2023-01-01T00:00:00.000Z",
  "updatedAt": "2023-01-01T00:00:00.000Z"
}
```

### Crear Turno
- **Endpoint**: `POST /api/turnos`
- **Descripción**: Crea un nuevo turno
- **Cuerpo de la solicitud**:
```json
{
  "clienteId": "number",
  "empleadoId": "number",
  "servicioId": "number",
  "fechaHora": "string", // formato ISO 8601
  "estado": "string" // opcional, valor por defecto: "pendiente"
}
```
- **Respuesta exitosa (201)**:
```json
{
  "id": 1,
  "message": "Turno agregado correctamente"
}
```

### Actualizar Turno
- **Endpoint**: `PATCH /api/turnos/:id`
- **Descripción**: Actualiza un turno existente
- **Parámetros de ruta**: `id` (número)
- **Cuerpo de la solicitud**:
```json
{
  "clienteId": "number", // opcional
  "empleadoId": "number", // opcional
  "servicioId": "number", // opcional
  "fechaHora": "string", // opcional, formato ISO 8601
  "estado": "string" // opcional
}
```
- **Respuesta (200)**:
```json
{
  "message": "Turno actualizado correctamente"
}
```

### Eliminar Turno
- **Endpoint**: `DELETE /api/turnos/:id`
- **Descripción**: Elimina un turno por su ID
- **Parámetros de ruta**: `id` (número)
- **Respuesta (200)**:
```json
{
  "message": "Turno eliminado correctamente"
}
```

---

## Gestión de Usuarios

### Listar Usuarios
- **Endpoint**: `GET /api/usuarios`
- **Descripción**: Obtiene todos los usuarios con su rol
- **Respuesta (200)**:
```json
[
  {
    "id": 1,
    "username": "admin",
    "rol_nombre": "administrador",
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-01T00:00:00.000Z"
  }
]
```

### Obtener Usuario por ID
- **Endpoint**: `GET /api/usuarios/:id`
- **Descripción**: Obtiene un usuario específico por su ID
- **Parámetros de ruta**: `id` (número)
- **Respuesta (200)**:
```json
{
  "id": 1,
  "username": "admin",
  "rol_nombre": "administrador",
  "createdAt": "2023-01-01T00:00:00.000Z",
  "updatedAt": "2023-01-01T00:00:00.000Z"
}
```

### Crear Usuario
- **Endpoint**: `POST /api/usuarios`
- **Descripción**: Crea un nuevo usuario
- **Cuerpo de la solicitud**:
```json
{
  "username": "string",
  "password": "string",
  "rolId": "number"
}
```
- **Respuesta exitosa (201)**:
```json
{
  "id": 1,
  "message": "Usuario agregado correctamente"
}
```

### Actualizar Usuario
- **Endpoint**: `PATCH /api/usuarios/:id`
- **Descripción**: Actualiza un usuario existente
- **Parámetros de ruta**: `id` (número)
- **Cuerpo de la solicitud**:
```json
{
  "username": "string", // opcional
  "password": "string", // opcional
  "rolId": "number" // opcional
}
```
- **Respuesta (200)**:
```json
{
  "message": "Usuario actualizado correctamente"
}
```

### Eliminar Usuario
- **Endpoint**: `DELETE /api/usuarios/:id`
- **Descripción**: Elimina un usuario por su ID
- **Parámetros de ruta**: `id` (número)
- **Respuesta (200)**:
```json
{
  "message": "Usuario eliminado correctamente"
}
```

---

## Errores Comunes

### Error de Conexión
- **Causa**: El servidor backend no está corriendo
- **Solución**: Asegúrate de que la aplicación esté ejecutándose

### Error 404
- **Causa**: El endpoint no existe o la URL es incorrecta
- **Solución**: Verifica la URL y los parámetros

### Error 500
- **Causa**: Error interno del servidor
- **Solución**: Revisa los logs del servidor para más detalles

---

## Consideraciones de Seguridad

- La API está diseñada para ser usada localmente dentro de la aplicación de escritorio
- No hay autenticación implementada en esta versión (futura implementación)
- La base de datos es local y solo accesible desde la aplicación
- Los datos se almacenan localmente en el equipo del usuario