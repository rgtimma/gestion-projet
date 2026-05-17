#!/bin/bash
echo "=== Démarrage Gestion Projet ==="

# Démarrer PostgreSQL
sudo service postgresql start

# Démarrer le backend
echo "Démarrage du backend NestJS..."
cd /mnt/c/Users/PC/Documents/claude_projet/Gestion_Projet/backend
npm run start:dev &
BACKEND_PID=$!

# Attendre que le backend soit prêt
sleep 5

# Démarrer le frontend
echo "Démarrage du frontend Angular..."
cd /mnt/c/Users/PC/Documents/claude_projet/Gestion_Projet/frontend
ng serve &
FRONTEND_PID=$!

echo ""
echo "=== Application démarrée ==="
echo "Backend  : http://localhost:3000/api"
echo "Frontend : http://localhost:4200"
echo ""
echo "Appuyer sur Ctrl+C pour arrêter"

wait $BACKEND_PID $FRONTEND_PID
