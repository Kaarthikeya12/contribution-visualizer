package main

import (
	"fmt"
	"sort"
)

func renderHeatmap(daily map[string]int) {
	fmt.Println("\nContribution Heatmap")
	fmt.Println("====================")

	days := make([]string, 0, len(daily))

	for day := range daily {
		days = append(days, day)
	}

	sort.Strings(days)

	for _, day := range days {
		count := daily[day]

		var symbol string

		switch {
		case count == 0:
			symbol = "·"
		case count <= 2:
			symbol = "░"
		case count <= 5:
			symbol = "▒"
		case count <= 10:
			symbol = "▓"
		default:
			symbol = "█"
		}

		fmt.Printf("%s %s %d\n", day, symbol, count)
	}
}
