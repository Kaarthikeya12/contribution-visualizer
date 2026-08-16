package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"time"
)

// RepositoryInfo holds per-repository analysis data.
type RepositoryInfo struct {
	Name         string `json:"name"`
	Path         string `json:"path"`
	Commits      int    `json:"commits"`
	ActiveDays   int    `json:"activeDays"`
	LastActivity string `json:"lastActivity"`
}

// DayDetail holds the per-day breakdown for commit details.
type DayDetail struct {
	Date         string   `json:"date"`
	Count        int      `json:"count"`
	Repositories []string `json:"repositories"`
}

// AnalysisResponse is the JSON structure returned by the API.
type AnalysisResponse struct {
	Repositories  int                  `json:"repositories"`
	Statistics    Statistics           `json:"statistics"`
	Contributions map[string]int       `json:"contributions"`
	RepoList      []RepositoryInfo     `json:"repoList"`
	DayDetails    map[string]DayDetail `json:"dayDetails"`
}

// ErrorResponse is the JSON structure for error responses.
type ErrorResponse struct {
	Error   string `json:"error"`
	Message string `json:"message"`
}

func writeJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, ErrorResponse{
		Error:   http.StatusText(status),
		Message: message,
	})
}

func analyzeHandler(w http.ResponseWriter, r *http.Request) {
	directory := r.URL.Query().Get("directory")
	email := r.URL.Query().Get("email")

	if directory == "" {
		writeError(w, http.StatusBadRequest, "directory parameter is required")
		return
	}

	// Validate directory exists
	info, err := os.Stat(directory)
	if err != nil || !info.IsDir() {
		writeError(w, http.StatusBadRequest, "directory does not exist or is not accessible")
		return
	}

	repositories := scanDirectory(directory)

	if len(repositories) == 0 {
		writeError(w, http.StatusNotFound, "no Git repositories found in the specified directory")
		return
	}

	var allCommits []CommitInfo
	repoList := []RepositoryInfo{}

	// dayRepos tracks which repos contributed on each day
	dayRepos := make(map[string]map[string]bool)

	for _, repoPath := range repositories {
		commits, err := getCommits(repoPath)
		if err != nil {
			continue
		}

		// Filter commits by email for this repo
		var filtered []CommitInfo
		for _, c := range commits {
			if email != "" && c.Email != email {
				continue
			}
			filtered = append(filtered, c)
		}

		if len(filtered) == 0 {
			continue
		}

		repoName := filepath.Base(repoPath)

		// Calculate per-repo stats
		activeDaysMap := make(map[string]bool)
		var lastDate time.Time

		for _, c := range filtered {
			day := c.Date.Local().Format("2006-01-02")
			activeDaysMap[day] = true

			if c.Date.After(lastDate) {
				lastDate = c.Date
			}

			// Track which repos contributed on each day
			if dayRepos[day] == nil {
				dayRepos[day] = make(map[string]bool)
			}
			dayRepos[day][repoName] = true
		}

		lastActivityStr := ""
		if !lastDate.IsZero() {
			lastActivityStr = lastDate.Local().Format("2006-01-02")
		}

		repoList = append(repoList, RepositoryInfo{
			Name:         repoName,
			Path:         repoPath,
			Commits:      len(filtered),
			ActiveDays:   len(activeDaysMap),
			LastActivity: lastActivityStr,
		})

		allCommits = append(allCommits, filtered...)
	}

	// Sort repos by commit count descending
	sort.Slice(repoList, func(i, j int) bool {
		return repoList[i].Commits > repoList[j].Commits
	})

	daily := calculateDailyCommits(allCommits, "")
	stats := calculateStatistics(daily)

	// Build day details
	dayDetails := make(map[string]DayDetail)
	for day, count := range daily {
		repos := []string{}
		if dayRepos[day] != nil {
			for repo := range dayRepos[day] {
				repos = append(repos, repo)
			}
			sort.Strings(repos)
		}

		dayDetails[day] = DayDetail{
			Date:         day,
			Count:        count,
			Repositories: repos,
		}
	}

	response := AnalysisResponse{
		Repositories:  len(repoList),
		Statistics:    stats,
		Contributions: daily,
		RepoList:      repoList,
		DayDetails:    dayDetails,
	}

	writeJSON(w, http.StatusOK, response)
}

// corsMiddleware adds CORS headers for local development.
func corsMiddleware(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:3000")
		w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Accept")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		next(w, r)
	}
}

func startServer() {
	http.HandleFunc("/api/analyze", corsMiddleware(analyzeHandler))

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("API server listening on http://localhost:%s", port)
	log.Fatal(http.ListenAndServe(":"+port, nil))
}
