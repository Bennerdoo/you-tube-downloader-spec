# System Architecture

## Overview

DownloadTube is a modern, high-performance YouTube video downloader built with Next.js and optimized for reliability. The system uses a three-tier architecture with separated concerns for frontend, API, and backend processing.

## Architecture Layers

### 1. Frontend Layer (Next.js + React)

**Components:**
- Download Form: URL input and format selection
- Video Preview: Displays extracted metadata
- Format Selector: Visual format selection with file size estimates
- Download Progress: Real-time progress tracking
- Theme Provider: Dark/light mode support

**State Management:**
- Client-side state with React hooks
- SWR for data fetching and caching
- LocalStorage for user preferences

**Features:**
- Responsive design (mobile-first)
- Real-time progress polling
- Error handling and recovery
- Dark/light mode toggle

### 2. API Layer (Next.js Route Handlers)

**Endpoints:**

#### `/api/extract` (POST)
- Validates YouTube URL
- Calls metadata extractor
- Caches results (1 hour TTL)
- Returns video information

#### `/api/download` (POST)
- Validates request parameters
- Creates download session
- Initiates video processing
- Streams file to client
- Handles cleanup

#### `/api/download-status` (GET)
- Returns download session status
- Tracks progress percentage
- Lists completed chunks
- Returns timing information

#### `/api/resume-download` (POST)
- Pauses ongoing downloads
- Resumes paused downloads
- Updates session status
- Persists state

#### `/api/health` (GET)
- Returns server health status
- Used for monitoring and load balancers

**Middleware:**
- Rate limiting (30 requests/min per IP)
- CORS handling
- Error handling
- Request validation

### 3. Backend Processing Layer

#### Video Processing Pipeline

\`\`\`
User Request
    ↓
URL Validation
    ↓
Metadata Extraction (yt-dlp)
    ↓
Format Selection
    ↓
Video Conversion (ffmpeg)
    ↓
Chunked File Creation (1MB chunks)
    ↓
Stream to Client
    ↓
Cleanup Temporary Files
\`\`\`

**Components:**

**VideoProcessor**
- Handles video conversion with yt-dlp
- Supports multiple formats and qualities
- Implements retry logic (3 attempts)
- Manages temporary files
- Calculates file sizes

**MetadataExtractor**
- Extracts video metadata
- Estimates file sizes based on bitrate
- Validates video availability
- Returns structured data

**DownloadManager**
- Creates download sessions
- Tracks chunks and progress
- Implements pause/resume
- Persists session state
- Cleans up old sessions

**ChunkedDownloader**
- Splits downloads into 1MB chunks
- Verifies chunk integrity with SHA256
- Handles partial downloads
- Supports resumable transfers

**RateLimiter**
- Tracks requests per IP
- Enforces time windows (60 seconds)
- Implements sliding window algorithm
- Automatic cleanup

## Data Flow

### Download Request Flow

\`\`\`
1. User enters YouTube URL
   └─→ Frontend validates URL format

2. Extract metadata button clicked
   └─→ POST /api/extract with URL
   └─→ API validates URL
   └─→ MetadataExtractor queries yt-dlp
   └─→ Metadata cached in file system
   └─→ Return: title, thumbnail, duration, size estimate

3. User selects format and clicks download
   └─→ POST /api/download with URL, format, videoId
   └─→ API creates DownloadSession
   └─→ VideoProcessor starts video conversion
   └─→ Return: sessionId for progress tracking

4. Frontend polls for progress
   └─→ GET /api/download-status?sessionId=X
   └─→ Return: progress percentage, chunk status
   └─→ Update progress bar in real-time

5. Download completes
   └─→ API streams file to client
   └─→ Browser triggers download dialog
   └─→ Temporary files cleaned up

6. User can download again or pause
   └─→ POST /api/resume-download with action
   └─→ Session state updated
\`\`\`

## Session Management

### Download Session Structure

\`\`\`typescript
{
  id: "videoId-format-timestamp",
  videoId: "dQw4w9WgXcQ",
  format: "mp4-720p",
  fileName: "video-title.mp4",
  totalSize: 314572800,
  chunks: [
    { index: 0, offset: 0, size: 1048576, completed: true, hash: "..." },
    { index: 1, offset: 1048576, size: 1048576, completed: false, hash: "" },
    // ... more chunks
  ],
  status: "downloading",
  createdAt: 1705320600000,
  updatedAt: 1705320615000,
  error: null
}
\`\`\`

### Session Lifecycle

\`\`\`
PENDING
  ├─→ Start processing
  └─→ DOWNLOADING
      ├─→ User pauses
      └─→ PAUSED
          ├─→ User resumes
          └─→ DOWNLOADING
      └─→ All chunks complete
          └─→ COMPLETED
      └─→ Error occurs
          └─→ FAILED

Sessions auto-cleanup after 7 days
\`\`\`

## File Storage

### Directory Structure

\`\`\`
/tmp/
├── download-sessions/
│   ├── videoId-format-timestamp.json
│   └── videoId-format-timestamp.json
└── video-downloads/
    ├── video-videoId-timestamp.mp4
    └── video-videoId-timestamp.mp3
\`\`\`

### Temporary File Lifecycle

\`\`\`
1. Download starts
   └─→ Create temporary file in /tmp/video-downloads/

2. During processing
   └─→ yt-dlp downloads video
   └─→ ffmpeg converts format if needed

3. On completion
   └─→ Stream file to user
   └─→ Delete temporary file
   └─→ Update session status

4. On error/timeout
   └─→ Delete temporary file
   └─→ Mark session as failed
   └─→ Clean up session file after 7 days
\`\`\`

## Performance Optimizations

### Frontend
1. **Code Splitting**: Automatic with Next.js
2. **Image Optimization**: Using Next.js Image component
3. **CSS-in-JS**: Tailwind CSS with purge
4. **Lazy Loading**: Components loaded on demand

### Backend
1. **Metadata Caching**: 1-hour TTL to reduce extraction calls
2. **Chunked Downloads**: 1MB chunks for efficient streaming
3. **Parallel Processing**: Support for 3 concurrent downloads
4. **Stream-Based Delivery**: Efficient memory usage with Node streams
5. **Retry Logic**: Exponential backoff (1s, 2s, 4s)

### Infrastructure
1. **HTTP Caching**: Appropriate cache headers
2. **Compression**: Gzip compression for responses
3. **Load Balancing**: Stateless API for horizontal scaling
4. **CDN Ready**: Cache-friendly URL structures

## Scalability Considerations

### Single Instance
- Current: ~10 concurrent users
- Throughput: 30 requests/minute (rate limited)
- Storage: ~500MB active temp files

### Multi-Instance Setup
1. **Load Balancer**: Distribute traffic
2. **Shared Storage**: NFS/S3 for session data
3. **Redis Cache**: Distributed metadata cache
4. **Message Queue**: Bull/RabbitMQ for job processing

### Database Scaling
\`\`\`
Option 1: File-based (current)
  └─→ Suitable for <1000 concurrent users
  └─→ Single server deployment

Option 2: Redis
  └─→ Suitable for <10k concurrent users
  └─→ Multi-server deployment

Option 3: PostgreSQL + Redis
  └─→ Suitable for >10k concurrent users
  └─→ Distributed deployment
\`\`\`

## Security Architecture

### Input Validation
\`\`\`
URL Input
  ├─→ Format validation (regex)
  ├─→ Protocol validation (https only)
  └─→ Video ID extraction and validation
\`\`\`

### Rate Limiting
\`\`\`
IP Address
  └─→ Requests per minute: 30
  └─→ Sliding window implementation
  └─→ Automatic cleanup of old entries
\`\`\`

### File Security
\`\`\`
Temporary Files
  └─→ Unique file names with timestamp
  └─→ Automatic cleanup after processing
  └─→ 7-day max retention for session data
  └─→ No permanent storage of videos
\`\`\`

### Network Security
\`\`\`
HTTPS (Production)
  └─→ Enforced SSL/TLS
  └─→ HSTS headers
  └─→ CORS configuration

API Security
  └─→ Input validation
  └─→ Error handling (no stack traces exposed)
  └─→ Rate limiting
\`\`\`

## Monitoring & Observability

### Health Checks
\`\`\`
GET /api/health
  └─→ Returns: status, timestamp, version
  └─→ Used by load balancers
  └─→ 5-minute interval
\`\`\`

### Logging
\`\`\`
Level: info, warn, error
Data: timestamps, request IDs, duration
Storage: stdout (container logs)
\`\`\`

### Metrics (Future)
\`\`\`
- Download success rate
- Average processing time
- Active sessions count
- Error rate by type
- API response times
- Resource utilization
\`\`\`

## Deployment Architectures

### Single Server
\`\`\`
    User Browser
        ↓
    HTTPS/CDN
        ↓
    Next.js App (Single instance)
    ├─→ Frontend
    ├─→ API Routes
    └─→ File Storage (/tmp)
\`\`\`

### Horizontal Scaling
\`\`\`
    Load Balancer (Nginx)
        ├─→ App Instance 1
        ├─→ App Instance 2
        └─→ App Instance N
            └─→ Shared Storage (NFS/S3)
            └─→ Shared Cache (Redis)
            └─→ Job Queue (Bull)
\`\`\`

### Kubernetes
\`\`\`
Ingress
  └─→ Service Load Balancer
      ├─→ Pod 1 (App)
      ├─→ Pod 2 (App)
      └─→ Pod N (App)
          └─→ PersistentVolume (Storage)
          └─→ Redis Service
          └─→ Message Queue Service
\`\`\`

---

This architecture provides a balance between simplicity (single server) and scalability (distributed systems).
