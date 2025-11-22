#!/bin/bash

# Deploy to Vercel
# Requires: VERCEL_TOKEN environment variable

echo "📦 Building for Vercel deployment..."

# Install dependencies
npm install

# Build
npm run build

# Deploy
npx vercel deploy --prod --token $VERCEL_TOKEN

echo "✅ Deployment complete!"
