FROM node:20-slim AS builder

WORKDIR /app

# Install system dependencies for video processing
RUN apt-get update && apt-get install -y --no-install-recommends \
  python3 \
  python3-pip \
  ffmpeg \
  curl \
  && rm -rf /var/lib/apt/lists/*

# Install yt-dlp
RUN pip3 install --break-system-packages yt-dlp

# ... inside the system package installation RUN apt-get update ...
# (or in a separate RUN command right after system packages are installed)

# Fix: Ensure yt-dlp can find a JS runtime (Node.js)
RUN ln -sf "$(which node)" /usr/bin/node
# OR (if you prefer a package install)
# RUN apt-get update && apt-get install -y --no-install-recommends javascript-common && rm -rf /var/lib/apt/lists/*

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci

# Copy source
COPY . .

# Build Next.js app
RUN npm run build

FROM node:20-slim

WORKDIR /app

# Install runtime dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
  python3 \
  python3-pip \
  ffmpeg \
  curl \
  && rm -rf /var/lib/apt/lists/*

# Install yt-dlp
RUN pip3 install --break-system-packages yt-dlp

# ... inside the system package installation RUN apt-get update ...
# (or in a separate RUN command right after system packages are installed)

# Fix: Ensure yt-dlp can find a JS runtime (Node.js)
RUN ln -sf "$(which node)" /usr/bin/node
# OR (if you prefer a package install)
# RUN apt-get update && apt-get install -y --no-install-recommends javascript-common && rm -rf /var/lib/apt/lists/*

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
