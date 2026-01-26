-- CreateTable
CREATE TABLE "Usuario" (
    "usuario_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "apellido" TEXT NOT NULL,
    "dni" TEXT,
    "user" TEXT NOT NULL,
    "pass" TEXT NOT NULL,
    "correo" TEXT,
    "rol_id" INTEGER NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'A',
    CONSTRAINT "Usuario_rol_id_fkey" FOREIGN KEY ("rol_id") REFERENCES "Rol" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Rol" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Cliente" (
    "cliente_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "apellido" TEXT NOT NULL,
    "telefono" TEXT,
    "email" TEXT
);

-- CreateTable
CREATE TABLE "Empleado" (
    "empleado_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "apellido" TEXT NOT NULL,
    "puesto" TEXT
);

-- CreateTable
CREATE TABLE "Servicio" (
    "servicio_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "precio" REAL NOT NULL,
    "duracion" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "Turno" (
    "turno_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "fecha_hora" DATETIME NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'pendiente',
    "cliente_id" INTEGER NOT NULL,
    "empleado_id" INTEGER NOT NULL,
    "servicio_id" INTEGER NOT NULL,
    CONSTRAINT "Turno_cliente_id_fkey" FOREIGN KEY ("cliente_id") REFERENCES "Cliente" ("cliente_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Turno_empleado_id_fkey" FOREIGN KEY ("empleado_id") REFERENCES "Empleado" ("empleado_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Turno_servicio_id_fkey" FOREIGN KEY ("servicio_id") REFERENCES "Servicio" ("servicio_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_user_key" ON "Usuario"("user");

-- CreateIndex
CREATE UNIQUE INDEX "Rol_nombre_key" ON "Rol"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Cliente_email_key" ON "Cliente"("email");
