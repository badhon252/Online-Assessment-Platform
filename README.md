# Online Assessment Platform

A simplified Online Assessment Platform with **Employer** and **Candidate** panels. Built with Next.js 16, React 19, Zustand, and Tailwind CSS to demonstrate frontend development skills, component design, state management, and complex UI workflows.

## Live Demo

[https://quiz0412.vercel.app/](https://quiz0412.vercel.app/)

## Video Recording

[Watch the demo video](https://drive.google.com/drive/folders/110ODbR6g8zvMvzpNZs9TXK7FRmZ7mud2?usp=sharing)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Mock Credentials](#mock-credentials)

---

## Features

### Employer Panel

- **Login** — Mock authentication with email & password, redirects to dashboard on success
- **Dashboard** — Displays exams in card format with exam name, candidates, question sets, exam slots, and a "View Candidates" button
- **Create Online Test (Multi-Step Form)**
  - **Step 1 — Basic Info**: Title, total candidates, total slots, question sets, question type, start/end time, duration
  - **Step 2 — Question Sets**: Add/edit/delete questions via modal with support for Radio (MCQ), Checkbox, and Text question types
- **Time Validation** — Start time must be in the future, end time must be after start time
- **Rich Text Editor** — Tiptap-based WYSIWYG editor for question titles and text-type answers (bold, italic, underline, headings, lists, code)

### Candidate Panel

- **Login** — Mock authentication with email & password
- **Dashboard** — Displays available exams as cards showing duration, question count, negative marking, and "Start" or "View Results" buttons
- **Exam Screen**
  - One question at a time navigation
  - Timer countdown with auto-submit on timeout
  - Manual submit option
  - Rich text rendering for formatted questions
  - Rich text editor for text-type answers
- **Exam Results**
  - Score overview with percentage, total points, and color-coded performance indicator
  - Stats breakdown: correct, incorrect, skipped, and pending review counts
  - Question-by-question review showing candidate answers vs. correct answers
  - Negative marking applied for incorrect answers
  - Text questions without sample answers marked as "Pending Review"
  - Behavioral stats summary (tab switches, fullscreen exits)
  - Accessible from the dashboard ("View Results") or immediately after submission
- **Behavioral Tracking** — Tab switch detection and fullscreen exit tracking
- **Submission Retry** — Pending submissions are queued and auto-retried when connection returns

### General

- **Role-Based Access Control** — AuthGuard prevents unauthorized access between panels
- **Debounced Search** — Efficient searchbar across both dashboards
- **Pagination** — Configurable items per page on both dashboards
- **Persistent State** — Zustand with persist middleware stores all exam data in localStorage

---

## Tech Stack

| Category           | Technology                       |
| ------------------ | -------------------------------- |
| Framework          | Next.js 16.1.4                   |
| Language           | TypeScript 5                     |
| UI Library         | React 19.2.3                     |
| Styling            | Tailwind CSS 4                   |
| UI Components      | Shadcn UI + Radix UI             |
| State Management   | Zustand 5.0                      |
| Forms              | React Hook Form 7 + Zod 3        |
| Rich Text Editor   | Tiptap 3                         |
| Icons              | Lucide React + React Icons       |
| Authentication     | NextAuth.js 4.24 (mock)          |
| Data Fetching      | TanStack React Query 5           |
| Notifications      | Sonner 2.0                       |
| Linting            | ESLint 9 + Prettier 3            |
| Commit Conventions | Husky + Lint-staged + Commitlint |

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/badhon252/Online-Assessment-Platform.git
cd Online-Assessment-Platform

# 2. Install dependencies
npm install

# 3. Set up environment variables
# Create a .env.local file (see below)

# 4. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=http://localhost:3000
```

### Available Scripts

| Script      | Command              | Description                     |
| ----------- | -------------------- | ------------------------------- |
| Development | `npm run dev`        | Start the dev server            |
| Build       | `npm run build`      | Create a production build       |
| Start       | `npm run start`      | Start the production server     |
| Lint        | `npm run lint`       | Run ESLint                      |
| Type Check  | `npm run type-check` | TypeScript type validation      |
| Commit      | `npm run commit`     | Interactive conventional commit |

---

## Project Structure (Feature based folder structure)

```
src/
├── app/                          # Next.js App Router
│   ├── api/auth/                 # NextAuth route handler
│   ├── candidate/                # Candidate pages (dashboard, exam, results)
│   ├── employer/                 # Employer pages (dashboard, test creation)
│   ├── globals.css               # Global styles + design tokens
│   └── layout.tsx                # Root layout
│
├── components/
│   ├── layout/                   # AppShell, Header, Footer
│   └── ui/                       # Shadcn UI + Rich Text Editor/Display
│
├── features/
│   ├── auth/                     # Authentication (store, guards)
│   ├── candidate/
│   │   ├── components/           # CandidateDashboard, ExamScreen, ExamResults
│   │   ├── hooks/                # useExamTimer, useBehaviorTracking, useOnlineStatus, useSubmissionRetry
│   │   └── api/                  # Candidate-specific API calls (fetch exams, submit answers)
|   |
│   └── employer/
│       └── components/           # EmployerDashboard, CreateOnlineTest,
│                                 # AddQuestionModal, QuestionSetsStep
│
├── shared/
│   ├── exam/                     # Exam types, Zustand store, scoring engine
│   └── hooks/                    # useDebouncedValue
│
└── lib/
    └── utils.ts                  # Utility functions (cn)
```

### Key Routes

| Route                          | Panel     | Description               |
| ------------------------------ | --------- | ------------------------- |
| `/employer/login`              | Employer  | Login page                |
| `/employer/dashboard`          | Employer  | Exam management dashboard |
| `/employer/test/create`        | Employer  | Multi-step test creation  |
| `/employer/test/[id]`          | Employer  | Exam detail / edit        |
| `/candidate/login`             | Candidate | Login page                |
| `/candidate/dashboard`         | Candidate | Available exams list      |
| `/candidate/exam/[id]`         | Candidate | Active exam screen        |
| `/candidate/exam/[id]/results` | Candidate | Score & question review   |

### Scoring Engine

The scoring engine (`shared/exam/scoring.ts`) automatically grades submissions:

- **Radio (MCQ)** — Matches selected option against the correct option
- **Checkbox** — Compares the full set of selected options against all correct options
- **Text** — Case-insensitive comparison against the sample answer (strips HTML tags); marked as "Pending Review" if no sample answer is defined
- **Negative Marking** — Applies the exam's negative marking value for incorrect answers
- **Skipped Questions** — Score 0 with no penalty

### Data Architecture

The app follows an **offline-first, client-side** data architecture using Zustand stores backed by `localStorage`, with React Query wired up for future backend integration.

#### State Management — Zustand with Persistence

| Store         | File                     | localStorage Key | Purpose                                                                          |
| ------------- | ------------------------ | ---------------- | -------------------------------------------------------------------------------- |
| **ExamStore** | `shared/exam/store.ts`   | `exam-store`     | Exams, submissions, drafts, pending retry queue                                  |
| **AuthStore** | `features/auth/store.ts` | `auth-store`     | User session (8-hour expiry), syncs to `auth-role` cookie for Next.js middleware |

#### Data Fetching — TanStack React Query

Configured in `Providers/MainProviders.tsx` with 30s stale time and 5min garbage-collection window. Currently wraps mock data; designed to swap in real API calls without changing component code.

#### Data Flow

```text
UI Component
    ↓ calls hook
Custom Hook (useExamTimer, useSubmissionRetry, useSearchAndPagination …)
    ↓ reads/writes
Zustand Store  ←→  localStorage (persist middleware)
    ↓ (future)
React Query  →  REST / GraphQL API
```

#### Offline-First Submission Pipeline

```text
Candidate submits exam
    → Online?  ─── Yes ──→  Save to submissions[]
    → No ────────────────→  Queue in pendingSubmissions[]
                                  ↓
                           useSubmissionRetry watches useOnlineStatus
                                  ↓ (back online)
                           Retry & move to submissions[]
```

#### Key Data Models (`shared/exam/types.ts`)

| Type                | Description                                                |
| ------------------- | ---------------------------------------------------------- |
| `Exam`              | Title, duration, questions, slots, negative marking config |
| `Question`          | Supports `radio` (MCQ), `checkbox`, and `text` types       |
| `ExamSubmission`    | Candidate answers, score, behavioral stats                 |
| `CandidateAnswer`   | Per-question response with selected options or text        |
| `ExamDraft`         | Auto-saved in-progress answers (crash recovery)            |
| `PendingSubmission` | Queued offline submission with retry metadata              |

IDs use a collision-resistant `timestamp + random suffix` pattern (no backend UUID dependency).

---

## Mock Credentials

The app uses mock authentication. Use these credentials to log in:

| Panel     | Email              | Password     |
| --------- | ------------------ | ------------ |
| Employer  | employer@test.com  | employer123  |
| Candidate | candidate@test.com | candidate123 |

## Additional Questions Answers:

### MCP (Model Context Protocol) Integration

Yes — I used the **Figma MCP** server with Claude Code to extract design tokens (colors, spacing, typography) from the Figma file and translate them into CSS custom properties in `globals.css`. This ensured pixel-accurate UI implementation.

**Future scope**: A Supabase MCP could replace the mock localStorage backend with a real database, generating schemas and API routes directly from the data model.

### AI Tools for Development

- **Claude Code** — Primary tool for scaffolding components, implementing complex features and maintaining codebase consistency.
- **GitHub Copilot** — Inline completions for repetitive patterns (form fields, Tailwind classes, types).

### Offline Mode

1. **Draft Auto-Save** — Answers persist to localStorage via Zustand; candidates resume where they left off after a crash or tab close.
2. **Network Detection** — `useOnlineStatus` hook tracks connectivity and shows an offline banner on the exam screen.
3. **Submission Retry** — Offline submissions queue in `pendingSubmissions` and auto-flush when back online via `useSubmissionRetry`.

---
