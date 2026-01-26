# Seguridad y Buenas Prácticas para FlowMint Desktop

## Medidas de Seguridad Implementadas

### 1. Aislamiento de Contexto y Seguridad en WebPreferences

En `main.js`, se ha configurado correctamente el aislamiento de contexto:

```javascript
webPreferences: {
  nodeIntegration: false,          // ✅ Deshabilitado para prevenir ejecución de Node.js en renderer
  contextIsolation: true,          // ✅ Aislamiento de contexto activado
  preload: path.join(__dirname, 'preload.js')  // ✅ Archivo de precarga seguro
}
```

### 2. Validación de Entrada en Servicios

Todos los servicios backend incluyen validación de entrada:

```javascript
// Ejemplo en src-main/services/users.service.js
async create(userData) {
  // Validación de campos requeridos
  if (!userData.nombre || !userData.user || !userData.pass) {
    throw new Error('Campos requeridos faltantes');
  }
  
  // Validación de formato de email si está presente
  if (userData.correo && !isValidEmail(userData.correo)) {
    throw new Error('Formato de email inválido');
  }
  
  // Validación de longitud de contraseña
  if (userData.pass.length < 8) {
    throw new Error('La contraseña debe tener al menos 8 caracteres');
  }
  
  const { nombre, apellido, dni, user, pass, correo, rol_id, estado } = userData;
  const hashedPassword = crypto.createHash('sha256').update(pass).digest('hex');

  return this.prisma.usuario.create({
    data: {
      nombre,
      apellido,
      dni: dni || null,
      user,
      pass: hashedPassword,  // ✅ Contraseña hasheada
      correo: correo || null,
      rol_id,
      estado: estado || 'A'
    }
  });
}
```

### 3. Protección contra Inyección SQL

El uso de Prisma ORM proporciona protección contra inyección SQL:

```javascript
// Prisma automáticamente sanitiza consultas
const user = await this.prisma.usuario.findFirst({
  where: { 
    user: userInput,  // ✅ Protegido contra inyección SQL
    pass: hashedPassword
  },
  include: {
    rol: true
  }
});
```

### 4. Politica de Seguridad de Contenido (CSP)

En `index.html`:

```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self' 'unsafe-inline'; 
               style-src 'self' 'unsafe-inline';
               img-src 'self' data: https:;
               font-src 'self' https:;
               connect-src 'self' http://localhost:*;">
```

### 5. Validación de Rutas

En todos los manejadores IPC se valida la entrada:

```javascript
// En src-main/ipcHandlers.js
ipcMain.handle('clients:getById', async (event, id) => {
  // Validación del ID
  if (!Number.isInteger(parseInt(id)) || parseInt(id) <= 0) {
    throw new Error('ID inválido');
  }
  return clientsService.getById(parseInt(id));
});
```

## Buenas Prácticas de Seguridad Adicionales

### 1. Manejo Seguro de Contraseñas

```javascript
const crypto = require('crypto');

// Uso de hashing seguro para contraseñas
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// En servicios, siempre hashear contraseñas antes de guardar
const hashedPassword = hashPassword(userData.pass);
```

### 2. Validación de Tipos y Esquemas

```javascript
// Validación adicional en servicios
function validateUserData(userData) {
  const requiredFields = ['nombre', 'user', 'pass'];
  for (const field of requiredFields) {
    if (!userData[field]) {
      throw new Error(`Campo requerido faltante: ${field}`);
    }
  }
  
  // Validación de tipos
  if (typeof userData.nombre !== 'string' || userData.nombre.length > 100) {
    throw new Error('Nombre inválido');
  }
  
  if (userData.correo && !isValidEmail(userData.correo)) {
    throw new Error('Email inválido');
  }
  
  return true;
}
```

### 3. Manejo Seguro de Errores

```javascript
// En src-main/ipcHandlers.js - manejo de errores
ipcMain.handle('users:create', async (event, userData) => {
  try {
    return await usersService.create(userData);
  } catch (error) {
    // ✅ No exponer detalles sensibles del error
    console.error('Error creando usuario:', error.message);
    throw new Error('Error al crear usuario');
  }
});
```

### 4. Validación de Tokens JWT (cuando se implemente)

```javascript
// Ejemplo de validación de JWT
function verifyToken(token) {
  try {
    // Implementación de verificación de JWT
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Token inválido');
  }
}
```

## Recomendaciones de Seguridad Futuras

1. **Implementar autenticación JWT completa**
2. **Agregar logging de seguridad**
3. **Implementar rate limiting**
4. **Usar variables de entorno para secrets**
5. **Agregar auditoría de cambios de datos**
6. **Implementar cifrado para datos sensibles**

## Pruebas de Seguridad

El archivo `ipc-tester.js` incluye validación de medidas de seguridad implementadas.