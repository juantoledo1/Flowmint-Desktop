#!/bin/bash

# Script de desarrollo para FlowMint Desktop
# Este script inicia la aplicación en modo desarrollo

echo "🎮 Iniciando FlowMint Desktop en modo desarrollo..."

# Verificar si electron está instalado
if ! command -v electron &> /dev/null; then
    echo "❌ electron no está instalado globalmente. Instalando..."
    npm install -g electron
fi

# Iniciar la aplicación
echo "🚀 Iniciando aplicación..."
npx electron .