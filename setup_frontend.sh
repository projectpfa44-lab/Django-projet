#!/bin/bash
# EduFlow Frontend Setup Script

echo "🎨 EduFlow — Setup Frontend React"
echo "================================="

cd "$(dirname "$0")/frontend"

echo "📥 Installation des dépendances npm..."
npm install

echo ""
echo "✅ Setup frontend terminé !"
echo ""
echo "🚀 Pour démarrer le frontend :"
echo "   cd frontend"
echo "   npm run dev"
echo ""
echo "🌐 L'application sera accessible sur : http://localhost:5173"
