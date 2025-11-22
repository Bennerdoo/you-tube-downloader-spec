#!/bin/bash

# Local development start script

echo "🚀 Starting YouTube Downloader..."

# Create required directories
mkdir -p /tmp/download-sessions
mkdir -p /tmp/video-downloads

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
  npm install
fi

# Start development server
npm run dev
