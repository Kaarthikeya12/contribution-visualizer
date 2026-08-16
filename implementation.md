# Git Contribution Visualizer — Full-Stack Implementation

## Overview

Turn the existing Go CLI + barebones Next.js frontend into a polished, portfolio-quality full-stack developer analytics dashboard.

## What Already Exists

### Go Backend (fully functional)
| File | Purpose |
|------|---------|
| [main.go](file:///home/kaarthikeya/Desktop/PROJECTS/contribution-visualizer/main.go) | Entry point, calls `startServer()` |
| [scanner.go](file:///home/kaarthikeya/Desktop/PROJECTS/contribution-visualizer/scanner.go) | Recursively scans directories for `.git` repos |
| [git.go](file:///home/kaarthikeya/Desktop/PROJECTS/contribution-visualizer/git.go) | Opens repos with go-git, extracts `CommitInfo` (hash, author, email, date, message) |
| [stats.go](file:///home/kaarthikeya/Desktop/PROJECTS/contribution-visualizer/stats.go) | `calculateDailyCommits()` — filters by email, groups by date |
| [analytics.go](file:///home/kaarthikeya/Desktop/PROJECTS/contribution-visualizer/analytics.go) | `Statistics` struct + `calculateStatistics()` — total commits, active days, streaks |
| [heatmap.go](file:///home/kaarthikeya/Desktop/PROJECTS/contribution-visualizer/heatmap.go) | Terminal-only heatmap rendering (not needed for web) |
| [api.go](file:///home/kaarthikeya/Desktop/PROJECTS/contribution-visualizer/api.go) | Basic HTTP server with `/api/analyze` endpoint + CORS |

### Next.js Frontend (broken)
| File | Purpose |
|------|---------|
| [page.tsx](file:///home/kaarthikeya/Desktop/PROJECTS/contribution-visualizer/web/src/app/page.tsx) | Basic form + rudimentary grid (not calendar-aligned) |
| [layout.tsx](file:///home/kaarthikeya/Desktop/PROJECTS/contribution-visualizer/web/src/app/layout.tsx) | Root layout with Geist fonts |
| [globals.css](file:///home/kaarthikeya/Desktop/PROJECTS/contribution-visualizer/web/src/app/globals.css) | Tailwind v4 import + basic vars |

---

## Step 1: Fix Next.js Crash

> [!CAUTION]
> **Root Cause Found**: [tsconfig.json](file:///home/kaarthikeya/Desktop/PROJECTS/contribution-visualizer/web/tsconfig.json) line 22 contains a `0x16` (SYN) control character before `@/*` in the paths alias. This is what causes "Bad control character in string literal in JSON". Additionally, `next.config.ts` is missing (only `.bak` exists).

**Fix:**
1. Replace `"\u0016@/*"` with `"@/*"` in tsconfig.json
2. Restore `next.config.ts` from the `.bak` file
3. Verify `npm run dev` works

---

## Step 2: Enhance Go Backend API

The existing API returns aggregated data but no per-repository breakdown. We need to extend it.

### [MODIFY] [api.go](file:///home/kaarthikeya/Desktop/PROJECTS/contribution-visualizer/api.go)

- Add `RepositoryInfo` struct (name, commits, active days, last activity, commit list)
- Extend `AnalysisResponse` to include `[]RepositoryInfo`
- Add per-repo commit info to support clickable day details (which repos contributed on a given day)
- Add proper CORS headers for all methods (`Access-Control-Allow-Headers`, `Access-Control-Allow-Methods`)
- Add proper error response JSON format
- Keep configurable PORT

All changes build on existing functions (`scanDirectory`, `getCommits`, `calculateDailyCommits`, `calculateStatistics`). No Git logic is duplicated.

---

## Step 3: Build Professional Frontend

### Frontend Architecture

```
web/src/
├── app/
│   ├── layout.tsx          (update metadata, fonts)
│   ├── page.tsx            (main dashboard page)
│   └── globals.css         (design system)
├── components/
│   ├── Header.tsx           (hero + tagline + CTA)
│   ├── AnalysisForm.tsx     (inputs + button + states)
│   ├── StatsCards.tsx       (5 stat cards with icons)
│   ├── ContributionCalendar.tsx  (GitHub-style calendar)
│   ├── RepositoryList.tsx   (repo cards sorted by activity)
│   ├── ActivityChart.tsx    (commits over time with period filters)
│   ├── DayDetail.tsx        (click-to-view day commit details)
│   └── Filters.tsx          (date range, repo, email filters)
├── lib/
│   └── api.ts              (typed API client)
└── types/
    └── api.ts              (TypeScript interfaces)
```

### Key UI Features
- **Dark theme** with zinc/neutral palette + green accent (matching existing design direction)
- **GitHub-style contribution calendar** — proper 52-week × 7-day grid, date-aligned, with month/weekday labels
- **Stat cards** with lucide-react icons
- **Repository cards** sorted by commit count
- **Activity chart** using lightweight SVG (no heavy lib)
- **Day detail popover** on calendar click
- **Filters** for date range, repo, email
- **Loading/error/empty states** throughout
- **Responsive design** down to mobile
- **Inter font** from Google Fonts for clean typography

---

## Step 4: Quality & Documentation

- Run `go fmt ./...` and `go test ./...`
- Run `npm run build` (fix all TS/ESLint errors)
- Create comprehensive `README.md`

---

## Verification Plan

### Automated Tests
```bash
cd ~/Desktop/PROJECTS/contribution-visualizer && go fmt ./... && go vet ./...
cd ~/Desktop/PROJECTS/contribution-visualizer/web && npm run build
```

### Manual Verification
1. Start Go backend: `go run .` → verify "Server running on :8080"
2. Start frontend: `cd web && npm run dev` → verify localhost:3000 renders
3. Enter a real directory + email → verify real data appears
4. Verify calendar is properly date-aligned
5. Click a day → verify detail popover
6. Check repository list shows real repos
7. Check activity chart shows real data
