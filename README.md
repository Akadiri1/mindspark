# MindSpark — AI-Powered Learning Platform

MindSpark is a full-stack learning platform where students can learn any topic through an interactive AI tutor that teaches on a realistic chalkboard, practice communication skills with AI coaching, track their writing effort with built-in analytics, and monitor their progress over time.

## Core Features

- **AI Tutor** — Interactive classroom with chalkboard/whiteboard, typewriter animation, voice playback, and real-time Q&A powered by OpenAI
- **Writing Analytics** — Effort tracking: keystroke counting, paste detection, idle/active time, revision snapshots, and effort scoring
- **Communication Practice** — AI-powered scenario-based practice for negotiation, conflict resolution, and persuasion with real-time feedback
- **Smart Notifications** — Context-aware reminders based on time of day, learning streaks, and unfinished work
- **Progress Tracking** — XP system, streaks, level progression, and learning analytics
- **PWA** — Installable on mobile with offline support

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Animations | Framer Motion |
| Database | PostgreSQL via Prisma ORM |
| Auth | JWT sessions with HTTP-only cookies |
| AI | OpenAI GPT-4o |
| Voice | Web Speech API + ElevenLabs (optional) |
| Email | Nodemailer (Gmail SMTP) |
| Icons | Lucide React |
| Charts | Recharts |

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (or use [Neon](https://neon.tech) / [Supabase](https://supabase.com) free tier)
- OpenAI API key

### Setup

```bash
# Clone the repo
git clone https://github.com/your-username/mindspark.git
cd mindspark

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database URL, API keys, etc.

# Push database schema
npx prisma db push

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### Environment Variables

| Variable | Description |
|----------|------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `DIRECT_URL` | PostgreSQL direct connection (same as above for most providers) |
| `JWT_SECRET` | Random secret for session tokens |
| `OPENAI_API_KEY` | OpenAI API key for AI tutor |
| `SMTP_HOST` | Email SMTP host (smtp.gmail.com) |
| `SMTP_PORT` | Email SMTP port (587) |
| `SMTP_USER` | Email address |
| `SMTP_PASS` | Email app password |
| `SMTP_FROM` | Sender display name and email |
| `NEXT_PUBLIC_APP_URL` | App URL for email links |

## Deploy on Vercel

1. Push to GitHub
2. Import repo on [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy — the build script auto-runs `prisma generate && prisma db push`

## Project Structure

```
src/
  app/
    auth/           # Login, signup, forgot/reset password
    dashboard/
      learn/        # Home dashboard
      ai-tutor/     # Interactive AI classroom
      writing/      # Writing with effort analytics
      communication/# Communication practice
      documents/    # Document upload & AI analysis
      notes/        # Quick sticky notes
      timetable/    # Schedule management
      progress/     # Learning analytics
      settings/     # Profile, preferences, appearance
    api/            # API routes (auth, AI, user, writing)
  components/       # Sidebar, Header, ThemeProvider, Logo
  hooks/            # useWritingAnalytics
  lib/              # Prisma client, auth helpers, email
prisma/
  schema.prisma     # Database schema
public/
  manifest.json     # PWA manifest
  sw.js             # Service worker
```

## License

MIT
