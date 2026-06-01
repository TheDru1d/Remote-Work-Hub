#!/bin/bash

# Remote Work Hub - Project Verification Script
# This script verifies that all project files have been created correctly

echo "🔍 Remote Work Hub - Project Verification"
echo "=========================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $1"
        return 0
    else
        echo -e "${RED}✗${NC} $1"
        return 1
    fi
}

check_dir() {
    if [ -d "$1" ]; then
        echo -e "${GREEN}✓${NC} $1/"
        return 0
    else
        echo -e "${RED}✗${NC} $1/"
        return 1
    fi
}

echo "📁 Backend Structure:"
check_dir "backend"
check_dir "backend/config"
check_dir "backend/controllers"
check_dir "backend/models"
check_dir "backend/routes"
check_dir "backend/middleware"
check_dir "backend/sockets"
check_dir "backend/utils"
check_file "backend/server.js"
check_file "backend/package.json"
check_file "backend/Dockerfile"
echo ""

echo "📁 Frontend Structure:"
check_dir "frontend"
check_dir "frontend/src"
check_dir "frontend/src/pages"
check_dir "frontend/src/components"
check_dir "frontend/src/services"
check_dir "frontend/src/context"
check_dir "frontend/src/hooks"
check_dir "frontend/src/utils"
check_dir "frontend/public"
check_file "frontend/src/App.js"
check_file "frontend/src/index.js"
check_file "frontend/package.json"
check_file "frontend/Dockerfile"
echo ""

echo "📁 Configuration:"
check_file ".env.example"
check_file "docker-compose.yml"
check_file "package.json"
check_file ".gitignore"
echo ""

echo "📁 Documentation:"
check_file "README.md"
check_file "QUICKSTART.md"
check_file "SETUP_COMPLETE.md"
check_file ".github/copilot-instructions.md"
echo ""

echo "📁 VS Code Configuration:"
check_file ".vscode/tasks.json"
check_file ".vscode/settings.json"
check_file ".vscode/extensions.json"
echo ""

echo "📦 Dependencies:"
if [ -d "node_modules" ]; then
    echo -e "${GREEN}✓${NC} Root packages installed"
else
    echo -e "${RED}✗${NC} Root packages not installed"
fi

if [ -d "backend/node_modules" ]; then
    echo -e "${GREEN}✓${NC} Backend packages installed"
else
    echo -e "${RED}✗${NC} Backend packages not installed"
fi

if [ -d "frontend/node_modules" ]; then
    echo -e "${GREEN}✓${NC} Frontend packages installed"
else
    echo -e "${RED}✗${NC} Frontend packages not installed"
fi
echo ""

echo "🎉 Verification Complete!"
echo ""
echo "Next Steps:"
echo "1. Copy .env.example to .env and configure credentials"
echo "2. Start MongoDB and Redis"
echo "3. Run: npm run dev"
echo "4. Access: http://localhost:3000"
echo ""
