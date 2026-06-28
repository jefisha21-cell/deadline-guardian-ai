# ⚡ Deadline Guardian AI

> An intelligent deadline companion that understands your tasks, predicts risk, builds execution plans, and activates Rescue Mode when you're falling behind — powered by Gemini AI and Google's full stack.

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![Firebase](https://img.shields.io/badge/Firebase-10-orange?style=flat-square&logo=firebase)
![Gemini](https://img.shields.io/badge/Gemini-AI-blue?style=flat-square&logo=google)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

---

## 🎯 What It Does

Most reminder apps just notify you. Deadline Guardian AI acts like a smart productivity partner — it reads your task in plain English, figures out the deadline and effort required, scores the risk level in real time, breaks the work into a step-by-step plan, and fires up an emergency execution plan when a deadline is in critical danger.

Built for students, professionals, and founders who miss assignments, meetings, bills, interviews, and commitments.

---

## ✨ Features

### Core
| Feature | Description |
|---|---|
| 🧠 Natural Language Input | Type tasks the way you think — Gemini extracts name, deadline, category, urgency, and effort |
| ⚡ Risk Scoring | Every task gets a 0–100 risk score with labels: Safe · Watch · At Risk · Critical |
| 🗺 AI Execution Plans | Subtasks, timeline, focus blocks, and quick-start checklist generated automatically |
| 🚨 Rescue Mode | Emergency hourly plan with shortcuts and critical path when a deadline is in danger |
| 📊 Daily AI Summary | Gemini-powered morning briefing with top priority, nudge, and overwhelm level |
| 📋 Task History | Full activity log and completed task archive |

### Innovative
| Feature | Description |
|---|---|
| 🔮 Commitment Confidence Score | Predicts how likely you are to complete a task based on history and effort |
| 🤯 Overwhelm Detector | Scores your current task load and flags stress before it hits |
| 🎯 Smart Focus Block Generator | Suggests deep work, shallow work, and review blocks with start times |
| 📉 Deadline Simulation | Risk score updates in real time as deadlines approach |
| 🪜 Gentle Escalation Ladder | Alerts graduate from nudges → warnings → rescue mode |

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, CSS Variables |
| AI | Google Gemini 2.0 Flash (`@google/generative-ai`) |
| Auth | Firebase Authentication (Google Sign-In) |
| Database | Cloud Firestore (real-time subscriptions) |
| Backend | Next.js API Routes + Firebase Admin SDK |
| Notifications | Firebase Cloud Messaging (FCM) |
| Calendar | Google Calendar API + Google Tasks API |
| Styling | Material Design-inspired, Google brand colors |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── tasks/parse/      # Gemini task parser
│   │   ├── tasks/plan/       # AI execution plan generator
│   │   ├── tasks/rescue/     # Emergency rescue plan
│   │   ├── summary/          # Daily AI summary
│   │   └── confidence/       # Commitment confidence score
│   └── dashboard/
│       ├── page.tsx          # Main dashboard
│       ├── tasks/            # Task list + task detail
│       ├── plans/            # AI plans gallery
│       ├── rescue/           # Rescue mode screen
│       ├── history/          # Activity log
│       └── settings/         # User preferences
├── components/
│   ├── layout/               # Sidebar, TopBar
│   ├── dashboard/            # StatsRow, AISummaryCard, RiskMeter, OverwhelmDetector
│   └── tasks/                # TaskCard, AddTaskModal
├── lib/
│   ├── gemini.ts             # All Gemini AI functions
│   ├── firebase.ts           # Firebase client
│   ├── firebaseAdmin.ts      # Firebase Admin SDK
│   ├── firestore.ts          # Firestore CRUD + subscriptions
│   └── types.ts              # TypeScript interfaces
├── context/
│   └── AuthContext.tsx       # Google Auth context
└── hooks/
    ├── useTasks.ts           # Real-time task subscription
    └── useAlerts.ts          # Real-time alerts subscription
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A Firebase project
- A Google Gemini API key

### 1. Clone the repo

```bash
git clone https://github.com/jefisha21-cell/deadline-guardian-ai.git
cd deadline-guardian-ai
npm install
```

### 2. Set up environment variables

Copy `.env.local.example` to `.env.local` and fill in your keys:

```bash
cp .env.local.example .env.local
```

```env
# Firebase Client
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Gemini AI
GEMINI_API_KEY=

# Google OAuth
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Firebase Admin (stringified service account JSON)
FIREBASE_SERVICE_ACCOUNT_KEY=
```

### 3. Firebase setup

1. Create a project at [firebase.google.com](https://firebase.google.com)
2. Enable **Authentication** → Google Sign-In
3. Enable **Firestore** in test mode
4. Download your service account key and stringify it for `FIREBASE_SERVICE_ACCOUNT_KEY`

### 4. Gemini API setup

1. Go to [console.cloud.google.com](https://console.cloud.google.com) → your Firebase project
2. Enable **Generative Language API**
3. Create an API key under **APIs & Services → Credentials**
4. Paste as `GEMINI_API_KEY`

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🗺 Demo Flow

```
User types: "Submit investor pitch deck by Tuesday"
       ↓
Gemini parses → name, deadline, category, urgency, effort
       ↓
Risk score calculated → 78/100 · At Risk
       ↓
AI generates plan → 6 subtasks, 3-day timeline, 4 focus blocks
       ↓
Dashboard updates in real time via Firestore
       ↓
If score hits 80+ → Rescue Mode available
       ↓
Rescue plan → hourly execution, shortcuts, drop list, success probability
```

---

## 📸 Screens

| Screen | Description |
|---|---|
| Login | Google Sign-In with feature showcase |
| Dashboard | Greeting, stats, AI summary, risk overview, overwhelm detector |
| Add Task | Natural language input → Gemini analysis → risk preview → plan |
| Task Detail | Overview, AI plan, subtasks with progress tracking |
| AI Plans | Gallery of all Gemini-generated execution plans |
| Rescue Mode | Emergency plans for critical tasks with hourly breakdown |
| History | Activity log and completed tasks archive |
| Settings | Working hours, timezone, risk threshold, integrations |

---

## 🔒 Security Notes

- `.env.local` is gitignored — never commit real keys
- Firestore rules should be tightened before production deployment
- Firebase Admin key should be stored as an environment secret in production (e.g. Vercel environment variables)

---

## 📦 Deploy

The easiest deploy is [Vercel](https://vercel.com):

```bash
npx vercel
```

Add all environment variables from `.env.local` in the Vercel project settings.

---

## 📄 License

MIT — free to use, modify, and distribute.

---

<div align="center">
  Built with ⚡ using Gemini AI · Firebase · Next.js
</div>
