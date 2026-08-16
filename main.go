package main

import (
	"fmt"
	"os"
)

func main() {
	fmt.Println("Git Contribution Visualizer")

	currentDirectory, err := os.Getwd()
	if err != nil {
		fmt.Println("Error:", err)
		return
	}

	fmt.Println("Scanning:", currentDirectory)
}