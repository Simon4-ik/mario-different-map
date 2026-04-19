import {
  createCollectible,
  createPowerUp,
} from './creators/creators.js';

import { createWorld1Level1 } from './levels/level_1.js';
import { createWorld1Level2 } from './levels/level_2.js';
import { createWorld1Level3 } from './levels/level_3.js';
import { renderVisibleTiles } from './tilemap/tilemap.js';

function startGame() {
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('score-board').classList.remove('hidden');
    document.getElementById('game-world').classList.remove('hidden');
    const game = new GameEngine();
    game.initializeGame();
    window.game = game;
}
class GameEngine {
    constructor() {
        this.gameplan = document.getElementById('game-world');
        this.gameContainer = document.getElementById('game-container');
        this.player = document.getElementById('player');
        this.platformsContainer = document.getElementById('platforms');
        this.enemiesContainer = document.getElementById('enemies');
        this.collectiblesContainer = document.getElementById('collectibles');
        this.backgroundContainer = document.getElementById('background');
        this.scoreBoard = document.getElementById('score-board');
        
        // Game state
        this.gameState = 'playing'; // 'playing', 'paused', 'gameOver', 'gameWin'
        this.score = 0;
        this.lives = 3;
        this.gameTime = 0;
        this.startTime = Date.now();
        this.level = 1;
        this.world = 1;
        this.lastFrameTime = 0;
        this.isFinishLineActive = true;
        
        // Camera and world
        const DEFAULT_WORLD_HEIGHT = 800;
        this.cameraX = 0;
        this.appwidth = 0;
        this.worldWidth = 3000; // Classic Mario level width
        this.worldHeight = 800;
        this.gravity = 0.8;
        this.friction = 0.85;
        this.jumpPower = -15; // Increased jump power
        this.moveSpeed = 4;
        
        // Player physics and state
        this.playerX = 100;
        this.playerY = this.worldHeight - 160;
        this.playerVelocityX = 0;
        this.playerVelocityY = 0;
        this.playerOnGround = false;
        this.playerDirection = 1; // 1 for right, -1 for left
        this.playerState = 'small'; // 'small', 'big', 'fire'
        this.playerInvincible = false;
        this.playerInvincibleTime = 0;
        this.playerStarMode = false;
        this.pentogramActivated = false;
        this.playerStarTime = 0;
        this.canDoubleJump = true; // Add double jump capability
        this.hasDoubleJumped = false;
        this.jumpKeyPressedLastFrame = false;
        this.lastGroundTime = 0;
        this.jumpCooldown = 180;
        
        // Scoreboard pagination and last submitted score (for message on pagination)
        this.scoreboardPage = {};
        this.lastSubmittedScore = {};
        
        // Game objects
        this.platforms = [];
        this.enemies = [];
        this.collectibles = [];
        this.backgroundElements = [];
        this.powerUps = [];
        this.pipes = [];
        this.blocks = [];
        
        // Input handling
        this.keys = {};
        this.setupInputHandling();
        
        // Handle window resize
        window.addEventListener('resize', () => {
            this.worldHeight = Math.min(window.innerHeight, DEFAULT_WORLD_HEIGHT);
        });
        
        // Initialize game
        this.startGameLoop();

        this.starAngle = 0;
        this.orbitRadius = 30; // Radius of the orbit around Mario
        this.orbitingStar = document.createElement('div');
        this.orbitingStar.className = 'orbiting-star';
        this.orbitingStar.style.display = 'none';
        this.gameplan.appendChild(this.orbitingStar);
    }
    
    // Sound methods
    playSound(soundId) {
        const sound = document.getElementById(soundId);
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(err => console.log('Sound play error:', err));
        }
    }
    
    playJumpSound() {
        this.playSound('jump-sound');
    }
    
    playKickSound() {
        this.playSound('kick-sound');
    }
    
    playBrickSound() {
        this.playSound('brick-sound');
    }
    
    playCoinSound() {
        this.playSound('coin-sound');
    }
    
    playPowerUpSound() {
        this.playSound('powerup-sound');
    }
    
    playDieSound() {
        this.playSound('die-sound');
    }
    
    playWinSound() {
        this.playSound('win-sound');
    }
    
    playLevelMusic(level) {
        // Stop all level music first
        const level1Music = document.getElementById('level1-music');
        const level2Music = document.getElementById('level2-music');
        const level3Music = document.getElementById('level3-music');
        
        level1Music.pause();
        level2Music.pause();
        level3Music.pause();
        
        // Reset all music to beginning
        level1Music.currentTime = 0;
        level2Music.currentTime = 0;
        level3Music.currentTime = 0;
        
        // Play appropriate level music
        if (level === 1) {
            level1Music.play().catch(err => console.log('Level 1 music error:', err));
        } else if (level === 2) {
            level2Music.play().catch(err => console.log('Level 2 music error:', err));
        } else if (level === 3) {
            level3Music.play().catch(err => console.log('Level 3 music error:', err));
        }
    }
    
    initializeGame() {
        console.log('Initializing authentic Super Mario Bros game...');
        this.playLevelMusic(1);
        createWorld1Level1(this);
        this.applyLevelTheme(1);
        this.updateUI();
        console.log('Game initialized with classic Mario gameplay!');
    }
    
    applyLevelTheme(level) {
        // Remove all level classes
        this.gameplan.classList.remove('level-1', 'level-2', 'level-3');
        this.gameContainer.classList.remove('level-1', 'level-2', 'level-3');
        // Add current level class
        this.gameplan.classList.add(`level-${level}`);
        this.gameContainer.classList.add(`level-${level}`);
        
        
    }
    
    createLevelIndicator(level, theme) {
        // Remove existing indicator
        let existingIndicator = document.querySelector('.level-indicator');
        if (existingIndicator) {
            existingIndicator.remove();
        }
        
        // Create new indicator
        const indicator = document.createElement('div');
        indicator.className = 'level-indicator';
        indicator.innerHTML = `
            <div class="level-title">LEVEL ${level}</div>
            <div class="level-theme">${theme}</div>
        `;
        
        // Position indicator in top-right of game world
        indicator.style.position = 'absolute';
        indicator.style.top = '20px';
        indicator.style.right = '20px';
        indicator.style.zIndex = '2000';
        indicator.style.padding = '15px 20px';
        indicator.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        indicator.style.border = '3px solid #FFD700';
        indicator.style.borderRadius = '15px';
        indicator.style.color = '#FFD700';
        indicator.style.fontFamily = 'Courier New, monospace';
        indicator.style.fontWeight = 'bold';
        indicator.style.textAlign = 'center';
        indicator.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
        indicator.style.animation = 'levelIndicatorGlow 2s infinite alternate';
        
        this.gameplan.appendChild(indicator);
    }

    clearLevel() {
        // Clear arrays
        this.platforms = [];
        this.enemies = [];
        this.collectibles = [];
        this.powerUps = [];
        this.pipes = [];
        this.blocks = [];
        this.backgroundElements = [];
        
        this.platformsContainer.innerHTML = '';
        this.enemiesContainer.innerHTML = '';
        this.collectiblesContainer.innerHTML = '';
        this.backgroundContainer.innerHTML = '';
    }
    
    setupInputHandling() {
        // Keyboard event listeners
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            // Pause game with P key
            if (e.code === 'KeyP') {
                this.togglePause();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        // Button event listeners
        document.getElementById('continue-btn').addEventListener('click', () => {
            this.togglePause();
        });
        
        document.getElementById('restart-btn').addEventListener('click', () => {
            this.restartGame();
        });
        
        document.getElementById('play-again-btn').addEventListener('click', () => {
            this.restartGame();
        });
        
        document.getElementById('play-again-win-btn').addEventListener('click', () => {
            this.restartGame();
        });
        
        document.getElementById('next-level-btn').addEventListener('click', () => {
            this.hideLevelComplete();
            this.nextLevel();
        });
        
        // Score submission handlers
        document.getElementById('submit-score-btn').addEventListener('click', () => {
            this.submitScore('game-over');
        });
        
        document.getElementById('submit-score-win-btn').addEventListener('click', () => {
            this.submitScore('game-win');
        });
        
        // Enter key support for name input
        document.getElementById('player-name').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.submitScore('game-over');
            }
        });
        
        document.getElementById('player-name-win').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.submitScore('game-win');
            }
        });
        
        // Pagination handlers for game over
        document.getElementById('prev-page-btn').addEventListener('click', () => {
            this.changePage('game-over', -1);
        });
        
        document.getElementById('next-page-btn').addEventListener('click', () => {
            this.changePage('game-over', 1);
        });
        
        // Pagination handlers for game win
        document.getElementById('prev-page-btn-win').addEventListener('click', () => {
            this.changePage('game-win', -1);
        });
        
        document.getElementById('next-page-btn-win').addEventListener('click', () => {
            this.changePage('game-win', 1);
        });
    }
    
    togglePause() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            document.getElementById('pause-menu').classList.remove('hidden');
        } else if (this.gameState === 'paused') {
            this.gameState = 'playing';
            document.getElementById('pause-menu').classList.add('hidden');
        }
    }
    
    restartGame() {
        // Reset game state
        this.gameState = 'playing';
        this.score = 0;
        this.lives = 3;
        this.gameTime = 0;
        this.startTime = Date.now();
        this.level = 1; // Reset level
        this.cameraX = 0; // Reset camera
        this.appwidth = 0;
        this.lastFrameTime = 0;
        
        // Reset scoreboard pagination and last submitted score
        this.scoreboardPage = {};
        this.lastSubmittedScore = {};
        
        // Hide menus
        document.getElementById('pause-menu').classList.add('hidden');
        document.getElementById('game-over').classList.add('hidden');
        document.getElementById('game-win').classList.add('hidden'); // Hide game win screen
        
        // Reset scoreboard UI state
        document.getElementById('name-input-section').classList.remove('hidden');
        document.getElementById('scoreboard-section').classList.add('hidden');
        document.getElementById('name-input-section-win').classList.remove('hidden');
        document.getElementById('scoreboard-section-win').classList.add('hidden');
        document.getElementById('player-name').value = '';
        document.getElementById('player-name-win').value = '';
        
        // Reset collectibles
        this.collectibles.forEach(collectible => {
            collectible.collected = false;
            collectible.element.style.display = 'block';
        });
        
        // Reset enemies
        this.enemies.forEach(enemy => {
            enemy.element.style.display = 'block';
        });
        
        // Reset power-ups
        this.powerUps.forEach(powerUp => {
            powerUp.collected = false;
            powerUp.element.style.display = 'block';
        });
        
        // Reset blocks
        this.blocks.forEach(block => {
            block.hit = false;
            if (block.type === 'question') {
                block.element.innerHTML = '❓';
                block.element.style.background = '#FFD700';
            }
        });
        
        // Reset pipes
        this.pipes.forEach(pipe => {
            pipe.element.style.display = 'block';
        });

        this.backgroundElements.forEach(element => {
            element.style.display = 'none';
        });
        
        // Reset player
        this.playerX = 100;
        this.playerY = this.worldHeight - 160;
        this.playerVelocityX = 0;
        this.playerVelocityY = 0;
        this.playerState = 'small';
        this.playerInvincible = false;
        this.playerInvincibleTime = 0;
        this.playerStarMode = false;
        this.isFinishLineActive = true;
        this.pentogramActivated = false;
        this.playerStarTime = 0;
        this.playerOnGround = false;
        this.playerDirection = 1;
        this.canDoubleJump = true; // Reset double jump
        this.hasDoubleJumped = false;
        
        // Update UI
        createWorld1Level1(this);
        this.applyLevelTheme(1);
        this.updateUI();
        this.playLevelMusic(1);
        // Reset camera
        this.gameplan.style.transform = 'translateX(0px)';
    }
    
    startGameLoop() {
        const gameLoop = (currentTime) => {
            if (this.gameState === 'playing') {
                this.update(currentTime);
                this.render();
            } else if (this.gameState === 'paused') {
                this.renderPauseOverlay();
            }
            // Continue the loop
            requestAnimationFrame(gameLoop);
        };
        
        // Start the game loop
        requestAnimationFrame(gameLoop);
    }

    updateScoreboardPosition() {
        // The scoreboard's left position should be the camera's current x position.
        // We need to move the scoreboard the opposite direction of the game world.
        const scoreboardLeftPosition = this.cameraX;
        this.scoreBoard.style.transform = `translateX(${this.appwidth+scoreboardLeftPosition}px)`;
    }

    update(currentTime) {
        const deltaTime = currentTime - this.lastFrameTime;
        this.lastFrameTime = currentTime;
        
        // Update game time
        this.gameTime = (Date.now() - this.startTime) / 1000;
        
        // Handle input
        this.handleInput();
        
        // Update player physics
        this.updatePlayerPhysics();
        
        // Update enemies
        this.updateEnemies();
        
        // Update collectibles and power-ups
        this.updateCollectiblesAndPowerUps();
        
        // Check level completion
        this.checkLevelComplete();
        
        this.updateScoreboardPosition();

        // Update UI
        this.updateUI();
    }
    
    handleInput() {
        // Horizontal movement
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) {
            this.playerVelocityX = -this.moveSpeed;
            this.playerDirection = -1;
        } else if (this.keys['ArrowRight'] || this.keys['KeyD']) {
            this.playerVelocityX = this.moveSpeed;
            this.playerDirection = 1;
        } else {
            this.playerVelocityX *= this.friction;
        }
        const jumpKeyPressed = this.keys['ArrowUp'] || this.keys['KeyW'] || this.keys['Space'];
        // Jumping
        if (jumpKeyPressed && this.playerOnGround) {
            const now = performance.now();
            if((now - this.lastGroundTime) >= this.jumpCooldown){
                this.playerVelocityY = this.jumpPower;
                this.playerOnGround = false;
                this.canDoubleJump = true;
                this.hasDoubleJumped = false; 
                this.playJumpSound(); // Play jump sound
            }
        } else if (jumpKeyPressed && !this.jumpKeyPressedLastFrame && this.canDoubleJump && !this.hasDoubleJumped) {
            this.playerVelocityY = this.jumpPower;
            this.canDoubleJump = false; // Prevent further double jumps
            this.hasDoubleJumped = true; // Mark as double jumped
            this.playJumpSound(); // Play jump sound for double jump
            // Create double jump effect
            this.createDoubleJumpEffect();
        }
        
        // Apply gravity
        this.playerVelocityY += this.gravity;
        this.jumpKeyPressedLastFrame = jumpKeyPressed;
    }
    
    updatePlayerPhysics() {
        // Update position
        this.playerX += this.playerVelocityX;
        this.playerY += this.playerVelocityY;
        
        // World boundaries
        if (this.playerX < 0) {
            this.playerX = 0;
            this.playerVelocityX = 0;
        }
        if (this.playerX > this.worldWidth - 40) {
            this.playerX = this.worldWidth - 40;
            this.playerVelocityX = 0;
        }
        let platcol = false;
        // Platform collision
        this.platforms.forEach(platform => {
            if (this.checkCollision(
                this.playerX, this.playerY, 40, this.getPlayerHeight(),
                platform.x, platform.y, platform.width, platform.height
            )) {
                // Landing on top of platform
                if (this.playerVelocityY > 0 && this.playerY < platform.y) {
                    this.playerY = platform.y - this.getPlayerHeight();
                    this.playerVelocityY = 0;
                    if(!this.playerOnGround){
                        this.lastGroundTime = performance.now();
                    }
                    this.playerOnGround = true;
                    this.canDoubleJump = true; 
                    this.hasDoubleJumped = false;
                    platcol = true;
                }
                // Hitting platform from below
                else if (this.playerVelocityY < 0 && this.playerY > platform.y + platform.height) {
                    this.playerY = platform.y + platform.height;
                    this.playerVelocityY = 0;
                    platcol = true;
                }
                // Hitting platform from sides
                else if (this.playerVelocityX > 0 && this.playerX < platform.x) {
                    this.playerX = platform.x - 40;
                    this.playerVelocityX = 0;
                    platcol = true;
                }
                else if (this.playerVelocityX < 0 && this.playerX > platform.x + platform.width) {
                    this.playerX = platform.x + platform.width;
                    this.playerVelocityX = 0;
                    platcol = true;
                }
            }
        });
        
        // Check block collisions
        this.blocks.forEach(block => {
            if (this.checkCollision(
                this.playerX, this.playerY, 40, this.getPlayerHeight(),
                block.x, block.y, block.width, block.height
            )) {
                // Hitting block from below (classic Mario mechanic)
                if(block.type === 'goal' && !this.isFinishLineActive){
                    return;
                }
                if (this.playerVelocityY < 0 && this.playerY >= block.y && this.playerY <= block.y + block.height) {
                    this.playerY = block.y + block.height;
                    this.playerVelocityY = 0;
                    this.hitBlock(block);
                }
                // Landing on top of block
                else if (this.playerVelocityY > 0 && this.playerY < block.y) {
                    this.playerY = block.y - this.getPlayerHeight();
                    this.playerVelocityY = 0;
                    if(!this.playerOnGround){
                        this.lastGroundTime = performance.now();
                    }
                    this.playerOnGround = true;
                }
            }
        });
        
        // Check pipe collisions
        this.pipes.forEach(pipe => {
            if (this.checkCollision(
                this.playerX, this.playerY, 40, this.getPlayerHeight(),
                pipe.x, pipe.y, pipe.width, pipe.height
            )) {
                // Hitting pipe from sides
                if (this.playerVelocityX > 0 && this.playerX < pipe.x) {
                    this.playerX = pipe.x - 40;
                    this.playerVelocityX = 0;
                } else if (this.playerVelocityX < 0 && this.playerX < pipe.x+pipe.width && platcol) {
                    this.playerX = pipe.x + pipe.width;
                    this.playerVelocityX = 0;
                } else if (this.playerY <= pipe.y+pipe.height && this.playerX > pipe.x && this.playerX < pipe.x+pipe.width){
                    this.playerY = pipe.y - this.getPlayerHeight();
                    this.playerVelocityY = 0;
                    if(!this.playerOnGround){
                        this.lastGroundTime = performance.now();
                    }
                    this.playerOnGround = true;
                    this.canDoubleJump = true; 
                    this.hasDoubleJumped = false;
                }
            }
        });
        
        // Check if player fell off the world
        if (this.playerY > this.worldHeight) {
            this.playerLoseLife();
        }
        
        // Update invincibility
        if (this.playerInvincible) {
            this.playerInvincibleTime--;
            if (this.playerInvincibleTime <= 0) {
                this.playerInvincible = false;
            }
        }
        
        // Update star mode
        if (this.playerStarMode) {
            this.playerStarTime--;
            if (this.playerStarTime <= 0) {
                this.playerStarMode = false;
                this.pentogramActivated = false;
                this.playerState = 'big';
            }
        }
        
        // Update camera to follow player
        this.updateCamera();
    }
    
    updateCamera() {
        // Camera follows player with offset
        const targetCameraX = this.playerX - 400 // Keep player centered
        
        // Smooth camera movement
        this.cameraX += (targetCameraX - this.cameraX) * 0.1;
        // Don't let camera go beyond world boundaries
        if (this.cameraX < 0) {
            this.cameraX = 0;
        }
        // Allow camera to go all the way to the end of the level
        const maxCameraX = this.worldWidth - 800; // 800 is the visible area width
        if (this.cameraX > maxCameraX) {
            this.cameraX = maxCameraX;
        }
        let appwidth;
        if(window.screen.width >= 4000){
            appwidth = 1000;
        } else if (window.screen.width  >= 3000){
            appwidth = 700;
        } else if(window.screen.width  >= 1900){
            appwidth = 350;
        } else if(window.screen.width  >= 1600){
            appwidth = 650;
        } else if(window.screen.width  >= 1400){
            appwidth = 750;
        } else if(window.screen.width  >= 1000){
            appwidth = 700;
        } else{
            appwidth = 900;
        }
        this.gameplan.style.transform = `translateX(${appwidth-this.cameraX}px)`;

        // Tile-map visibility culling: no-op when the visible column range
        // hasn't changed, so this is cheap to call every frame.
        renderVisibleTiles(this);
    }
    
    getPlayerHeight() {
        return this.playerState === 'small' ? 32 : 64;
    }
    
    hitBlock(block) {
        if (block.hit) return;
        block.hit = true;
        
        if (block.type === 'question') {
            // Spawn power-up or coin
            if (block.content === 'mushroom') {
                this.spawnPowerUp(block.x, block.y - 20, 'mushroom');
            } else if (block.content === 'star') {
                this.spawnPowerUp(block.x, block.y - 20, 'star');
            } else if (block.content === 'coin') {
                this.spawnCoin(block.x, block.y - 20);
            }
            
            // Change question block to used block
            block.element.innerHTML = '⬜';
            block.element.style.background = '#8B4513';
        } else if (block.type === 'brick_1' || block.type === 'brick_2' || block.type === 'underworld_brick_1' || block.type === 'underworld_brick_2' || block.type === 'overworld_brick_1' || block.type === 'overworld_brick_2') {
            // Break brick if Mario is big
            if (this.playerState !== 'small') {
                block.element.style.display = 'none';
                this.blocks = this.blocks.filter(b => b !== block);
                this.score += 50;
                this.playBrickSound(); // Play brick sound
            } 
        }
    }
    
    spawnPowerUp(x, y, type) {
        const powerUp = createPowerUp(this.collectiblesContainer, x, y, type);
        this.powerUps.push(powerUp);
        
        // Make power-up fall with gravity
        powerUp.velocityY = 0;
        powerUp.falling = true;
    }
    
    spawnCoin(x, y) {
        const coin = createCollectible(this.collectiblesContainer, x, y, 'coin');
        this.collectibles.push(coin);
        
        // Make coin bounce
        coin.velocityY = -5;
        coin.bouncing = true;
    }
    
    updateCollectiblesAndPowerUps() {
        // Update coins with bouncing animation
        this.collectibles.forEach(collectible => {
            if (collectible.bouncing) {
                collectible.velocityY += 0.3; // Gravity
                collectible.y += collectible.velocityY;
                
                // Check ground collision
                if (collectible.y > this.worldHeight - 100) {
                    collectible.y = this.worldHeight - 100;
                    collectible.velocityY = 0;
                    collectible.bouncing = false;
                }
                
                collectible.element.style.top = collectible.y + 'px';
            }
            
            if (!collectible.collected && this.checkCollision(
                this.playerX, this.playerY, 40, this.getPlayerHeight(),
                collectible.x, collectible.y, collectible.width, collectible.height
            )) {
                collectible.collected = true;
                collectible.element.style.display = 'none';
                this.score += 100;
                this.playCoinSound(); // Play coin sound
            }
        });
        
        // Update power-ups with falling animation
        this.powerUps.forEach(powerUp => {
            if (powerUp.falling) {
                powerUp.velocityY += 0.3; // Gravity
                powerUp.y += powerUp.velocityY;
                
                // Check ground collision
                if (powerUp.y > this.worldHeight - 100) {
                    powerUp.y = this.worldHeight - 100;
                    powerUp.velocityY = 0;
                    powerUp.falling = false;
                }
                
                powerUp.element.style.top = powerUp.y + 'px';
            }
            
            if (!powerUp.collected && this.checkCollision(
                this.playerX, this.playerY, 40, this.getPlayerHeight(),
                powerUp.x, powerUp.y, powerUp.width, powerUp.height
            )) {
                powerUp.collected = true;
                powerUp.element.style.display = 'none';
                this.playPowerUpSound(); // Play power-up sound
                this.collectPowerUp(powerUp.type);
            }
        });
    }
    
    collectPowerUp(type) {
        switch (type) {
            case 'mushroom':
                if (this.playerState === 'small') {
                    this.playerState = 'big';
                    this.score += 200;
                }
                break;
            case 'fireflower':
                if (this.playerState === 'big') {
                    this.playerState = 'fire';
                    this.score += 300;
                }
                break;
            case 'star':
                this.playerStarMode = true;
                this.playerStarTime = 600; // 10 seconds at 60fps
                this.playerState = 'star';
                this.score += 500;
                break;
            case 'pentogram':
                this.pentogramActivated = true;
                this.playerStarMode = true;
                this.playerStarTime = 3000; // 10 seconds at 60fps
                this.playerState = 'star';
                this.score += 2000;
                break;
        }
    }
    
    updateEnemies() {
        this.enemies.forEach(enemy => {
            // Move enemy
            enemy.y += 0.8;
            enemy.x += enemy.velocityX;
            
            // Check platform boundaries
            let onPlatform = false;
            this.platforms.forEach(platform => {
                if (enemy.x >= platform.x && enemy.x + enemy.width <= platform.x + platform.width) {
                    if (enemy.y + enemy.height >= platform.y && enemy.y <= platform.y + platform.height) {
                        onPlatform = true;
                        enemy.y = platform.y - enemy.height;
                    }
                }
            });
            this.pipes.forEach(pipe => {
                if (this.checkCollision(
                    enemy.x, enemy.y, enemy.width, enemy.height,
                    pipe.x, pipe.y, pipe.width, pipe.height
                )) {
                    if ((enemy.velocityX > 0 && enemy.x < pipe.x) || (enemy.velocityX < 0 && enemy.x < pipe.x+pipe.width)) {
                        enemy.velocityX *= -1;
                        enemy.direction *= -1;
                        enemy.x = enemy.x < pipe.x ? pipe.x-enemy.width : pipe.x+pipe.width;
                    }
                }
            });
            
            // Reverse direction if at edge
            if (!onPlatform || enemy.x <= 0 || enemy.x >= this.worldWidth - enemy.width) {
                enemy.velocityX *= -1;
                enemy.direction *= -1;
            }
            
            // Update enemy position
            enemy.element.style.left = enemy.x + 'px';
            enemy.element.style.top  = enemy.y + 'px';
            enemy.element.style.transform = ` scaleX(${enemy.direction})`;
            
            // Check collision with player
            if (this.checkCollision(
                this.playerX, this.playerY, 40, this.getPlayerHeight(),
                enemy.x, enemy.y, enemy.width, enemy.height
            )) {
                // If player is in star mode, defeat enemy
                if (this.playerStarMode) {
                    enemy.health--;
                    this.flashEnemyRed(enemy);
                    if (enemy.health <= 0) {
                        enemy.element.style.display = 'none';
                        this.enemies = this.enemies.filter(e => e !== enemy);
                        this.Bossdefeat(enemy.type);
                        this.score += 100;
                        this.playKickSound(); // Play kick sound
                    }
                }
                // If player is falling on enemy, defeat enemy
                else if (this.playerVelocityY > 0 && this.playerY < enemy.y) {
                    enemy.health--;
                    this.flashEnemyRed(enemy);
                    if (enemy.health <= 0) {
                        enemy.element.style.display = 'none';
                        this.enemies = this.enemies.filter(e => e !== enemy);
                        this.Bossdefeat(enemy.type);
                        this.score += 100;
                        this.playKickSound(); // Play kick sound
                    }
                    this.playerVelocityY = -10; // Bounce off enemy
                } else {
                    // Player gets hit
                    this.playerHit();
                }
            }
        });
    }

    Bossdefeat(type){
        if(type === 'bowser'){
            document.getElementById('block goal').classList.remove('hidden');
            document.getElementById('finishLine').classList.remove('hidden');
            document.getElementById('arrow').classList.remove('hidden');
            this.isFinishLineActive = true;
        }
    }

    flashEnemyRed(enemy) {
        enemy.element.style.filter = 'brightness(1.5) saturate(2) hue-rotate(-50deg)'; 
        // Or: enemy.element.style.backgroundColor = 'red';
        
        setTimeout(() => {
            enemy.element.style.filter = ''; // Reset to normal
            // Or: enemy.element.style.backgroundColor = '';
        }, 150); // Flash for 150ms
    }
    
    playerHit() {
        if (this.playerInvincible || this.playerStarMode) return;
        
        if (this.playerState === 'small') {
            this.playerLoseLife();
        } else {
            // Mario gets hit and becomes small
            this.playerState = 'small';
            this.playerInvincible = true;
            this.playerInvincibleTime = 120; // 2 seconds at 60fps
            this.score += 50;
        }
    }
    
    checkCollision(x1, y1, w1, h1, x2, y2, w2, h2) {
        return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
    }
    
    playerLoseLife() {
        this.lives--;
        if (this.lives <= 0) {
            this.gameOver();
        } else {
            // Reset player position
            this.playerX = 100;
            this.playerY = 300;
            this.playerVelocityX = 0;
            this.playerVelocityY = 0;
            this.playerState = 'small'; // Reset player state
            this.playDieSound(); // Play die sound
        }
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('final-time').textContent = this.formatTime(this.gameTime);
        document.getElementById('game-over').classList.remove('hidden');
        
        // Show name input section, hide scoreboard
        document.getElementById('name-input-section').classList.remove('hidden');
        document.getElementById('scoreboard-section').classList.add('hidden');
        
        // Focus on name input
        setTimeout(() => {
            document.getElementById('player-name').focus();
        }, 100);
    }
    
    render() {
        // Update player position using transform for optimal performance
        this.player.style.transform = `translate3d(${this.playerX}px, ${this.playerY}px, 0)`;
        
        // Update player appearance based on state
        this.updatePlayerAppearance();
        
        // Make player flash when invincible
        if (this.playerInvincible && Math.floor(this.playerInvincibleTime / 10) % 2 === 0) {
            this.player.style.opacity = '0.5';
        } else {
            this.player.style.opacity = '1';
        }
        
        // Add star effect when in star mode
        if (this.playerStarMode && !this.pentogramActivated) {
            this.player.style.filter = 'brightness(1.5) drop-shadow(0 0 10px #FFD700)';
        } else if(this.playerStarMode && this.pentogramActivated) {
            this.player.style.filter = 'brightness(0)';
        } else{
            this.player.style.filter = 'none';
        }
    }

    renderPauseOverlay() {
        const pauseMenu = document.getElementById('pause-menu');
        pauseMenu.classList.remove('hidden');
    }
    
    updatePlayerAppearance() {
        // Remove all state classes
        this.player.classList.remove('small', 'big', 'fire', 'star');
        
        // Add current state class
        this.player.classList.add(this.playerState);
        
        // Flip player based on direction
        if (this.playerDirection === -1) {
            this.player.style.transform += ' scaleX(-1)';
        }
        
        // Update player size based on state
        if (this.playerState === 'small') {
            this.player.style.height = '32px';
        } else {
            this.player.style.height = '64px';
        }

        if (this.playerStarMode) {
            this.orbitingStar.style.display = 'block';
            this.starAngle += 0.1; // Adjust speed of orbit
            const starX = this.playerX + this.orbitRadius * Math.cos(this.starAngle);
            const starY = this.playerY + this.orbitRadius * Math.sin(this.starAngle);
            this.orbitingStar.style.transform = `translate(${starX}px, ${starY}px)`;
        } else {
            this.orbitingStar.style.display = 'none';
        }
    }
    
    updateUI() {
        // Update timer
        document.getElementById('timer').textContent = this.formatTime(this.gameTime);
        
        // Update score
        document.getElementById('score').textContent = this.score;
        // Update lives
        document.getElementById('lives').textContent = this.lives;
        
        // Update level
        document.getElementById('level').textContent = this.level >= 3 ? 3 : this.level;
    }
    
    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    
    checkLevelComplete() {
        // Check if player reached the goal
        if(!this.isFinishLineActive){
            return;
        }
        const goalBlock = this.blocks.find(b => b.type === 'goal');
        if (goalBlock) {
            // Very lenient collision detection for goal - just needs to be close
            const goalCenterX = goalBlock.x + goalBlock.width / 2;
            const goalCenterY = goalBlock.y + goalBlock.height / 2;
            const playerCenterX = this.playerX + 20; // Player width is 40
            const playerCenterY = this.playerY + this.getPlayerHeight() / 2;
            
            const distance = Math.sqrt(
                Math.pow(goalCenterX - playerCenterX, 2) + 
                Math.pow(goalCenterY - playerCenterY, 2)
            );
            
            if (distance < 120) { // Increased to 120 pixels for easier completion
                this.levelComplete();
            }
        }
    }
    
    levelComplete() {
        this.score += 1000; // Bonus for completing level
        this.level++;
        
        // Get level theme name
        let levelTheme = '';
        if (this.level === 2) {
            levelTheme = '🌟 Overworld Theme';
        } else if (this.level === 3) {
            levelTheme = '⚡ Underground Theme';
        } else if (this.level === 4) {
            levelTheme = '💀 Water Theme';
        }
        
        // Show level complete screen
        document.getElementById('completed-level').textContent = this.level - 1;
        document.getElementById('level-score').textContent = this.score;
        document.getElementById('level-time').textContent = this.formatTime(this.gameTime);
        
        // Add theme information to the level complete screen
        const levelCompleteContent = document.querySelector('.level-complete-content');
        let themeInfo = levelCompleteContent.querySelector('.theme-info');
        if (!themeInfo) {
            themeInfo = document.createElement('p');
            themeInfo.className = 'theme-info';
            themeInfo.style.color = '#FFD700';
            themeInfo.style.fontWeight = 'bold';
            levelCompleteContent.insertBefore(themeInfo, levelCompleteContent.querySelector('button'));
        }
        themeInfo.textContent = `Theme: ${levelTheme}`;
        
        document.getElementById('level-complete').classList.remove('hidden');
        
        // Pause the game
        this.gameState = 'levelcomplete';
        
        // Play level complete sound (use power-up sound for now)
        this.playPowerUpSound();
    }
    
    hideLevelComplete() {
        document.getElementById('level-complete').classList.add('hidden');
        this.gameState = 'playing';
    }
    
    nextLevel() {
        // Check if player has won the game
        if (this.level > 3) {
            this.gameWin();
            return;
        }
        this.backgroundElements.forEach(element => {
            element.style.display = 'none';
        });
        // Create next level based on current level
        if (this.level === 2) {
            console.log('🎮 Starting Level 2: Underground Theme (Medium Difficulty)');
            createWorld1Level2(this);
            this.applyLevelTheme(2);
            this.playLevelMusic(2);
        } else if (this.level === 3) {
            console.log('💀 Starting Level 3: Water Theme (Hard Difficulty)');
            createWorld1Level3(this);
            this.applyLevelTheme(3);
            this.playLevelMusic(3);
        } else {
            console.log('🌟 Starting Level 1: Overworld Theme (Easy Difficulty)');
            createWorld1Level1(this); // Fallback
            this.applyLevelTheme(1);
            this.playLevelMusic(1);
        }
        
        // Reset player position for new level
        this.playerX = 100;
        this.playerY = this.worldHeight - 160;
        this.cameraX = 0;
        this.playerVelocityX = 0;
        this.playerVelocityY = 0;
        this.playerState = 'small';
        this.lives = 3;
        this.playerInvincible = false;
        this.playerInvincibleTime = 0;
        this.playerStarMode = false;
        this.playerStarTime = 0;
        this.playerOnGround = false;
        this.playerDirection = 1;
        this.canDoubleJump = true; // Reset double jump
        this.hasDoubleJumped = false;
        
        // Update UI
        this.updateUI();
        
        

        // Reset camera
        this.gameplan.style.transform = 'translateX(0px)';
    }
    
    gameWin() {
        this.gameState = 'gameWin';
        document.getElementById('final-score-win').textContent = this.score;
        document.getElementById('final-time-win').textContent = this.formatTime(this.gameTime);
        document.getElementById('levels-completed').textContent = this.level-1;
        document.getElementById('game-win').classList.remove('hidden');
        
        // Show name input section, hide scoreboard
        document.getElementById('name-input-section-win').classList.remove('hidden');
        document.getElementById('scoreboard-section-win').classList.add('hidden');
        
        // Focus on name input
        setTimeout(() => {
            document.getElementById('player-name-win').focus();
        }, 100);
        
        this.playWinSound(); // Play win sound
    }

    createDoubleJumpEffect() {
        const doubleJumpEffect = document.createElement('div');
        doubleJumpEffect.className = 'double-jump-effect';
        doubleJumpEffect.style.left = this.playerX + 'px';
        doubleJumpEffect.style.top = this.playerY + 'px';
        doubleJumpEffect.style.width = '10px';
        doubleJumpEffect.style.height = '10px';
        doubleJumpEffect.style.backgroundColor = '#FFD700'; // Golden color
        doubleJumpEffect.style.borderRadius = '50%';
        doubleJumpEffect.style.position = 'absolute';
        doubleJumpEffect.style.zIndex = '100'; // Ensure it's above other elements
        doubleJumpEffect.style.opacity = '0.8';
        doubleJumpEffect.style.animation = 'doubleJumpEffect 0.5s ease-out';
        
        this.platformsContainer.appendChild(doubleJumpEffect);

        // Remove the effect after animation
        setTimeout(() => {
            doubleJumpEffect.remove();
        }, 500);
    }
    
    async submitScore(screenType) {
        const nameInput = screenType === 'game-over' 
            ? document.getElementById('player-name')
            : document.getElementById('player-name-win');
        
        const playerName = nameInput.value.trim();
        
        if (!playerName) {
            alert('Please enter your name');
            return;
        }
        
        const scoreData = {
            name: playerName,
            Score: this.score,
            time: this.formatTime(this.gameTime)
        };
        
        try {
            const response = await fetch('http://localhost:8080/scores', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(scoreData)
            });
            
            if (!response.ok) {
                throw new Error('Failed to submit score');
            }
            
            const submitResult = await response.json();
            
            // Store rank and percentile info
            scoreData.rank = submitResult.rank;
            scoreData.totalScores = submitResult.totalScores;
            scoreData.percentile = submitResult.percentile;
            this.lastSubmittedScore[screenType] = scoreData;

            // Hide name input, show scoreboard
            if (screenType === 'game-over') {
                document.getElementById('name-input-section').classList.add('hidden');
                document.getElementById('scoreboard-section').classList.remove('hidden');
            } else {
                document.getElementById('name-input-section-win').classList.add('hidden');
                document.getElementById('scoreboard-section-win').classList.remove('hidden');
            }
            
            // Load and display scoreboard
            await this.loadScoreboard(screenType, scoreData);
        } catch (error) {
            console.error('Error submitting score:', error);
            alert('Failed to submit score. Please try again.');
        }
    }
    
    async loadScoreboard(screenType, submittedScore = null) {
        try {
            // Get current page from stored state or default to 1
            if (!this.scoreboardPage) {
                this.scoreboardPage = {};
            }
            if (!this.scoreboardPage[screenType]) {
                this.scoreboardPage[screenType] = 1;
            }
            
            const page = this.scoreboardPage[screenType];
            const response = await fetch(`http://localhost:8080/scores?page=${page}&limit=5`);

            if (!response.ok) {
                throw new Error('Failed to load scoreboard');
            }

            const data = await response.json();

            // Use passed submittedScore or last submitted for this screen (e.g. when changing page)
            const scoreToShow = submittedScore !== undefined ? submittedScore : (this.lastSubmittedScore && this.lastSubmittedScore[screenType]) || null;
            this.displayScoreboard(screenType, data, scoreToShow);
        } catch (error) {
            console.error('Error loading scoreboard:', error);
            alert('Failed to load scoreboard. Please try again.');
        }
    }
    
    displayScoreboard(screenType, data, submittedScore) {
        const tbody = screenType === 'game-over'
            ? document.getElementById('scoreboard-body')
            : document.getElementById('scoreboard-body-win');
        
        const messageDiv = screenType === 'game-over'
            ? document.getElementById('scoreboard-message')
            : document.getElementById('scoreboard-message-win');
        
        const pageInfo = screenType === 'game-over'
            ? document.getElementById('page-info')
            : document.getElementById('page-info-win');
        
        const prevBtn = screenType === 'game-over'
            ? document.getElementById('prev-page-btn')
            : document.getElementById('prev-page-btn-win');
        
        const nextBtn = screenType === 'game-over'
            ? document.getElementById('next-page-btn')
            : document.getElementById('next-page-btn-win');
        
        // Clear existing rows
        tbody.innerHTML = '';
        
        // Display message with percentile if submitted score exists
        if (submittedScore) {
            const allScores = data.scores || [];
            
            // Find position in current displayed scores
            const positionInPage = allScores.findIndex(s => 
                s.name === submittedScore.name && 
                s.Score === submittedScore.Score && 
                s.time === submittedScore.time
            );
            
            if (positionInPage !== -1) {
                // Score is visible on current page
                const actualRank = (data.page - 1) * 5 + positionInPage + 1;
                const percentile = submittedScore.percentile || 0;
                const percentileText = percentile > 0 ? `top ${percentile}%` : 'bottom 100%';
                messageDiv.textContent = `Congrats ${this.escapeHtml(submittedScore.name)}, you are in the ${percentileText}, on the ${this.getOrdinal(actualRank)} position.`;
            } else if (submittedScore.rank) {
                // Score is not on current page, but we have rank info
                const percentile = submittedScore.percentile || 0;
                const percentileText = percentile > 0 ? `top ${percentile}%` : 'bottom 100%';
                messageDiv.textContent = `Congrats ${this.escapeHtml(submittedScore.name)}, you are in the ${percentileText}, on the ${this.getOrdinal(submittedScore.rank)} position.`;
            } else {
                messageDiv.textContent = `Score submitted successfully, ${this.escapeHtml(submittedScore.name)}!`;
            }
        } else {
            messageDiv.textContent = 'Top Scores';
        }
        
        // Display scores
        data.scores.forEach(score => {
            const row = document.createElement('tr');
            
            // Highlight if this is the submitted score
            if (submittedScore && 
                score.name === submittedScore.name && 
                score.Score === submittedScore.Score && 
                score.time === submittedScore.time) {
                row.style.backgroundColor = 'rgba(255, 215, 0, 0.3)';
                row.style.fontWeight = 'bold';
            }
            
            row.innerHTML = `
                <td>${this.getOrdinal(score.Rank)}</td>
                <td>${this.escapeHtml(score.name)}</td>
                <td>${score.Score}</td>
                <td>${score.time}</td>
            `;
            
            tbody.appendChild(row);
        });
        
        // Update pagination
        pageInfo.textContent = `Page ${data.page}/${data.totalPages}`;
        prevBtn.disabled = data.page <= 1;
        nextBtn.disabled = data.page >= data.totalPages;
    }
    
    
    compareTime(time1, time2) {
        const [min1, sec1] = time1.split(':').map(Number);
        const [min2, sec2] = time2.split(':').map(Number);
        const total1 = min1 * 60 + sec1;
        const total2 = min2 * 60 + sec2;
        return total1 - total2;
    }
    
    getOrdinal(n) {
        const s = ["th", "st", "nd", "rd"];
        const v = n % 100;
        return n + (s[(v - 20) % 10] || s[v] || s[0]);
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    changePage(screenType, direction) {
        if (!this.scoreboardPage) {
            this.scoreboardPage = {};
        }
        if (!this.scoreboardPage[screenType]) {
            this.scoreboardPage[screenType] = 1;
        }

        this.scoreboardPage[screenType] += direction;

        // Reload scoreboard with new page (lastSubmittedScore passed inside loadScoreboard)
        this.loadScoreboard(screenType);
    }
}

// Performance monitoring utility
class PerformanceMonitor {
    constructor() {
        this.metrics = {
            fps: 0,
            frameTime: 0,
            memoryUsage: 0,
            domNodes: 0
        };
        
        this.startMonitoring();
    }
    
    startMonitoring() {
        setInterval(() => {
            this.updateMetrics();
            this.logMetrics();
        }, 1000);
    }
    
    updateMetrics() {
        // Count DOM nodes
        this.metrics.domNodes = document.querySelectorAll('*').length;
        
        // Memory usage (if available)
        if (performance.memory) {
            this.metrics.memoryUsage = Math.round(performance.memory.usedJSHeapSize / 1024 / 1024);
        }
    }
    
    logMetrics() {
        console.log('Performance Metrics:', {
            'DOM Nodes': this.metrics.domNodes,
            'Memory Usage (MB)': this.metrics.memoryUsage,
            'Timestamp': new Date().toISOString()
        });
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Start performance monitoring
    const performanceMonitor = new PerformanceMonitor();
    
    // Start the game
    document.getElementById('start-btn').addEventListener('click', startGame);
    
    console.log('🎮 Super Mario Style Game initialized!');
    console.log('🎯 Target: 60 FPS with smooth animations');
    console.log('⚡ Performance monitoring enabled');
    console.log('🎮 Use P to pause, Arrow keys to move, Space to jump');
}); 