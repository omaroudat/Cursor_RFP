#!/bin/bash

# HostGator Deployment Script
# Run this script on your server after uploading files

set -e  # Exit on error

echo "🚀 Starting RFP Evaluator KSA Deployment..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "⚠️  Warning: .env.local file not found!"
    echo "Creating .env.local from template..."
    cat > .env.local << EOF
# OpenAI API Key (REQUIRED)
OPENAI_API_KEY=your_openai_api_key_here

# Optional: Model selection
OPENAI_MODEL=gpt-4-turbo-preview

# Optional: Maximum file size in MB
MAX_FILE_SIZE_MB=20

# Production settings
PORT=3000
NODE_ENV=production
EOF
    echo "⚠️  Please edit .env.local and add your OpenAI API key before continuing."
    read -p "Press Enter to continue after updating .env.local..."
fi

# Create logs directory
mkdir -p logs

# Install dependencies
echo "📦 Installing dependencies..."
npm ci --production=false

# Build application
echo "🔨 Building application..."
npm run build

# Check if PM2 is installed
if ! command -v pm2 &> /dev/null; then
    echo "📦 Installing PM2..."
    npm install -g pm2
fi

# Stop existing PM2 process if running
pm2 stop rfp-evaluator-ksa 2>/dev/null || true
pm2 delete rfp-evaluator-ksa 2>/dev/null || true

# Start application with PM2
echo "🚀 Starting application with PM2..."
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

echo ""
echo "✅ Deployment complete!"
echo ""
echo "📊 Application Status:"
pm2 status

echo ""
echo "📝 Useful commands:"
echo "  View logs:      pm2 logs rfp-evaluator-ksa"
echo "  Restart app:    pm2 restart rfp-evaluator-ksa"
echo "  Stop app:       pm2 stop rfp-evaluator-ksa"
echo "  Monitor:        pm2 monit"
echo ""
echo "🌐 Application should be accessible at: http://localhost:3000"
echo "   (Make sure you've configured Nginx/Apache reverse proxy)"
echo ""
