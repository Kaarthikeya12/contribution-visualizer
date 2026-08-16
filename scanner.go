package main

import (
	"os"
	"path/filepath"
)

func scanDirectory(path string) []string {
	var repositories []string

	entries, err := os.ReadDir(path)
	if err != nil {
		return repositories
	}

	for _, entry := range entries {
		if entry.Name() == ".git" {
			repositories = append(repositories, path)
			continue
		}

		if entry.IsDir() {
			newPath := filepath.Join(path, entry.Name())
			repositories = append(repositories, scanDirectory(newPath)...)
		}
	}

	return repositories
}
