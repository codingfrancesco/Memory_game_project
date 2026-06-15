class FootballGame {
    constructor() {
        this.canvas = document.getElementById('footballCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.playerScoreDisplay = document.getElementById('playerScore');
        this.aiScoreDisplay = document.getElementById('aiScore');
        this.gameTimeDisplay = document.getElementById('gameTime');
        this.startBtn = document.getElementById('startBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.gameOverModal = document.getElementById('gameOverModal');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        
        this.playerScore = 0;
        this.aiScore = 0;
        this.gameTime = 60;
        this.gameRunning = false;
        this.gameLoop = null;
        this.timeLoop = null;
        
        // Ball position (center-left for shooting)
        this.ballX = 100;
        this.ballY = this.canvas.height / 2;
        this.ballRadius = 8;
        
        // Moving ball (shot ball)
        this.movingBalls = [];
        
        // Mouse tracking for aiming
        this.mouseX = this.ballX;
        this.mouseY = this.ballY;
        
        // Turn-based gameplay
        this.currentTurn = 'player'; // 'player' or 'ai'
        this.aiShootDelay = 0;
        
        this.startBtn.addEventListener('click', () => this.startGame());
        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.playAgainBtn.addEventListener('click', () => this.startGame());
        this.canvas.addEventListener('click', (e) => this.handleShoot(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseleave', () => {
            this.mouseX = this.ballX;
            this.mouseY = this.ballY;
        });
        
        this.draw();
    }
    
    startGame() {
        this.gameRunning = true;
        this.gameOverModal.classList.add('hidden');
        this.startBtn.textContent = 'Game Started';
        this.gameTime = 60;
        this.currentTurn = 'player';
        this.movingBalls = [];
        
        this.gameLoop = setInterval(() => this.update(), 50);
        this.timeLoop = setInterval(() => {
            this.gameTime--;
            this.updateTimeDisplay();
            if (this.gameTime <= 0) {
                this.endGame();
            }
        }, 1000);
    }
    
    resetGame() {
        clearInterval(this.gameLoop);
        clearInterval(this.timeLoop);
        this.gameRunning = false;
        this.playerScore = 0;
        this.aiScore = 0;
        this.gameTime = 60;
        this.currentTurn = 'player';
        this.movingBalls = [];
        this.playerScoreDisplay.textContent = '0';
        this.aiScoreDisplay.textContent = '0';
        this.updateTimeDisplay();
        this.startBtn.textContent = 'Start Game';
        this.gameOverModal.classList.add('hidden');
        this.draw();
    }
    
    handleShoot(e) {
        if (!this.gameRunning) return;
        
        // Only allow shooting on player's turn
        if (this.currentTurn !== 'player') return;
        
        // Only allow shooting if no ball is currently in flight
        if (this.movingBalls.length > 0) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;
        
        // Calculate direction from ball to click position
        const dx = clickX - this.ballX;
        const dy = clickY - this.ballY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 10) return; // Too close to ball
        
        // Normalize direction
        const dirX = dx / distance;
        const dirY = dy / distance;
        
        // Create moving ball with speed
        const ball = {
            x: this.ballX,
            y: this.ballY,
            vx: dirX * 8, // velocity
            vy: dirY * 8,
            radius: this.ballRadius,
            life: 120 // frames before disappearing
        };
        
        this.movingBalls.push(ball);
    }
    
    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouseX = e.clientX - rect.left;
        this.mouseY = e.clientY - rect.top;
    }
    
    update() {
        if (!this.gameRunning) return;
        
        // Handle AI turn
        if (this.currentTurn === 'ai') {
            this.aiShootDelay--;
            if (this.aiShootDelay === 0 && this.movingBalls.length === 0) {
                this.aiShoot();
            }
        }
        
        // Update moving balls
        for (let i = this.movingBalls.length - 1; i >= 0; i--) {
            const ball = this.movingBalls[i];
            
            // Update position
            ball.x += ball.vx;
            ball.y += ball.vy;
            ball.life--;
            
            // Check goal collision (right side)
            const goalX = this.canvas.width - 20;
            const goalTop = this.canvas.height / 2 - 60;
            const goalBottom = this.canvas.height / 2 + 60;
            
            if (ball.x + ball.radius >= goalX && 
                ball.y >= goalTop && 
                ball.y <= goalBottom) {
                // GOAL!
                if (this.currentTurn === 'player') {
                    this.playerScore++;
                    this.playerScoreDisplay.textContent = this.playerScore;
                } else {
                    this.aiScore++;
                    this.aiScoreDisplay.textContent = this.aiScore;
                }
                this.movingBalls.splice(i, 1);
                this.switchTurn();
                continue;
            }
            
            // Remove if off screen or expired
            if (ball.x > this.canvas.width + 50 || ball.life <= 0) {
                this.movingBalls.splice(i, 1);
                this.switchTurn();
            }
        }
        
        this.draw();
    }
    
    switchTurn() {
        if (this.currentTurn === 'player') {
            this.currentTurn = 'ai';
            this.aiShootDelay = 60; // AI shoots after 1 second
        } else {
            this.currentTurn = 'player';
        }
    }
    
    aiShoot() {
        if (this.movingBalls.length > 0) return;
        
        // AI shoots at random angle (sometimes towards goal, sometimes random)
        let dirX, dirY;
        
        if (Math.random() < 0.6) {
            // 60% chance to aim at goal area
            const goalX = this.canvas.width - 50;
            const goalY = this.canvas.height / 2 + (Math.random() - 0.5) * 60;
            const dx = goalX - this.ballX;
            const dy = goalY - this.ballY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            dirX = dx / distance;
            dirY = dy / distance;
        } else {
            // Random direction
            const angle = Math.random() * Math.PI * 2;
            dirX = Math.cos(angle);
            dirY = Math.sin(angle);
        }
        
        const ball = {
            x: this.ballX,
            y: this.ballY,
            vx: dirX * 8,
            vy: dirY * 8,
            radius: this.ballRadius,
            life: 120
        };
        
        this.movingBalls.push(ball);
    }
    
    showScoreAnimation(x, y, playerScored) {
        // Flash effect or animation could go here
    }
    
    updateTimeDisplay() {
        const minutes = Math.floor(this.gameTime / 60);
        const seconds = this.gameTime % 60;
        this.gameTimeDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
    
    endGame() {
        clearInterval(this.gameLoop);
        clearInterval(this.timeLoop);
        this.gameRunning = false;
        
        let resultText = 'Match Over!';
        if (this.playerScore > this.aiScore) {
            resultText = 'You Won! ⚽';
        } else if (this.playerScore < this.aiScore) {
            resultText = 'AI Won! 🤖';
        } else {
            resultText = 'Draw! ⚽⚽';
        }
        
        document.getElementById('resultText').textContent = resultText;
        document.getElementById('finalPlayerScore').textContent = this.playerScore;
        document.getElementById('finalAiScore').textContent = this.aiScore;
        this.gameOverModal.classList.remove('hidden');
    }
    
    draw() {
        // Background - green field
        this.ctx.fillStyle = '#2ecc71';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Center line
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([10, 10]);
        this.ctx.beginPath();
        this.ctx.moveTo(this.canvas.width / 2, 0);
        this.ctx.lineTo(this.canvas.width / 2, this.canvas.height);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
        
        // Center circle
        this.ctx.beginPath();
        this.ctx.arc(this.canvas.width / 2, this.canvas.height / 2, 40, 0, Math.PI * 2);
        this.ctx.stroke();
        
        // Center spot
        this.ctx.fillStyle = '#fff';
        this.ctx.beginPath();
        this.ctx.arc(this.canvas.width / 2, this.canvas.height / 2, 4, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Player goal (left)
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.fillRect(0, this.canvas.height / 2 - 60, 30, 120);
        
        // AI goal (right)
        this.ctx.fillRect(this.canvas.width - 30, this.canvas.height / 2 - 60, 30, 120);
        
        // Goal posts
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(5, this.canvas.height / 2 - 60);
        this.ctx.lineTo(5, this.canvas.height / 2 + 60);
        this.ctx.stroke();
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.canvas.width - 5, this.canvas.height / 2 - 60);
        this.ctx.lineTo(this.canvas.width - 5, this.canvas.height / 2 + 60);
        this.ctx.stroke();
        
        // Draw ball (shooting point)
        this.ctx.fillStyle = '#fff';
        this.ctx.beginPath();
        this.ctx.arc(this.ballX, this.ballY, this.ballRadius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Draw moving balls
        this.movingBalls.forEach(ball => {
            this.ctx.fillStyle = '#000';
            this.ctx.beginPath();
            this.ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Draw ball outline
            this.ctx.strokeStyle = '#fff';
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
            this.ctx.stroke();
        });
        
        // Draw aiming line when it's player's turn
        if (this.gameRunning && this.currentTurn === 'player') {
            // Draw line from ball to mouse
            this.ctx.strokeStyle = '#fff';
            this.ctx.lineWidth = 3;
            this.ctx.globalAlpha = 0.7;
            this.ctx.setLineDash([5, 5]);
            this.ctx.beginPath();
            this.ctx.moveTo(this.ballX, this.ballY);
            this.ctx.lineTo(this.mouseX, this.mouseY);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
            this.ctx.globalAlpha = 1.0;
            
            // Draw aim indicator circle
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            this.ctx.beginPath();
            this.ctx.arc(this.mouseX, this.mouseY, 15, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        // Instructions
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '14px Arial';
        this.ctx.textAlign = 'center';
        if (this.gameRunning) {
            if (this.currentTurn === 'player') {
                this.ctx.fillText('Your Turn - Aim and click to shoot!', this.canvas.width / 2, 30);
            } else {
                this.ctx.fillText('AI Turn...', this.canvas.width / 2, 30);
            }
        } else {
            this.ctx.fillText('Aim and click to shoot!', this.canvas.width / 2, 30);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new FootballGame();
});
