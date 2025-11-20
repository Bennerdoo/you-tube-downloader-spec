FROM node:16-alpine AS builder

WORKDIR /app

# Install system dependencies for video processing
RUN apk add --no-cache \
  python3 \
  ffmpeg \
  curl

# Install yt-dlp
#RUN pip install yt-dlp

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci

# Copy source
COPY . .

# Build Next.js app
#RUN npm run build

# Production image
FROM node:18-alpine

WORKDIR /app

# Install runtime dependencies
#RUN apk add --no-cache \
 # python3 \
 # ffmpeg \
 # curl
 # Install dependencies
RUN apk add --no-cache \
    python3 \
    py3-pip \
    ffmpeg \
    curl

# Install yt-dlp
RUN pip3 install yt-dlp


  # Install pip, then yt-dlp
RUN apk add --no-cache py3-pip && pip3 install yt-dlp


# Copy built app from builder
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package*.json ./

# Install production dependencies only
RUN npm ci --only=production

# Create temp directory
RUN mkdir -p /tmp/download-sessions /tmp/video-downloads

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/api/health || exit 1

# Start app
CMD ["npm", "start"]
