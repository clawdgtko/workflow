#!/bin/bash
# Launch Agent Dashboard

echo "🦞 Lancement du Agent Dashboard..."

# Check if node is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js n'est pas installé. Installe-le d'abord :"
    echo "   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -"
    echo "   sudo apt-get install -y nodejs"
    exit 1
fi

# Go to dashboard directory
cd "$(dirname "$0")"

# Install deps if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installation des dépendances..."
    npm install
fi

# Start server
echo "🚀 Démarrage du serveur..."
echo "   Le dashboard va s'ouvrir automatiquement dans votre navigateur"
echo "   URL: http://localhost:3000"
echo "   Mot de passe: admin123"
echo ""

# Open browser (Linux/Mac/Windows)
if command -v xdg-open &> /dev/null; then
    (sleep 2 && xdg-open http://localhost:3000) &
elif command -v open &> /dev/null; then
    (sleep 2 && open http://localhost:3000) &
elif command -v start &> /dev/null; then
    (sleep 2 && start http://localhost:3000) &
fi

node server.js