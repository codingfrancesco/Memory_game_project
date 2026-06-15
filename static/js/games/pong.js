class PongGame {
    constructor() {
        this.canvas = document.getElementById('pongCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.playerScoreDisplay = document.getElementById('playerScore');
        this.aiScoreDisplay = document.getElementById('aiScore');
        this.startBtn = document.getElementById('startBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.gameOverModal = document.getElementById('gameOverModal');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        
        // Game objects
        this.paddle = {
            width: 10,
            height: 80,
            x: 10,
            y: this.canvas.height / 2 - 40,
            speed: 6,
            dy: 0
        };
        
        this.aiPaddle = {
            width: 10,
            height: 80,
            x: this.canvas.width - 20,
            y: this.canvas.height / 2 - 40,
            speed: 4
        };
        
        this.ball = {
            x: this.canvas.width / 2,
            y: this.canvas.height / 2,
            radius: 6,
            dx: 5,
            dy: 5
        };
        
        this.playerScore = 0;
        this.aiScore = 0;
        this.gameRunning = false;
        this.gameLoop = null;
        
        this.startBtn.addEventListener('click', () => this.startGame());
        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.playAgainBtn.addEventListener('click', () => this.startGame());
        
        document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));
    }
    
    startGame() {
        this.gameRunning = true;
        this.gameOverModal.classList.add('hidden');
        this.startBtn.textContent = 'Game Started';
        clearInterval(this.gameLoop);
        this.gameLoop = setInterval(() => this.update(), 30);
    }
    
    resetGame() {
        clearInterval(this.gameLoop);
        this.gameRunning = false;
        this.playerScore = 0;
        this.aiScore = 0;
        this.playerScoreDisplay.textContent = '0';
        this.aiScoreDisplay.textContent = '0';
        this.startBtn.textContent = 'Start Game';
        this.gameOverModal.classList.add('hidden');
        this.resetBallPosition();
        this.draw();
    }
    
    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        const mouseY = e.clientY - rect.top;
        this.paddle.y = Math.max(0, Math.min(mouseY - this.paddle.height / 2, this.canvas.height - this.paddle.height));
    }
    
    handleKeyDown(e) {
        if (e.key === 'ArrowUp') this.paddle.dy = -this.paddle.speed;
        if (e.key === 'ArrowDown') this.paddle.dy = this.paddle.speed;
    }
    
    handleKeyUp(e) {
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') this.paddle.dy = 0;
    }
    
    update() {
        if (!this.gameRunning) return;
        
        // Update paddle
        this.paddle.y = Math.max(0, Math.min(this.paddle.y + this.paddle.dy, this.canvas.height - this.paddle.height));
        
        // Update ball
        this.ball.x += this.ball.dx;
        this.ball.y += this.ball.dy;
        
        // Bounce off top and bottom
        if (this.ball.y - this.ball.radius < 0 || this.ball.y + this.ball.radius > this.canvas.height) {
            this.ball.dy = -this.ball.dy;
        }
        
        // AI paddle
        const aiPaddleCenter = this.aiPaddle.y + this.aiPaddle.height / 2;
        if (aiPaddleCenter < this.ball.y - 35) {
            this.aiPaddle.y += this.aiPaddle.speed;
        } else if (aiPaddleCenter > this.ball.y + 35) {
            this.aiPaddle.y -= this.aiPaddle.speed;
        }
        this.aiPaddle.y = Math.max(0, Math.min(this.aiPaddle.y, this.canvas.height - this.aiPaddle.height));
        
        // Check collision with paddles
        if (this.checkPaddleCollision(this.paddle)) {
            this.ball.dx = Math.abs(this.ball.dx) * 1.02;
        }
        if (this.checkPaddleCollision(this.aiPaddle)) {
            this.ball.dx = -Math.abs(this.ball.dx) * 1.02;
        }
        
        // Check for goals
        if (this.ball.x - this.ball.radius < 0) {
            this.aiScore++;
            this.aiScoreDisplay.textContent = this.aiScore;
            this.resetBallPosition();
            this.checkWin();
        }
        if (this.ball.x + this.ball.radius > this.canvas.width) {
            this.playerScore++;
            this.playerScoreDisplay.textContent = this.playerScore;
            this.resetBallPosition();
            this.checkWin();
        }
        
        this.draw();
    }
    
    checkPaddleCollision(paddle) {
        return this.ball.x - this.ball.radius < paddle.x + paddle.width &&
               this.ball.x + this.ball.radius > paddle.x &&
               this.ball.y - this.ball.radius < paddle.y + paddle.height &&
               this.ball.y + this.ball.radius > paddle.y;
    }
    
    resetBallPosition() {
        this.ball.x = this.canvas.width / 2;
        this.ball.y = this.canvas.height / 2;
        this.ball.dx = (Math.random() > 0.5 ? 1 : -1) * 5;
        this.ball.dy = (Math.random() - 0.5) * 5;
    }
    
    checkWin() {
        if (this.playerScore >= 5 || this.aiScore >= 5) {
            this.endGame();
        }
    }
    
    endGame() {
        clearInterval(this.gameLoop);
        this.gameRunning = false;
        const winner = this.playerScore >= 5 ? 'You Won! 🎉' : 'AI Won! 🤖';
        document.getElementById('winnerText').textContent = winner;
        document.getElementById('finalPlayerScore').textContent = this.playerScore;
        document.getElementById('finalAiScore').textContent = this.aiScore;
        this.gameOverModal.classList.remove('hidden');
    }
    
    draw() {
        // Background
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Center line
        this.ctx.strokeStyle = '#fff';
        this.ctx.setLineDash([5, 5]);
        this.ctx.beginPath();
        this.ctx.moveTo(this.canvas.width / 2, 0);
        this.ctx.lineTo(this.canvas.width / 2, this.canvas.height);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
        
        // Paddles
        this.ctx.fillStyle = '#fff';
        this.ctx.fillRect(this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height);
        this.ctx.fillRect(this.aiPaddle.x, this.aiPaddle.y, this.aiPaddle.width, this.aiPaddle.height);
        
        // Ball
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
        this.ctx.fill();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new PongGame();
});
