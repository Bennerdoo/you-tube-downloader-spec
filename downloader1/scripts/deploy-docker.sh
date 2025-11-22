#!/bin/bash

# Deploy with Docker
# Usage: ./scripts/deploy-docker.sh [registry] [image-name] [tag]

REGISTRY=${1:-localhost}
IMAGE_NAME=${2:-youtube-downloader}
TAG=${3:-latest}

echo "📦 Building Docker image..."
docker build -t $REGISTRY/$IMAGE_NAME:$TAG .

echo "📤 Pushing to registry..."
docker push $REGISTRY/$IMAGE_NAME:$TAG

echo "✅ Docker deployment complete!"
echo "Image: $REGISTRY/$IMAGE_NAME:$TAG"
