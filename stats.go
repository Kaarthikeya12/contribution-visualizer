package main

func calculateDailyCommits(commits []CommitInfo, email string) map[string]int {
	dailyCommits := make(map[string]int)

	for _, commit := range commits {
		if email != "" && commit.Email != email {
			continue
		}

		day := commit.Date.Local().Format("2006-01-02")
		dailyCommits[day]++
	}

	return dailyCommits
}
