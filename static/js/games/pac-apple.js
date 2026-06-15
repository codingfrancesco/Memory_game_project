class PacAppleGame {
    constructor() {
        this.canvas = document.getElementById('pacCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.scoreDisplay = document.getElementById('score');
        this.livesDisplay = document.getElementById('lives');
        this.startBtn = document.getElementById('startBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.gameOverModal = document.getElementById('gameOverModal');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        
        this.gridSize = 20;
        this.cols = Math.floor(this.canvas.width / this.gridSize);
        this.rows = Math.floor(this.canvas.height / this.gridSize);
        
        this.player = { x: 1, y: 1, dx: 0, dy: 0 };
        this.apples = [];
        this.enemies = [];
        
        this.score = 0;
        this.lives = 3;
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameLoop = null;
        
        this.startBtn.addEventListener('click', () => this.startGame());
        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.playAgainBtn.addEventListener('click', () => this.startGame());
        
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        
        this.initializeGame();
    }
    
    initializeGame() {
        this.score = 0;
        this.lives = 3;
        this.player = { x: 1, y: 1, dx: 0, dy: 0 };
        this.apples = [];
        this.enemies = [];
        
        // Spawn apples
        for (let i = 0; i < 5; i++) {
            this.spawnApple();
        }
        
        // Spawn enemies
        for (let i = 0; i < 2; i++) {
            this.enemies.push({
                x: Math.floor(Math.random() * this.cols),
                y: Math.floor(Math.random() * this.rows),
                dx: Math.random() > 0.5 ? 1 : -1,
                dy: Math.random() > 0.5 ? 1 : -1
            });
        }
        
        this.updateDisplay();
        this.draw();
    }
    
    startGame() {
        this.gameRunning = true;
        this.gameOverModal.classList.add('hidden');
        this.startBtn.textContent = 'Game Running';
        clearInterval(this.gameLoop);
        this.gameLoop = setInterval(() => this.update(), 100);
    }
    
    resetGame() {
        clearInterval(this.gameLoop);
        this.gameRunning = false;
        this.initializeGame();
        this.startBtn.textContent = 'Start Game';
        this.gameOverModal.classList.add('hidden');
    }
    
    handleKeyDown(e) {
        if (!this.gameRunning) return;
        
        const key = e.key.toLowerCase();
        if (e.key === 'ArrowUp' || key === 'w') {
            this.player.dx = 0;
            this.player.dy = -1;
        } else if (e.key === 'ArrowDown' || key === 's') {
            this.player.dx = 0;
            this.player.dy = 1;
        } else if (e.key === 'ArrowLeft' || key === 'a') {
            this.player.dx = -1;
            this.player.dy = 0;
        } else if (e.key === 'ArrowRight' || key === 'd') {
            this.player.dx = 1;
            this.player.dy = 0;
        }
    }
    
    handleMouseMove(e) {
        if (!this.gameRunning) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        const gridX = Math.floor(mouseX / this.gridSize);
        const gridY = Math.floor(mouseY / this.gridSize);
        
        // Move towards mouse
        if (gridX < this.player.x) this.player.dx = -1;
        else if (gridX > this.player.x) this.player.dx = 1;
        else this.player.dx = 0;
        
        if (gridY < this.player.y) this.player.dy = -1;
        else if (gridY > this.player.y) this.player.dy = 1;
        else this.player.dy = 0;
    }
    
    spawnApple() {
        let x, y, valid;
        do {
            valid = true;
            x = Math.floor(Math.random() * this.cols);
            y = Math.floor(Math.random() * this.rows);
            
            // Check if position is free
            if (this.player.x === x && this.player.y === y) valid = false;
            this.enemies.forEach(e => {
                if (e.x === x && e.y === y) valid = false;
            });
        } while (!valid);
        
        this.apples.push({ x, y });
    }
    
    update() {
        if (!this.gameRunning) return;
        
        // Update player
        const newX = this.player.x + this.player.dx;
        const newY = this.player.y + this.player.dy;
        
        if (newX >= 0 && newX < this.cols && newY >= 0 && newY < this.rows) {
            this.player.x = newX;
            this.player.y = newY;
        }
        
        // Check apple collision
        this.apples = this.apples.filter(apple => {
            if (apple.x === this.player.x && apple.y === this.player.y) {
                this.score += 10;
                this.spawnApple();
                return false;
            }
            return true;
        });
        
        // Update enemies
        this.enemies.forEach(enemy => {
            enemy.x += enemy.dx;
            enemy.y += enemy.dy;
            
            // Bounce off walls
            if (enemy.x <= 0 || enemy.x >= this.cols - 1) {
                enemy.dx = -enemy.dx;
            }
            if (enemy.y <= 0 || enemy.y >= this.rows - 1) {
                enemy.dy = -enemy.dy;
            }
            
            // Check collision with player
            if (enemy.x === this.player.x && enemy.y === this.player.y) {
                this.lives--;
                if (this.lives <= 0) {
                    this.endGame();
                } else {
                    // Reset player position
                    this.player.x = 1;
                    this.player.y = 1;
                }
            }
        });
        
        this.updateDisplay();
        this.draw();
    }
    
    updateDisplay() {
        this.scoreDisplay.textContent = this.score;
        this.livesDisplay.textContent = '❤️'.repeat(Math.max(0, this.lives));
    }
    
    endGame() {
        clearInterval(this.gameLoop);
        this.gameRunning = false;
        document.getElementById('resultText').textContent = 'Game Over!';
        document.getElementById('finalScore').textContent = this.score;
        this.gameOverModal.classList.remove('hidden');
    }
    
    draw() {
        // Background
        this.ctx.fillStyle = '#1a1a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Grid
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 0.5;
        for (let i = 0; i <= this.cols; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
        }
        for (let i = 0; i <= this.rows; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
        
        // Draw apples
        this.apples.forEach(apple => {
            this.ctx.fillStyle = '#ff4444';
            this.ctx.fillRect(apple.x * this.gridSize + 2, apple.y * this.gridSize + 2, this.gridSize - 4, this.gridSize - 4);
        });
        
        // Draw enemies
        this.ctx.fillStyle = '#8844ff';
        this.enemies.forEach(enemy => {
            this.ctx.fillRect(enemy.x * this.gridSize + 2, enemy.y * this.gridSize + 2, this.gridSize - 4, this.gridSize - 4);
        });
        
        // Draw player
        this.ctx.fillStyle = '#ffdd00';
        this.ctx.beginPath();
        this.ctx.arc(
            this.player.x * this.gridSize + this.gridSize / 2,
            this.player.y * this.gridSize + this.gridSize / 2,
            this.gridSize / 2 - 2,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new PacAppleGame();
});
