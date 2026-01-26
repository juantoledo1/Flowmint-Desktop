#!/bin/bash

# Script para resetear la base de datos y aplicar el esquema correcto

echo "🔄 Reseteando base de datos..."

# Eliminar la base de datos actual
rm -f flowmint.db

# Generar el cliente de Prisma
npx prisma generate

# Aplicar migraciones para crear la base de datos con el esquema correcto
npx prisma migrate reset --force

# Opcional: ejecutar seed para datos iniciales
node prisma/seed.js

echo "✅ Base de datos reseteada y migrada correctamente"