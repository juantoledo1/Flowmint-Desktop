#!/bin/bash

# Script de build para producción de FlowMint Desktop
# Este script prepara la aplicación para distribución

set -e  # Salir si algún comando falla

echo "🚀 Iniciando proceso de build para producción..."

# Verificar si estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    echo "❌ Error: No se encontró package.json. Asegúrate de estar en el directorio FlowMint-desktop."
    exit 1
fi

# Verificar si electron-builder está instalado
if ! command -v electron-builder &> /dev/null; then
    echo "❌ electron-builder no está instalado. Instalando..."
    npm install -g electron-builder
fi

# Limpiar builds anteriores
echo "🧹 Limpiando builds anteriores..."
if [ -d "dist" ]; then
    rm -rf dist
fi

# Asegurarse de que la base de datos esté inicializada
echo "💾 Inicializando base de datos..."
npm run prisma:generate
npm run prisma:seed

# Compilar la aplicación para todas las plataformas
echo "📦 Compilando la aplicación para todas las plataformas..."

# Opciones de build
BUILD_OPTIONS="--publish=never"

case "$1" in
    "win")
        echo "indows..."
        electron-builder --win --config $BUILD_OPTIONS
        ;;
    "mac")
        echo "ompilando para macOS..."
        electron-builder --mac --config $BUILD_OPTIONS
        ;;
    "linux")
        echo "ompilando para Linux..."
        electron-builder --linux --config $BUILD_OPTIONS
        ;;
    "all"|"prod"|*)
        echo "ompilando para todas las plataformas (predeterminado)..."
        electron-builder --win --mac --linux --config $BUILD_OPTIONS
        ;;
esac

echo "✅ Proceso de build completado exitosamente!"
echo ""
echo "📁 Los archivos empaquetados están en la carpeta ./dist"
echo "📋 Contenido de la carpeta dist:"
ls -la dist/

echo ""
echo "🎉 ¡FlowMint Desktop está listo para distribución!"