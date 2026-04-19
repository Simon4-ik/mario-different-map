# 🎮 Super Mario Style Game

A high-performance, 60 FPS Super Mario-style platformer built with vanilla JavaScript and DOM manipulation. This game demonstrates advanced web performance optimization techniques while delivering smooth, engaging gameplay.

FOR REFERENCE, LAUNCH BOTH THE GAME AND GO SERVER
To run the project, just type in the console:
```bash
$ python3 -m http.server &
```

After this, the game will be opened on:
```bash
localhost:8000
```

Or, you can open the game using extension Live Server.

To check FPS, Layers and Paint flashing, open the game in either **Chrome** or **Firefox**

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


## Features
1. 3 levels
2. Different sprites and textures
3. Audio