# MathVerse - Futuristic Kids Math Learning Platform

## Overview
MathVerse is a fun, futuristic math learning web application designed for children in Grades 1-7. It features interactive space-themed games, progress tracking, and a gamification system with badges and XP to make learning math engaging and rewarding.

## Current State
**MVP Complete** - The core platform is functional with:
- User authentication via Replit Auth
- Guest mode with access to demo games
- 7 math games (3 fully playable, 4 locked for future development)
- Grade selection for Grades 1-7
- Progress tracking and stats dashboard
- Futuristic teal/silver sci-fi themed UI

## Recent Changes
- **January 26, 2026**: Initial MVP release
  - Implemented full auth system with Replit Auth
  - Created landing page, games page, grade selection, game play experience
  - Built dashboard with stats and achievements display
  - Added profile customization with avatars

## Project Architecture

### Frontend (`client/src/`)
- **Framework**: React with Vite
- **Routing**: Wouter
- **State Management**: TanStack Query
- **Styling**: Tailwind CSS with custom futuristic theme
- **Components**: Shadcn UI components

### Backend (`server/`)
- **Framework**: Express.js
- **Authentication**: Replit Auth (OpenID Connect)
- **Database**: PostgreSQL with Drizzle ORM
- **Session Storage**: PostgreSQL-backed sessions

### Database Schema (`shared/schema.ts`)
- `users` - User accounts (from Replit Auth)
- `sessions` - Session storage
- `userProfiles` - Extended user data (avatar, grade, XP)
- `gameProgress` - Game completion records
- `checkpoints` - Topic mastery checkpoints
- `achievements` / `userAchievements` - Badge system

### Key Files
- `client/src/App.tsx` - Main router and providers
- `client/src/pages/` - All page components
- `client/src/components/` - Reusable UI components
- `server/routes.ts` - API endpoints
- `server/storage.ts` - Database operations
- `shared/schema.ts` - Database schema and types

## Design System

### Colors
- **Primary**: Teal (#00D4AA)
- **Accent**: Cyan (#00B4D8)
- **Background**: Dark Navy
- **Text**: Light gray/white

### Theme
- Futuristic sci-fi aesthetic
- Neon glows and holographic effects
- Large, kid-friendly buttons
- Space/galaxy visual elements

## API Endpoints

### Authentication
- `GET /api/login` - Start login flow
- `GET /api/logout` - Logout
- `GET /api/auth/user` - Get current user

### User Profile
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update profile

### Game Progress
- `GET /api/progress` - Get game progress
- `POST /api/progress` - Save game progress

### Stats & Checkpoints
- `GET /api/stats` - Get user statistics
- `GET /api/checkpoints` - Get checkpoints
- `POST /api/checkpoints` - Save checkpoint

### Static Data
- `GET /api/games` - List all games
- `GET /api/grades` - List grades and topics

## User Preferences
- Default theme: Dark mode (futuristic sci-fi)
- Child-friendly interface with large touch targets
- Visual feedback for correct/incorrect answers

## Running the Project
```bash
npm run dev
```
The application runs on port 5000.

## Database Commands
```bash
npm run db:push  # Push schema changes
```
