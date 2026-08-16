package main

import (
	"time"

	"github.com/go-git/go-git/v5"
	"github.com/go-git/go-git/v5/plumbing/object"
)

type CommitInfo struct {
	Hash    string
	Author  string
	Email   string
	Date    time.Time
	Message string
}

func getCommits(repositoryPath string) ([]CommitInfo, error) {
	repository, err := git.PlainOpen(repositoryPath)
	if err != nil {
		return nil, err
	}

	commits, err := repository.Log(&git.LogOptions{})
	if err != nil {
		return nil, err
	}

	var results []CommitInfo

	err = commits.ForEach(func(commit *object.Commit) error {
		results = append(results, CommitInfo{
			Hash:    commit.Hash.String(),
			Author:  commit.Author.Name,
			Email:   commit.Author.Email,
			Date:    commit.Author.When,
			Message: commit.Message,
		})

		return nil
	})

	if err != nil {
		return nil, err
	}

	return results, nil
}
