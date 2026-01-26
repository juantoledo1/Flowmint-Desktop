#!/bin/bash

# Script de build para FlowMint Desktop
# Este script compila y empaqueta la aplicación para diferentes plataformas

echo "🚀 Iniciando proceso de build para FlowMint Desktop..."

# Verificar si electron-builder está instalado
if ! command -v electron-builder &> /dev/null; then
    echo "❌ electron-builder no está instalado. Instalando..."
    npm install -g electron-builder
fi

# Compilar la aplicación para diferentes plataformas
echo "📦 Compilando la aplicación..."

# Opciones de build
BUILD_OPTIONS="--publish=never"

# Detectar plataforma y compilar
case "$1" in
    "win")
        echo "indows..."
        npx electron-builder --win --config $BUILD_OPTIONS
        ;;
    "mac")
        echo "ompilando para macOS..."
        npx electron-builder --mac --config $BUILD_OPTIONS
        ;;
    "linux")
        echo "ompilando para Linux..."
        npx electron-builder --linux --config $BUILD_OPTIONS
        ;;
    "all")
        echo "ompilando para todas las plataformas..."
        npx electron-builder --win --mac --linux --config $BUILD_OPTIONS
        ;;
    *)
        echo "ompilando para plataforma por defecto (multiplataforma)..."
        npx electron-builder --config $BUILD_OPTIONS
        ;;
esac

echo "✅ Proceso de build completado!"
echo "📁 Los archivos empaquetados están en la carpeta ./dist"