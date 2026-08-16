# Git Contribution Visualizer

> Understand your coding activity across every local repository.

An end-to-end full-stack developer analytics platform that recursively scans local Git repositories, extracts commit history using `go-git`, and presents an interactive GitHub-style contribution dashboard.

---

## Features

- 📅 **GitHub-Style Contribution Calendar**: 52-week date-aware grid showing daily commit intensity with month and weekday labels.
- 📊 **Interactive Statistics**: Computes Total Commits, Active Days, Current Streak, and Longest Streak across scanned repositories.
- 📁 **Repository Analytics**: Per-repository breakdowns including commit count, active days, and last activity timestamps.
- 📈 **Activity Timeline**: Interactive bar chart displaying commit trends over configurable timeframes (`7D`, `30D`, `3M`, `6M`, `1Y`, `ALL`).
- 🔍 **Dynamic Filters**: Filter contributions by custom date ranges and specific repositories.
- 💡 **Clickable Contribution Details**: Click any cell on the calendar to view daily commit totals and repository activity badges.
- ⚡ **Native Git Parsing**: Uses Go and `go-git` to parse binary object stores directly without shell dependencies.

---

## Architecture & Data Flow

```
+------------------------+
|  Next.js Frontend      |  (React, TypeScript, Tailwind CSS, Lucide)
|  http://localhost:3000 |
+-----------+------------+
            |
            | HTTP REST API (CORS enabled)
            v
+-----------+------------+
|  Go REST API Engine    |  (net/http, encoding/json)
|  http://localhost:8080 |
+-----------+------------+
            |
            | In-memory repository scan & Git parsing
            v
+-----------+------------+
|  go-git Engine         |  (github.com/go-git/go-git/v5)
+-----------+------------+
            |
            v
+------------------------+
| Local Git Repositories |  (os.ReadDir, .git inspection)
+------------------------+
```

---

## Tech Stack

### Backend
- **Go** (1.26+)
- **go-git/v5** (Native Git repository engine)
- **REST API** (`net/http`)

### Frontend
- **Next.js 16** (App Router, Turbopack)
- **React 19**
- **TypeScript**
- **Tailwind CSS v4**
- **Lucide React** (Icons)

---

## Getting Started / Local Setup

### Prerequisites
- [Go](https://golang.org/doc/install) (v1.20 or later)
- [Node.js](https://nodejs.org/) (v18 or later) & `npm`

---

### Running the Project

#### 1. Backend (Go)

In Terminal 1:

```bash
cd ~/Desktop/PROJECTS/contribution-visualizer
go run .
```

The Go REST API will start listening on `http://localhost:8080`.

#### 2. Frontend (Next.js)

In Terminal 2:

```bash
cd ~/Desktop/PROJECTS/contribution-visualizer/web
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## API Reference

### `GET /api/analyze`

Analyzes all local Git repositories found within a given directory path.

#### Query Parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| `directory` | `string` | **Yes** | Absolute file path to scan for Git repositories |
| `email` | `string` | No | Git author email filter (optional) |

#### Example Request

```bash
curl "http://localhost:8080/api/analyze?directory=/home/kaarthikeya/Desktop/PROJECTS&email=user@example.com"
```

#### Example Response

```json
{
  "repositories": 9,
  "statistics": {
    "totalCommits": 74,
    "activeDays": 28,
    "currentStreak": 28,
    "longestStreak": 28
  },
  "contributions": {
    "2026-08-16": 5,
    "2026-08-17": 4
  },
  "repoList": [
    {
      "name": "contribution-visualizer",
      "path": "/home/kaarthikeya/Desktop/PROJECTS/contribution-visualizer",
      "commits": 4,
      "activeDays": 1,
      "lastActivity": "2026-08-17"
    }
  ],
  "dayDetails": {
    "2026-08-17": {
      "date": "2026-08-17",
      "count": 4,
      "repositories": ["contribution-visualizer"]
    }
  }
}
```

---

## Security Notes

For local portfolio use, the application accepts absolute filesystem paths available to the running Go process. In public cloud deployments, file system paths are restricted or isolated to prevent unauthorized directory traversal.

---

## Future Improvements

- [ ] Support commit message drill-downs per repository
- [ ] Export contribution graphics (PNG / SVG)
- [ ] Multi-author comparative analytics
