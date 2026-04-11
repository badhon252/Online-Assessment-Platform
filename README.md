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
- [Additional Questions](#additional-questions)

---

## Features

### Employer Panel

- **Login** — Mock authentication with email & password, redirects to dashboard on success
- **Dashboard** — Displays exams in card format with exam name, candidates, question sets, exam slots, and a "View Candidates" button
- **Create Online Test (Multi-Step Form)**
  - **Step 1 — Basic Info**: Title, total candidates, total slots, question sets, question type, start/end time, duration
  - **Step 2 — Question Sets**: Add/edit/delete questions via modal with support for Radio (MCQ), Checkbox, and Text question types
- **Rich Text Editor** — Tiptap-based WYSIWYG editor for question titles and text-type answers (bold, italic, underline, headings, lists, code)

### Candidate Panel

- **Login** — Mock authentication with email & password
- **Dashboard** — Displays available exams as cards showing duration, question count, negative marking, and a "Start" button
- **Exam Screen**
  - One question at a time navigation
  - Timer countdown with auto-submit on timeout
  - Manual submit option
  - Rich text rendering for formatted questions
  - Rich text editor for text-type answers
- **Behavioral Tracking** — Tab switch detection and fullscreen exit tracking
- **Offline Mode** — Draft answers saved to localStorage, auto-retry submission when connection returns

### General

- **Role-Based Access Control** — AuthGuard prevents unauthorized access between panels
- **Debounced Search** — Efficient search with gradient-bordered searchbar across both dashboards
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
| Icons              | Lucide React                     |
| Authentication     | NextAuth.js 4.24 (mock)          |
| Data Fetching      | TanStack React Query 5           |
| Notifications      | Sonner 2.0                       |
| Testing            | Jest 30 + Testing Library        |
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
cp example.env.local .env.local
# Edit .env.local with your values (see below)

# 4. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=http://localhost:3000
```

Generate a secret with: `openssl rand -hex 32`

### Available Scripts

| Script      | Command              | Description                     |
| ----------- | -------------------- | ------------------------------- |
| Development | `npm run dev`        | Start the dev server            |
| Build       | `npm run build`      | Create a production build       |
| Start       | `npm run start`      | Start the production server     |
| Lint        | `npm run lint`       | Run ESLint                      |
| Test        | `npm run test`       | Run Jest tests                  |
| Type Check  | `npm run type-check` | TypeScript type validation      |
| Commit      | `npm run commit`     | Interactive conventional commit |

---

## Project Structure

```
src/
├── app/                          # Next.js App Router
│   ├── api/auth/                 # NextAuth route handler
│   ├── candidate/                # Candidate pages (dashboard, exam)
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
│   │   ├── components/           # CandidateDashboard, ExamScreen
│   │   └── hooks/                # useExamTimer, useBehaviorTracking,
│   │                             # useOnlineStatus, useSubmissionRetry
│   └── employer/
│       └── components/           # EmployerDashboard, CreateOnlineTest,
│                                 # AddQuestionModal, QuestionSetsStep
│
├── shared/
│   ├── exam/                     # Exam types, Zustand store (shared state)
│   └── hooks/                    # useDebouncedValue
│
└── lib/
    └── utils.ts                  # Utility functions (cn)
```

### Key Custom Hooks

| Hook                  | Purpose                                           |
| --------------------- | ------------------------------------------------- |
| `useExamTimer`        | Countdown timer with auto-submit on timeout       |
| `useBehaviorTracking` | Tracks tab switches and fullscreen exits          |
| `useOnlineStatus`     | Monitors network connectivity                     |
| `useSubmissionRetry`  | Retries pending exam submissions when back online |
| `useDebouncedValue`   | Debounces search input to reduce re-renders       |

---

## Mock Credentials

The app uses mock authentication. Use these credentials to log in:

| Panel     | Email              | Password     |
| --------- | ------------------ | ------------ |
| Employer  | employer@test.com  | employer123  |
| Candidate | candidate@test.com | candidate123 |

---

## Additional Questions

### MCP (Model Context Protocol) Integration

Yes, I have worked with MCP in this project. I used the **Figma MCP** server to bridge design and development:

- **What I used**: The Figma MCP server integrated with Claude Code, which provides tools like `get_design_context`, `get_screenshot`, and `get_metadata` to read Figma designs directly during development.
- **What I accomplished**: Used Figma MCP to extract design tokens (colors, spacing, typography) from the Figma design file and translate them into the CSS custom properties used throughout the app (see `globals.css`). This ensured pixel-accurate implementation of the UI design, including the gradient-bordered searchbar, card layouts, and color scheme.
- **How MCP could be further used**: A Supabase MCP could replace the mock localStorage-based backend with a real database, enabling the MCP to generate database schemas, queries, and API routes directly from the data model. This would turn the mock assessment platform into a production-ready application without manually writing backend code.

### AI Tools for Development

I used the following AI tools to speed up frontend development:

- **Claude Code (CLI)** — Primary development tool. Used for scaffolding components, implementing complex features like the exam timer and behavior tracking system, debugging issues, and writing the rich text editor integration. Claude Code's ability to read the full codebase context made it effective for maintaining consistency across the project.
- **GitHub Copilot** — Used for inline code completion, especially for repetitive patterns like form fields, Tailwind class names, and TypeScript type definitions.

**Recommended workflow**: Start with Claude Code for architecture decisions and complex feature implementation, use Copilot for inline completions during day-to-day coding, and leverage MCP integrations (Figma, Supabase) to bridge design-to-code and backend-to-frontend gaps.

### Offline Mode

The app implements offline mode for candidates taking exams:

1. **Draft Auto-Save** — Every answer change and navigation is automatically saved to localStorage via Zustand's `persist` middleware. If the browser crashes or the tab closes, the candidate resumes from where they left off.

2. **Network Detection** — The `useOnlineStatus` hook monitors `navigator.onLine` and listens for `online`/`offline` events. When offline, a warning banner appears: _"You are offline. Your answers are being saved locally and will sync when your connection returns."_

3. **Submission Retry Queue** — When the candidate submits while offline, the submission payload is added to a `pendingSubmissions` queue in the store (via `addPendingSubmission`). The `useSubmissionRetry` hook watches for the network to come back online and automatically flushes all pending submissions.

4. **Resilient UX** — The candidate can continue answering questions without interruption while offline. No data is lost, and the experience is seamless whether online or offline.

---
