#!/bin/bash

# Stogrow Deployment Helper Script
# This script helps prepare your project for deployment

echo "🚀 Stogrow Deployment Helper"
echo "=============================="
echo ""

# Check if git is initialized
if [ ! -d .git ]; then
    echo "📦 Initializing Git repository..."
    git init
    echo "✅ Git initialized"
else
    echo "✅ Git already initialized"
fi

# Check if .gitignore exists
if [ ! -f .gitignore ]; then
    echo "⚠️  Warning: .gitignore not found!"
else
    echo "✅ .gitignore exists"
fi

# Check if environment files exist
echo ""
echo "🔍 Checking environment files..."

if [ -f client/.env ]; then
    echo "✅ client/.env exists"
else
    echo "⚠️  client/.env missing - creating from example..."
    cp client/.env.example client/.env 2>/dev/null || echo "❌ client/.env.example not found"
fi

if [ -f server/.env ]; then
    echo "✅ server/.env exists"
else
    echo "⚠️  server/.env missing - creating from example..."
    cp server/.env.example server/.env 2>/dev/null || echo "❌ server/.env.example not found"
fi

# Build test
echo ""
echo "🔨 Testing production build..."
cd client
npm run build
if [ $? -eq 0 ]; then
    echo "✅ Production build successful!"
    echo "📊 Build size:"
    du -sh dist/
else
    echo "❌ Build failed! Please fix errors before deploying."
    exit 1
fi
cd ..

# Summary
echo ""
echo "=============================="
echo "✅ Pre-deployment checks complete!"
echo ""
echo "📋 Next Steps:"
echo "1. Create MongoDB Atlas database (see DEPLOYMENT.md)"
echo "2. Push code to GitHub:"
echo "   git add ."
echo "   git commit -m 'Ready for deployment'"
echo "   git push"
echo "3. Deploy backend to Render"
echo "4. Deploy frontend to Vercel"
echo ""
echo "📖 Full guide: See DEPLOYMENT.md"
echo "=============================="
