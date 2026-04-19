package main

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"sort"
	"strconv"
	"strings"
)

// Score represents a single game score entry
type Score struct {
	Name  string `json:"name"`
	Rank  int    `json:"Rank"`
	Score int    `json:"Score"`
	Time  string `json:"time"`
}

// Scoreboard stores all scores
type Scoreboard struct {
	Scores []Score `json:"scores"`
}

const (
	dataFile = "scores.json"
	port     = ":8080"
)

var scoreboard Scoreboard

func main() {
	// Load existing scores from file
	loadScores()

	// Setup CORS middleware
	corsMiddleware := func(next http.HandlerFunc) http.HandlerFunc {
		return func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Access-Control-Allow-Origin", "*")
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

			if r.Method == "OPTIONS" {
				w.WriteHeader(http.StatusOK)
				return
			}

			next(w, r)
		}
	}

	// Setup routes
	http.HandleFunc("/scores", corsMiddleware(handleScores))
	http.HandleFunc("/scores/", corsMiddleware(handleScoresWithPagination))

	fmt.Printf("Server starting on port %s\n", port)
	fmt.Printf("API endpoints:\n")
	fmt.Printf("  GET  /scores - Get all scores (sorted)\n")
	fmt.Printf("  GET  /scores?page=1&limit=5 - Get paginated scores\n")
	fmt.Printf("  POST /scores - Submit a new score\n")
	log.Fatal(http.ListenAndServe(port, nil))
}

func handleScores(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		handleGetScores(w, r)
	case http.MethodPost:
		handlePostScore(w, r)
	default:
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

func handleScoresWithPagination(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	handleGetScores(w, r)
}

func handleGetScores(w http.ResponseWriter, r *http.Request) {
	// Get pagination parameters
	pageStr := r.URL.Query().Get("page")
	limitStr := r.URL.Query().Get("limit")

	page := 1
	limit := 5

	if pageStr != "" {
		if p, err := strconv.Atoi(pageStr); err == nil && p > 0 {
			page = p
		}
	}

	if limitStr != "" {
		if l, err := strconv.Atoi(limitStr); err == nil && l > 0 {
			limit = l
		}
	}

	// Sort scores by score (descending), then by time (ascending for same score)
	sortedScores := make([]Score, len(scoreboard.Scores))
	copy(sortedScores, scoreboard.Scores)

	sort.Slice(sortedScores, func(i, j int) bool {
		if sortedScores[i].Score != sortedScores[j].Score {
			return sortedScores[i].Score > sortedScores[j].Score
		}
		// If scores are equal, sort by time (shorter time is better)
		return compareTime(sortedScores[i].Time, sortedScores[j].Time) < 0
	})

	// Update ranks
	for i := range sortedScores {
		sortedScores[i].Rank = i + 1
	}

	// Calculate pagination
	totalScores := len(sortedScores)
	totalPages := (totalScores + limit - 1) / limit
	if totalPages == 0 {
		totalPages = 1
	}

	start := (page - 1) * limit
	end := start + limit
	if end > totalScores {
		end = totalScores
	}

	var paginatedScores []Score
	if start < totalScores {
		paginatedScores = sortedScores[start:end]
	}

	// Create response
	response := map[string]interface{}{
		"scores":      paginatedScores,
		"page":        page,
		"limit":       limit,
		"totalPages":  totalPages,
		"totalScores": totalScores,
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

func handlePostScore(w http.ResponseWriter, r *http.Request) {
	var newScore Score

	body, err := io.ReadAll(r.Body)
	if err != nil {
		http.Error(w, "Error reading request body", http.StatusBadRequest)
		return
	}

	if err := json.Unmarshal(body, &newScore); err != nil {
		http.Error(w, "Invalid JSON format", http.StatusBadRequest)
		return
	}

	// Validate required fields
	if newScore.Name == "" {
		http.Error(w, "Name is required", http.StatusBadRequest)
		return
	}

	// Add timestamp if not provided (for sorting purposes)
	if newScore.Time == "" {
		newScore.Time = "00:00"
	}

	// Add score to scoreboard
	scoreboard.Scores = append(scoreboard.Scores, newScore)

	// Save to file
	if err := saveScores(); err != nil {
		http.Error(w, "Error saving score", http.StatusInternalServerError)
		return
	}

	// Calculate rank for the new score
	sortedScores := make([]Score, len(scoreboard.Scores))
	copy(sortedScores, scoreboard.Scores)

	sort.Slice(sortedScores, func(i, j int) bool {
		if sortedScores[i].Score != sortedScores[j].Score {
			return sortedScores[i].Score > sortedScores[j].Score
		}
		return compareTime(sortedScores[i].Time, sortedScores[j].Time) < 0
	})

	// Find rank of submitted score
	rank := 0
	for i, score := range sortedScores {
		if score.Name == newScore.Name && score.Score == newScore.Score && score.Time == newScore.Time {
			rank = i + 1
			break
		}
	}

	totalScores := len(sortedScores)
	percentile := 0
	if totalScores > 0 && rank > 0 {
		percentile = int((1.0 - float64(rank-1)/float64(totalScores)) * 100)
		if percentile < 1 {
			percentile = 1
		}
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"message":     "Score saved successfully",
		"rank":        rank,
		"totalScores": totalScores,
		"percentile":  percentile,
	})
}

func loadScores() {
	if _, err := os.Stat(dataFile); os.IsNotExist(err) {
		scoreboard = Scoreboard{Scores: []Score{}}
		return
	}

	data, err := os.ReadFile(dataFile)
	if err != nil {
		log.Printf("Error reading scores file: %v", err)
		scoreboard = Scoreboard{Scores: []Score{}}
		return
	}

	if err := json.Unmarshal(data, &scoreboard); err != nil {
		log.Printf("Error parsing scores file: %v", err)
		scoreboard = Scoreboard{Scores: []Score{}}
		return
	}
}

func saveScores() error {
	data, err := json.MarshalIndent(scoreboard, "", "  ")
	if err != nil {
		return err
	}

	return os.WriteFile(dataFile, data, 0644)
}

// compareTime compares two time strings in MM:SS format
// Returns: -1 if t1 < t2, 0 if t1 == t2, 1 if t1 > t2
func compareTime(t1, t2 string) int {
	time1 := parseTime(t1)
	time2 := parseTime(t2)

	if time1 < time2 {
		return -1
	} else if time1 > time2 {
		return 1
	}
	return 0
}

// parseTime converts MM:SS string to seconds for comparison
func parseTime(timeStr string) int {
	parts := strings.Split(timeStr, ":")
	if len(parts) != 2 {
		return 0
	}

	minutes, err1 := strconv.Atoi(parts[0])
	seconds, err2 := strconv.Atoi(parts[1])

	if err1 != nil || err2 != nil {
		return 0
	}

	return minutes*60 + seconds
}
