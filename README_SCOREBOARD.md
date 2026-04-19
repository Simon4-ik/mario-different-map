# Scoreboard Feature

This document describes the scoreboard feature implementation for the game.

## Features

- **Score Submission**: After game ends (win or lose), player can submit their score with their name
- **Scoreboard Display**: Shows top 5 scores with pagination
- **Percentile Display**: Shows player's position percentile (e.g., "top 6%")
- **Rank Display**: Shows player's rank position (e.g., "2nd position")

## API Server

The scoreboard uses a Go API server that must be running for the feature to work.

### Running the Server

1. Make sure you have Go installed (https://golang.org/)

2. Start the server:
```bash
go run server.go
```

The server will start on `http://localhost:8080`

### API Endpoints

- **POST /scores**: Submit a new score
  - Request body: `{"name": "PlayerName", "Score": 12345, "time": "05:40"}`
  - Response: `{"message": "Score saved successfully", "rank": 2, "totalScores": 50, "percentile": 96}`

- **GET /scores?page=1&limit=5**: Get paginated scores
  - Query parameters:
    - `page`: Page number (default: 1)
    - `limit`: Scores per page (default: 5)
  - Response: `{"scores": [...], "page": 1, "limit": 5, "totalPages": 10, "totalScores": 50}`

### Data Storage

Scores are stored in `scores.json` file in JSON format. The file is automatically created when the first score is submitted.

## Usage

1. Start the Go server: `go run server.go`
2. Open the game in a browser
3. Play the game
4. When the game ends (win or lose), enter your name and submit your score
5. View the scoreboard with top scores

## Notes

- The server must be running before submitting scores
- Scores are sorted by score (descending), then by time (ascending for same score)
- Percentile is calculated as: `(1 - (rank - 1) / totalScores) * 100`
- The scoreboard displays 5 scores per page with pagination controls
