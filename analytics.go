package main

import (
	"sort"
)

type Statistics struct {
	TotalCommits  int `json:"totalCommits"`
	ActiveDays    int `json:"activeDays"`
	CurrentStreak int `json:"currentStreak"`
	LongestStreak int `json:"longestStreak"`
}

func calculateStatistics(daily map[string]int) Statistics {
	stats := Statistics{}

	stats.TotalCommits = 0
	stats.ActiveDays = len(daily)

	for _, count := range daily {
		stats.TotalCommits += count
	}

	days := make([]string, 0, len(daily))

	for day := range daily {
		days = append(days, day)
	}

	sort.Strings(days)

	longest := 0
	current := 0

	for i, day := range days {
		if daily[day] > 0 {
			current++

			if current > longest {
				longest = current
			}

			if i == len(days)-1 {
				stats.CurrentStreak = current
			}
		} else {
			current = 0
		}
	}

	stats.LongestStreak = longest

	return stats
}
