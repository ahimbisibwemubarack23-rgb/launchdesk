#!/bin/bash
# ============================================
# LAUNCHDESK PRE-DEPLOY SCRIPT
# Creates all necessary directories before Docker
# ============================================

echo "📁 Creating necessary directories..."

# Backend directories
mkdir -p backend/static
mkdir -p backend/media
mkdir -p backend/logs

# Frontend directories
mkdir -p frontend/public
mkdir -p frontend/.next/cache

# Nginx directories
mkdir -p nginx/sites
mkdir -p nginx/conf.d

# SSL directory
mkdir -p ssl

# Scripts directory
mkdir -p scripts

echo "✅ All directories created successfully!"

# Create a default nginx site config if it doesn't exist
if [ ! -f nginx/sites/launchdesk.conf ]; then
    echo "📝 Creating default Nginx site configuration..."
    cat > nginx/sites/launchdesk.conf << 'EOF'
server {
    listen 80;
    server_name launchdesk.online www.launchdesk.online 203.161.41.185;

    # Static file serving
    location /static/ {
        alias /static/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    location /media/ {
        alias /media/;
        expires 7d;
        add_header Cache-Control "public, immutable";
    }

    # Health check
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }

    # API routing
    location /api/ {
        proxy_pass http://backend:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Frontend
    location / {
        proxy_pass http://frontend:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF
    echo "✅ Default Nginx configuration created!"
fi

echo "✅ Pre-deploy setup complete!"