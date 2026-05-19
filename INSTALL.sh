#!/bin/bash
echo "=== RecSys AI - Installation ==="
echo ""

echo "1. Installation du Backend..."
cd backend && npm install && cd ..
echo "✅ Backend installé"
echo ""

echo "2. Installation du Frontend (Vite)..."
cd frontend && npm install && cd ..
echo "✅ Frontend installé"
echo ""

echo "==================================="
echo "✅ Installation terminée !"
echo ""
echo "Pour lancer le projet (2 terminaux):"
echo "  Terminal 1 → cd backend && npm run dev"
echo "  Terminal 2 → cd frontend && npm run dev"
echo ""
echo "URLs:"
echo "  Site         : http://localhost:5173"
echo "  Admin        : http://localhost:5173/admin"
echo "  Admin login  : admin@recsys-ai.io"  
echo "  Admin pass   : Rcs@Admin7#Ai2025!"
echo "==================================="
