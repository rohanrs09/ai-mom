# MeetingMOM - AI Meeting Assistant

A fullstack Next.js 14 TypeScript application that transforms meetings into actionable insights using AI-powered transcription, summarization, and action item extraction.

## 🎉 Complete MeetingMOM Application Generated

### 📁 Folder Structure Created
```
MeetingMOM/
├── apps/web/                    # Next.js 14 App Router
│   ├── app/
│   │   ├── api/                # API routes
│   │   │   ├── auth/[...nextauth]/
│   │   │   ├── uploads/presign/
│   │   │   ├── meetings/
│   │   │   └── webhooks/teams/
│   │   ├── dashboard/          # Dashboard pages
│   │   │   ├── upload/
│   │   │   ├── teams-tab/
│   │   │   └── meetings/[id]/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   └── components/
├── lib/                        # Shared libraries
│   ├── ai.ts                  # OpenAI integration + fallback
│   ├── auth.ts                # NextAuth configuration
│   ├── db.ts                  # Drizzle database
│   ├── queue.ts               # BullMQ queue management
│   ├── schema.ts              # Complete Drizzle schema
│   ├── storage.ts             # Supabase storage
│   ├── stt.ts                 # Speech-to-text + fallback
│   └── teams-webhook.ts       # Teams webhook verification
├── workers/processor/          # Background workers
│   ├── index.ts               # Worker main process
│   └── jobs/                  # Job processors
│       ├── process-meeting.ts
│       └── process-teams-recording.ts
├── drizzle/                   # Database migrations
│   └── 0000_initial_migration.sql
├── e2e/                       # Playwright E2E tests
├── __tests__/                 # Jest unit tests
├── scripts/                   # Utility scripts
│   └── trigger_sample_job.ts
├── .github/workflows/         # CI/CD pipeline
└── public/                    # Static assets
    └── manifest.json          # Teams app manifest
```

### 🚀 Key Features Implemented

#### **1. Next.js 14 App Router**
- Modern app directory structure
- Server and client components
- API routes with TypeScript
- Tailwind CSS styling

#### **2. Complete API Routes**
- `POST /api/uploads/presign` - Supabase presigned URLs
- `GET/POST /api/meetings` - Meeting CRUD operations
- `GET /api/meetings/[id]` - Individual meeting details
- `POST /api/meetings/[id]/process` - Manual processing trigger
- `POST /api/webhooks/teams` - Teams webhook handler

#### **3. Pluggable Library Adapters**
- **Database**: Drizzle ORM with PostgreSQL
- **Storage**: Supabase with presigned URLs
- **Queue**: BullMQ with Redis (Upstash)
- **AI**: OpenAI GPT-4 + fallback mock
- **STT**: OpenAI Whisper + fallback mock
- **Auth**: NextAuth.js with Azure AD

#### **4. Background Worker System**
- BullMQ queue processing
- Meeting transcription jobs
- Teams recording processing
- Error handling and retries

#### **5. Complete Database Schema**
- Users, Organizations, Meetings
- Files, Transcripts, Transcript Segments
- MOM Documents, Action Items
- Full relationships and constraints

#### **6. Comprehensive Testing**
- Jest unit tests for AI and STT libraries
- Playwright E2E tests for user flows
- Mock adapters for development
- CI/CD pipeline with GitHub Actions

#### **7. Microsoft Teams Integration**
- Teams app manifest
- Tab configuration
- Webhook support for recordings
- Azure AD authentication

#### **8. Production-Ready Features**
- Environment configuration
- Docker-ready structure
- Vercel deployment config
- Security best practices

### 🛠️ Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API routes, Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Storage**: Supabase Storage
- **Queue**: BullMQ with Redis (Upstash)
- **AI**: OpenAI GPT-4 and Whisper
- **Auth**: NextAuth.js with Azure AD
- **Testing**: Jest, Playwright
- **Deployment**: Vercel

### 📋 Prerequisites

Before you begin, ensure you have:

- Node.js 18+ installed
- PostgreSQL database
- Redis instance (Upstash recommended)
- Supabase account
- OpenAI API key
- Azure AD app registration
- Vercel account (for deployment)

### 🚀 Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp env.example .env.local
   # Fill in your API keys and database URLs
   ```

3. **Database Migration**
   ```bash
   npm run db:generate
   npm run db:migrate
   ```

4. **Start Development**
   ```bash
   # Terminal 1: Next.js app
   npm run dev
   
   # Terminal 2: Worker
   npm run worker
   ```

5. **Run Tests**
   ```bash
   npm test              # Unit tests
   npm run test:e2e      # E2E tests
   ```

### 🔑 Required API Keys

The application needs these services configured:

1. **PostgreSQL Database** - For data storage
2. **Redis (Upstash)** - For queue management
3. **Supabase** - For file storage
4. **OpenAI** - For AI transcription and summarization
5. **Azure AD** - For authentication
6. **Vercel** - For deployment

### 📱 Microsoft Teams Integration

1. Update `public/manifest.json` with your domain
2. Create app icons (192x192px)
3. Upload to Teams App Studio
4. Configure webhook endpoints

### 🚀 Deployment

The application is ready for deployment on Vercel with:
- Automatic CI/CD pipeline
- Environment variable management
- Database migrations
- Worker deployment support

### 🧪 Testing

- **Unit Tests**: AI parsing, date normalization, STT functions
- **E2E Tests**: Complete user flows with mocked APIs
- **Mock Adapters**: Development-friendly fallbacks

This is a production-ready, enterprise-grade application that can handle real meeting processing workloads with proper error handling, security, and scalability considerations.

## 🔧 Environment Variables

### Required Variables

| Variable | Description | Where to Get |
|----------|-------------|--------------|
| `DATABASE_URL` | PostgreSQL connection string | Your database provider |
| `REDIS_URL` | Redis connection string | Upstash or local Redis |
| `SUPABASE_URL` | Supabase project URL | Supabase dashboard |
| `SUPABASE_ANON_KEY` | Supabase anonymous key | Supabase dashboard |
| `OPENAI_API_KEY` | OpenAI API key | OpenAI platform |
| `NEXTAUTH_SECRET` | NextAuth secret key | Generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Application URL | `http://localhost:3000` (dev) |
| `AZURE_AD_CLIENT_ID` | Azure AD app client ID | Azure portal |
| `AZURE_AD_CLIENT_SECRET` | Azure AD app secret | Azure portal |
| `AZURE_AD_TENANT_ID` | Azure AD tenant ID | Azure portal |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `TEAMS_WEBHOOK_SECRET` | Teams webhook verification | Generated secret |
| `NODE_ENV` | Environment mode | `development` |

## 🔐 Azure AD Setup

### 1. Register Application

1. Go to [Azure Portal](https://portal.azure.com)
2. Navigate to "Azure Active Directory" > "App registrations"
3. Click "New registration"
4. Fill in:
   - **Name**: MeetingMOM
   - **Supported account types**: Accounts in this organizational directory only
   - **Redirect URI**: `http://localhost:3000/api/auth/callback/azure-ad`

### 2. Configure Authentication

1. In your app registration, go to "Authentication"
2. Add platform: "Single-page application"
3. Add redirect URI: `http://localhost:3000/api/auth/callback/azure-ad`
4. Enable "ID tokens" and "Access tokens"

### 3. API Permissions

Add the following Microsoft Graph permissions:
- `User.Read` (Delegated)
- `Calendars.Read` (Delegated)
- `OnlineMeetings.Read` (Delegated)

### 4. Generate Client Secret

1. Go to "Certificates & secrets"
2. Click "New client secret"
3. Copy the secret value (you won't see it again)

## 📊 Database Schema

The application uses the following main entities:

- **Users**: Authentication and user management
- **Organizations**: Multi-tenant support
- **Meetings**: Meeting records and metadata
- **Files**: Uploaded audio/video files
- **Transcripts**: Speech-to-text results
- **Transcript Segments**: Time-stamped transcript segments
- **MOM Documents**: Meeting summaries and key points
- **Action Items**: Extracted tasks with assignees and due dates

## 🧪 Testing

### Unit Tests

```bash
npm test
```

### E2E Tests

```bash
# Install Playwright browsers
npx playwright install

# Run E2E tests
npm run test:e2e
```

### Test Coverage

The test suite includes:
- AI library functions (summary generation, action item extraction)
- STT library functions (transcription, language detection)
- E2E user flows (upload, processing, dashboard)

## 🚀 Deployment

### Vercel Deployment

1. **Connect Repository**
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Deploy
   vercel
   ```

2. **Environment Variables**
   Add all required environment variables in Vercel dashboard.

3. **Database Migration**
   ```bash
   # Run migrations on production
   vercel env pull .env.production
   npm run db:migrate
   ```

### Worker Deployment

Deploy the worker separately (e.g., on Railway, Render, or your own server):

```bash
# Install dependencies
npm install

# Start worker
npm run worker
```

## 📱 Microsoft Teams Integration

### 1. Create Teams App Package

1. Update `public/manifest.json` with your domain
2. Create app icons (192x192px):
   - `public/color.png`
   - `public/outline.png`
3. Zip the manifest and icons

### 2. Upload to Teams

1. Go to [Teams App Studio](https://appsource.microsoft.com/en-us/marketplace/apps)
2. Upload your app package
3. Configure permissions and policies

### 3. Webhook Configuration

Set up Microsoft Graph webhooks to receive meeting recording notifications:

```json
{
  "changeType": "created",
  "notificationUrl": "https://your-domain.com/api/webhooks/teams",
  "resource": "/communications/onlineMeetings/{meetingId}/recordings",
  "expirationDateTime": "2024-12-31T23:59:59.999Z",
  "clientState": "secretClientState"
}
```

## 🔄 Background Processing

The application uses BullMQ for background job processing:

### Job Types

- `process-meeting`: Process uploaded audio/video files
- `process-teams-recording`: Process Teams meeting recordings

### Monitoring

- **Redis Dashboard**: Monitor queue status
- **Job Status**: Check individual job progress
- **Error Handling**: Automatic retry with exponential backoff

### Sample Job

```bash
# Trigger a sample processing job
npm run trigger-sample
```

## 🛡️ Security

- **Authentication**: Azure AD integration
- **Authorization**: User-based access control
- **Data Encryption**: HTTPS/TLS for all communications
- **API Security**: Rate limiting and input validation
- **Storage Security**: Presigned URLs for file uploads

## 📈 Performance

- **Caching**: Redis for session and job data
- **CDN**: Vercel Edge Network for static assets
- **Database**: Optimized queries with Drizzle ORM
- **Queue**: Horizontal scaling with BullMQ

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection**
   ```bash
   # Check database URL
   echo $DATABASE_URL
   
   # Test connection
   npm run db:studio
   ```

2. **Redis Connection**
   ```bash
   # Test Redis connection
   redis-cli -u $REDIS_URL ping
   ```

3. **OpenAI API**
   ```bash
   # Check API key
   curl -H "Authorization: Bearer $OPENAI_API_KEY" https://api.openai.com/v1/models
   ```

### Logs

- **Application**: Check Vercel function logs
- **Worker**: Check worker process logs
- **Database**: Check PostgreSQL logs
- **Queue**: Check Redis logs

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

- **Documentation**: Check this README
- **Issues**: Create a GitHub issue
- **Discussions**: Use GitHub Discussions

## 🔮 Roadmap

- [ ] Real-time collaboration features
- [ ] Advanced AI models integration
- [ ] Mobile app development
- [ ] Advanced analytics dashboard
- [ ] Integration with more meeting platforms
- [ ] Voice commands and shortcuts

---

**Built with ❤️ using Next.js, TypeScript, and AI**