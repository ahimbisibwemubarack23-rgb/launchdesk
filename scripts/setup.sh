#!/bin/bash
# ============================================
# LAUNCHDESK INITIAL SETUP SCRIPT
# For Hostinger VPS - Ubuntu 24.04
# ============================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}LaunchDesk Initial Setup v1.0${NC}"
echo -e "${BLUE}========================================${NC}"

# Check if running as root
if [ "$EUID" -eq 0 ]; then 
    echo -e "${RED}Please run this script as a regular user (not root)${NC}"
    exit 1
fi

# 1. Update System
echo -e "${YELLOW}Step 1: Updating system packages...${NC}"
sudo apt update
sudo apt upgrade -y

# 2. Install Docker
echo -e "${YELLOW}Step 2: Installing Docker...${NC}"
if ! command -v docker &> /dev/null; then
    sudo apt install -y apt-transport-https ca-certificates curl software-properties-common
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
    sudo apt update
    sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
    sudo usermod -aG docker $USER
    echo -e "${GREEN}Docker installed successfully${NC}"
else
    echo -e "${GREEN}Docker already installed${NC}"
fi

# 3. Install Git
echo -e "${YELLOW}Step 3: Installing Git...${NC}"
if ! command -v git &> /dev/null; then
    sudo apt install -y git
    echo -e "${GREEN}Git installed successfully${NC}"
else
    echo -e "${GREEN}Git already installed${NC}"
fi

# 4. Install Certbot (for SSL)
echo -e "${YELLOW}Step 4: Installing Certbot...${NC}"
if ! command -v certbot &> /dev/null; then
    sudo apt install -y certbot
    echo -e "${GREEN}Certbot installed successfully${NC}"
else
    echo -e "${GREEN}Certbot already installed${NC}"
fi

# 5. Create project directory
echo -e "${YELLOW}Step 5: Creating project directory...${NC}"
mkdir -p ~/launchdesk
cd ~/launchdesk

# 6. Create necessary directories
echo -e "${YELLOW}Step 6: Creating necessary directories...${NC}"
mkdir -p backend/logs backend/static backend/media
mkdir -p frontend/public
mkdir -p nginx/sites
mkdir -p ssl
mkdir -p scripts

# 7. Create .env file if it doesn't exist
echo -e "${YELLOW}Step 7: Setting up environment variables...${NC}"
if [ ! -f .env ]; then
    cat > .env << 'EOF'
# ============================================
# LAUNCHDESK ENVIRONMENT VARIABLES
# ============================================

# Application
NODE_ENV=production
APP_URL=https://launchdesk.online
FRONTEND_URL=https://launchdesk.online
API_URL=https://launchdesk.online/api
CORS_ORIGIN=https://launchdesk.online

# Security (Generate these with: openssl rand -base64 32)
JWT_SECRET=CHANGE_THIS_TO_RANDOM_STRING
APP_SECRET=CHANGE_THIS_TO_RANDOM_STRING

# Database
DB_PASSWORD=CHANGE_THIS_TO_STRONG_PASSWORD

# Redis Cache
REDIS_PASSWORD=CHANGE_THIS_TO_STRONG_PASSWORD

# Email (Gmail App Password)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=ahimbisibwemubarack23@gmail.com
SMTP_PASS=nfkp quyu kdsw khyz

# Sender Email Addresses
EMAIL_FROM_SYSTEM=system@launchdesk.online
EMAIL_FROM_NO_REPLY=no-reply@launchdesk.online
EMAIL_FROM_INFO=info@launchdesk.online
EMAIL_FROM_ADMIN=admin@launchdesk.online
EOF
    echo -e "${YELLOW}⚠️ Please edit ~/launchdesk/.env and update the values!${NC}"
else
    echo -e "${GREEN}.env file already exists${NC}"
fi

# 8. Generate SSL certificates (optional)
echo -e "${YELLOW}Step 8: Setting up SSL certificates...${NC}"
echo -e "${YELLOW}⚠️ You will need to run Certbot after DNS is configured:${NC}"
echo -e "${BLUE}sudo certbot certonly --standalone -d launchdesk.online -d www.launchdesk.online${NC}"

# 9. Make scripts executable
echo -e "${YELLOW}Step 9: Making scripts executable...${NC}"
find . -name "*.sh" -exec chmod +x {} \; 2>/dev/null || true

# 10. Final message
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Setup Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e ""
echo -e "${BLUE}Next Steps:${NC}"
echo -e "1. ${YELLOW}Edit ~/launchdesk/.env${NC} with your values"
echo -e "2. ${YELLOW}Generate JWT_SECRET and APP_SECRET${NC}:"
echo -e "   ${BLUE}openssl rand -base64 32${NC}"
echo -e "3. ${YELLOW}Generate strong passwords for DB and Redis${NC}"
echo -e "4. ${YELLOW}Copy your application code${NC} to ~/launchdesk"
echo -e "5. ${YELLOW}Run deployment${NC}: ${BLUE}./scripts/deploy.sh${NC}"
echo -e ""
echo -e "${BLUE}To view logs:${NC} docker compose -f docker-compose.yml logs -f"
echo -e "${BLUE}To stop:${NC} docker compose -f docker-compose.yml down"