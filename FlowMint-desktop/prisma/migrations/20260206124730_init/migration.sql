-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Usuario" (
    "usuario_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "apellido" TEXT NOT NULL,
    "dni" TEXT,
    "user" TEXT NOT NULL,
    "pass" TEXT NOT NULL,
    "correo" TEXT,
    "rol_id" INTEGER NOT NULL,
    "empleado_id" INTEGER,
    "estado" TEXT NOT NULL DEFAULT 'A',
    CONSTRAINT "Usuario_rol_id_fkey" FOREIGN KEY ("rol_id") REFERENCES "Rol" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Usuario_empleado_id_fkey" FOREIGN KEY ("empleado_id") REFERENCES "Empleado" ("empleado_id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Usuario" ("apellido", "correo", "dni", "estado", "nombre", "pass", "rol_id", "user", "usuario_id") SELECT "apellido", "correo", "dni", "estado", "nombre", "pass", "rol_id", "user", "usuario_id" FROM "Usuario";
DROP TABLE "Usuario";
ALTER TABLE "new_Usuario" RENAME TO "Usuario";
CREATE UNIQUE INDEX "Usuario_user_key" ON "Usuario"("user");
CREATE UNIQUE INDEX "Usuario_empleado_id_key" ON "Usuario"("empleado_id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
