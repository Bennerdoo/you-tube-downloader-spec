# Deployment Guide

This guide covers deploying the YouTube Video Downloader to various platforms.

## Prerequisites

- Node.js 18+
- ffmpeg
- yt-dlp
- Docker (for containerized deployment)

## Local Development

\`\`\`bash
npm install
npm run dev
\`\`\`

Visit http://localhost:3000

## Environment Variables

Create a `.env.local` file:

\`\`\`env
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000
VIDEO_TEMP_DIR=/tmp/video-downloads
SESSION_STORAGE_DIR=/tmp/download-sessions
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=30
\`\`\`

## Deployment Options

### Vercel (Recommended)

**Note**: Vercel's default timeout is 60 seconds, which may not be sufficient for large video downloads. Consider using Vercel's hobby or pro plan with longer timeout limits.

\`\`\`bash
# Set environment variable
export VERCEL_TOKEN=your_token_here

# Deploy
./scripts/deploy-vercel.sh
\`\`\`

Or connect your GitHub repository directly to Vercel for automatic deployments.

**Environment Variables for Vercel:**
Set these in the Vercel dashboard under Project Settings → Environment Variables:

- `NODE_ENV`: production
- `NEXT_PUBLIC_APP_URL`: your-domain.vercel.app

### Docker

Build and run with Docker:

\`\`\`bash
# Build
docker build -t youtube-downloader .

# Run
docker run -p 3000:3000 \
  -v /tmp/download-sessions:/tmp/download-sessions \
  -v /tmp/video-downloads:/tmp/video-downloads \
  youtube-downloader
\`\`\`

With Docker Compose:

\`\`\`bash
docker-compose up -d
\`\`\`

### Railway

\`\`\`bash
# Deploy to Railway
railway up
\`\`\`

Add these environment variables in the Railway dashboard:

- `NODE_ENV`: production
- `NEXT_PUBLIC_APP_URL`: your-railway-app.up.railway.app

### Render

1. Connect your GitHub repository
2. Set build command: `npm run build`
3. Set start command: `npm start`
4. Add environment variables

### Self-Hosted (Ubuntu/Debian)

\`\`\`bash
# Install system dependencies
sudo apt-get update
sudo apt-get install -y nodejs npm python3 ffmpeg

# Install yt-dlp
pip3 install yt-dlp

# Clone repository
git clone your-repo-url
cd youtube-downloader

# Install dependencies
npm install

# Build
npm run build

# Start with PM2
npm install -g pm2
pm2 start npm --name "youtube-downloader" -- start
pm2 save
pm2 startup
\`\`\`

## Performance Optimization

### Database Caching (Optional)

For better performance with multiple instances, integrate with Redis:

\`\`\`bash
npm install redis
\`\`\`

Update `lib/extractor.ts` to use Redis for caching metadata.

### CDN Configuration

Place videos behind a CDN for faster downloads in different regions.

### Resource Limits

Monitor and adjust these settings based on your server:

- `RATE_LIMIT_MAX_REQUESTS`: Maximum requests per minute per IP
- `MAX_CONCURRENT_DOWNLOADS`: Maximum simultaneous processing jobs
- `MAX_VIDEO_SIZE_MB`: Maximum allowed video file size

## Troubleshooting

### yt-dlp not found

\`\`\`bash
# Reinstall yt-dlp
pip3 install --upgrade yt-dlp
\`\`\`

### Out of disk space

Clean up old sessions and temporary files:

\`\`\`bash
rm -rf /tmp/download-sessions/*
rm -rf /tmp/video-downloads/*
\`\`\`

### High memory usage

Reduce `MAX_CONCURRENT_DOWNLOADS` and implement memory limits in Docker.

### Slow downloads

- Check internet connection
- Monitor CPU and disk I/O
- Reduce quality settings
- Consider using a CDN

## Monitoring

### Health Check

The app exposes a health check endpoint:

\`\`\`bash
curl http://localhost:3000/api/health
\`\`\`

### Logs

View logs based on deployment method:

- **Local**: Check terminal output
- **Docker**: `docker logs container-id`
- **Vercel**: Check deployment logs in dashboard
- **PM2**: `pm2 logs youtube-downloader`

## Security Best Practices

1. Use HTTPS in production
2. Enable rate limiting
3. Set environment variables securely
4. Regular updates to dependencies and yt-dlp
5. Monitor and log suspicious activity
6. Use firewall rules to restrict access if needed

## Scaling

For high traffic:

1. Use load balancing (nginx, HAProxy)
2. Run multiple instances
3. Use Redis for session sharing
4. Implement job queue (Bull, RabbitMQ)
5. Use CDN for static content

## Support

For issues or questions:
1. Check this guide
2. Review error logs
3. Create an issue on GitHub
4. Contact support

---

Happy downloading!
