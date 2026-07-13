#!/bin/bash
# ============================================
# LAUNCHDESK DEPLOYMENT SCRIPT
# For Hostinger VPS - Ubuntu 24.04
# ============================================

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}LaunchDesk Deployment Script v2.0${NC}"
echo -e "${BLUE}========================================${NC}"

# Check if .env file exists
if [ ! -f .env ]; then
    echo -e "${RED}Error: .env file not found!${NC}"
    echo "Create .env from .env.example first."
    echo "Run: cp .env.example .env && nano .env"
    exit 1
fi

# Run pre-deploy setup
echo -e "${YELLOW}Running pre-deploy setup...${NC}"
./scripts/pre-deploy.sh

# Load environment variables
source .env

# Build and deploy with Docker
echo -e "${YELLOW}Building and starting containers...${NC}"
docker compose -f docker-compose.yml down 2>/dev/null || true
docker compose -f docker-compose.yml build --parallel
docker compose -f docker-compose.yml up -d

# Wait for services to be healthy
echo -e "${YELLOW}Waiting for services to be ready (30 seconds)...${NC}"
sleep 30

# Check service status
echo -e "${YELLOW}Checking service status...${NC}"
docker compose -f docker-compose.yml ps

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Deployment Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e "Frontend: ${GREEN}http://203.161.41.185${NC}"
echo -e "API:      ${GREEN}http://203.161.41.185/api${NC}"
echo -e "Health:   ${GREEN}http://203.161.41.185/health${NC}"
echo -e ""
echo -e "${BLUE}To view logs:${NC} docker compose -f docker-compose.yml logs -f"
echo -e "${BLUE}To stop:${NC}      docker compose -f docker-compose.yml down"
echo -e "${BLUE}To restart:${NC}   docker compose -f docker-compose.yml restart"

# Remind about SSL
echo -e ""
echo -e "${YELLOW}⚠️ SSL/HTTPS Setup:${NC}"
echo -e "Once DNS propagates, run:"
echo -e "${BLUE}sudo certbot certonly --standalone -d launchdesk.online -d www.launchdesk.online${NC}"
echo -e "Then copy certificates to ssl/ and restart Nginx."