# AI Job Hunt Agent — Frontend Dashboard

Next.js 14 Web Application Dashboard for the **AI Job Hunt Agent** project. Provides an interactive candidate interface for resume uploading, plain-text inspection, candidate profile review, job match exploration, preferences management, and job application tracking.

---

## 🏗️ Tech Stack

* **Framework:** Next.js 14 (TypeScript, App Router)
* **Styling:** Tailwind CSS & PostCSS
* **Icons:** Lucide React (`lucide-react`)
* **State & Fetching:** React Hooks & Native Fetch API connecting to FastAPI backend (`http://localhost:8000`)

---

## 🚀 Local Setup & Run

### 1. Install Dependencies (if not already installed)
```powershell
npm.cmd install
```

### 2. Start Development Server
```powershell
npm.cmd run dev
```

> 🌐 **Frontend URL:**
> * Web App Dashboard: **`http://localhost:3000`**

### 3. Production Build & Test
```powershell
npm.cmd run build
```

---

## 🗺️ Application Routes

* **`/` & `/dashboard`** — AI Job Hunt overview metrics, recommended jobs, and quick start guide.
* **`/resume`** — Drag-and-drop resume upload dropzone, uploaded resume history, and plain-text preview pane.
* **`/jobs`** — Job search explorer with match scores and skill breakdown.
* **`/preferences`** — Target job titles, locations, and salary/remote rules configuration.
* **`/applications`** — Job application status tracker.
* **`/settings`** — Account & AI Provider settings.

---

## 📁 Directory Structure

```text
frontend/
├── app/              # Next.js App Router Page Routes
│   ├── dashboard/    # Main Dashboard Page
│   ├── resume/       # Resume Upload & Inspection Page
│   ├── jobs/         # Job Match Explorer Page
│   ├── preferences/  # Job Search Preferences Page
│   ├── applications/ # Application Tracker Page
│   └── settings/     # Settings Page
├── components/       # Reusable UI Components
│   ├── layout/       # Header, Sidebar, and Layout Shell
│   └── resume/       # ResumeUploadDropzone Component
├── public/           # Static assets
├── tailwind.config.js# Tailwind CSS Configuration
└── package.json      # Node.js dependencies & scripts
```
