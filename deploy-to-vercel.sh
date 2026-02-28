#!/bin/bash

echo "🚀 Deploying Stogrow to Vercel..."
echo "=================================="
echo ""

# Check if vercel is installed
if ! command -v vercel &> /dev/null; then
    echo "📦 Installing Vercel CLI..."
    npm install -g vercel
fi

echo "✅ Vercel CLI ready"
echo ""
echo "🔐 You'll need to:"
echo "   1. Login to Vercel (browser will open)"
echo "   2. Answer a few setup questions"
echo ""
echo "Starting deployment..."
echo ""

# Deploy to Vercel
cd client
vercel --prod

echo ""
echo "=================================="
echo "✅ Deployment complete!"
echo ""
echo "📝 Next steps:"
echo "1. Set up MongoDB Atlas (free): https://www.mongodb.com/cloud/atlas"
echo "2. Deploy backend to Render: https://render.com"
echo "3. Update VITE_API_URL in Vercel dashboard"
echo ""
echo "See DEPLOYMENT.md for detailed instructions"
