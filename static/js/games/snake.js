class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreDisplay = document.getElementById('score');
        this.statusDisplay = document.getElementById('status');
        this.resetBtn = document.getElementById('resetBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.gameOverModal = document.getElementById('gameOverModal');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        
        this.gameState = null;
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameLoop = null;
        
        this.resetBtn.addEventListener('click', () => this.initializeGame());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.playAgainBtn.addEventListener('click', () => this.initializeGame());
        
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        this.initializeGame();
    }
    
    async initializeGame() {
        try {
            const response = await fetch('/api/snake/initialize', { method: 'POST' });
            this.gameState = await response.json();
            
            this.gameRunning = true;
            this.gamePaused = false;
            this.gameOverModal.classList.add('hidden');
            this.pauseBtn.textContent = 'Pause';
            this.statusDisplay.textContent = 'Playing';
            this.scoreDisplay.textContent = '0';
            
            clearInterval(this.gameLoop);
            this.gameLoop = setInterval(() => this.update(), 150);
        } catch (error) {
            console.error('Error initializing game:', error);
        }
    }
    
    handleKeyPress(e) {
        if (!this.gameRunning || this.gamePaused) return;
        
        const key = e.key.toLowerCase();
        let newDirection = null;
        
        if (e.key === 'ArrowUp' || key === 'w') {
            newDirection = 'UP';
        } else if (e.key === 'ArrowDown' || key === 's') {
            newDirection = 'DOWN';
        } else if (e.key === 'ArrowLeft' || key === 'a') {
            newDirection = 'LEFT';
        } else if (e.key === 'ArrowRight' || key === 'd') {
            newDirection = 'RIGHT';
        }
        
        if (newDirection) {
            e.preventDefault();
            this.currentDirection = newDirection;
        }
    }
    
    async update() {
        if (this.gamePaused) return;
        
        try {
            const response = await fetch('/api/snake/move', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ direction: this.currentDirection || 'RIGHT' })
            });
            
            this.gameState = await response.json();
            this.scoreDisplay.textContent = this.gameState.score;
            
            this.draw();
            
            if (this.gameState.game_over) {
                this.endGame();
            }
        } catch (error) {
            console.error('Error updating game:', error);
        }
    }
    
    draw() {
        const grid = 20;
        const cellSize = this.canvas.width / this.gameState.grid_width;
        
        // Clear canvas
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw snake
        this.ctx.fillStyle = '#4CAF50';
        this.gameState.snake.forEach((segment, index) => {
            const x = segment[0] * cellSize;
            const y = segment[1] * cellSize;
            this.ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
            
            if (index === 0) {
                this.ctx.fillStyle = '#66BB6A';
                this.ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
                this.ctx.fillStyle = '#4CAF50';
            }
        });
        
        // Draw food
        const foodX = this.gameState.food[0] * cellSize;
        const foodY = this.gameState.food[1] * cellSize;
        this.ctx.fillStyle = '#FF5252';
        this.ctx.beginPath();
        this.ctx.arc(foodX + cellSize / 2, foodY + cellSize / 2, cellSize / 2 - 1, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Draw grid
        this.ctx.strokeStyle = '#222';
        this.ctx.lineWidth = 0.5;
        for (let i = 0; i <= this.gameState.grid_width; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * cellSize, 0);
            this.ctx.lineTo(i * cellSize, this.canvas.height);
            this.ctx.stroke();
        }
        for (let i = 0; i <= this.gameState.grid_height; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * cellSize);
            this.ctx.lineTo(this.canvas.width, i * cellSize);
            this.ctx.stroke();
        }
    }
    
    togglePause() {
        this.gamePaused = !this.gamePaused;
        this.pauseBtn.textContent = this.gamePaused ? 'Resume' : 'Pause';
        this.statusDisplay.textContent = this.gamePaused ? 'Paused' : 'Playing';
    }
    
    endGame() {
        this.gameRunning = false;
        clearInterval(this.gameLoop);
        this.statusDisplay.textContent = 'Game Over';
        document.getElementById('finalScore').textContent = this.gameState.score;
        this.gameOverModal.classList.remove('hidden');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new SnakeGame();
});
