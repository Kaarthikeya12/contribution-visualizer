package main

import (
	"fmt"
	"os"
)

func main() {
	fmt.Println("╔════════════════════════════════════╗")
	fmt.Println("║     Git Contribution Visualizer    ║")
	fmt.Println("╚════════════════════════════════════╝")

	if len(os.Args) < 2 {
		fmt.Println("\nUsage: go run . <directory>")
		return
	}

	directory := os.Args[1]

	fmt.Println("\nScanning:", directory)

	repositories := scanDirectory(directory)

	fmt.Printf("\nFound %d repositories.\n", len(repositories))

	allCommits := []CommitInfo{}

	for _, repository := range repositories {
		fmt.Println("Reading:", repository)

		commits, err := getCommits(repository)
		if err != nil {
			fmt.Println("  Error:", err)
			continue
		}

		allCommits = append(allCommits, commits...)
	}

	fmt.Printf("\nTotal commits found: %d\n", len(allCommits))

	dailyCommits := calculateDailyCommits(allCommits, "")

	stats := calculateStatistics(dailyCommits)

	fmt.Println("\nStatistics")
	fmt.Println("==========")
	fmt.Println("Total commits:", stats.TotalCommits)
	fmt.Println("Active days:", stats.ActiveDays)
	fmt.Println("Current streak:", stats.CurrentStreak)
	fmt.Println("Longest streak:", stats.LongestStreak)

	renderHeatmap(dailyCommits)
}
