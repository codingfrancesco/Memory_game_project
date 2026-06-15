class MemoryGame {
    constructor() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedCards = [];
        this.moves = 0;
        this.matches = 0;
        this.canClick = true;
        this.gameOver = false;
        this.firstCardId = null;
        this.secondCardId = null;
        
        this.gameBoard = document.getElementById('gameBoard');
        this.movesDisplay = document.getElementById('moves');
        this.matchesDisplay = document.getElementById('matches');
        this.resetBtn = document.getElementById('resetBtn');
        this.winModal = document.getElementById('winModal');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        this.finalStats = document.getElementById('finalStats');
        
        this.resetBtn.addEventListener('click', () => this.initializeGame());
        this.playAgainBtn.addEventListener('click', () => this.initializeGame());
        
        this.initializeGame();
    }
    
    async initializeGame() {
        try {
            const response = await fetch('/api/initialize', { method: 'POST' });
            const data = await response.json();
            
            this.cards = data.cards;
            this.flippedCards = new Array(data.cards.length).fill(false);
            this.matchedCards = new Array(data.cards.length).fill(false);
            this.moves = 0;
            this.matches = 0;
            this.canClick = true;
            this.gameOver = false;
            this.firstCardId = null;
            this.secondCardId = null;
            
            this.winModal.classList.add('hidden');
            this.updateDisplay();
            this.renderCards();
        } catch (error) {
            console.error('Error initializing game:', error);
        }
    }
    
    renderCards() {
        this.gameBoard.innerHTML = '';
        
        this.cards.forEach((card, index) => {
            const cardButton = document.createElement('button');
            cardButton.className = 'card';
            cardButton.dataset.id = index;
            
            const cardContent = document.createElement('div');
            cardContent.className = 'card-content';
            
            // Show emoji if flipped or matched, otherwise show ? mark
            if (this.flippedCards[index] || this.matchedCards[index]) {
                cardContent.textContent = card.emoji;
            } else {
                cardContent.textContent = '?';
            }
            
            cardButton.appendChild(cardContent);
            
            // Add classes
            if (this.flippedCards[index]) {
                cardButton.classList.add('flipped');
            }
            if (this.matchedCards[index]) {
                cardButton.classList.add('matched');
            }
            
            cardButton.addEventListener('click', () => this.flipCard(index));
            
            this.gameBoard.appendChild(cardButton);
        });
    }
    
    async flipCard(cardId) {
        if (!this.canClick || this.flippedCards[cardId] || this.matchedCards[cardId]) {
            return;
        }
        
        try {
            const response = await fetch('/api/flip', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ cardId })
            });
            
            const data = response.json();
            data.then(result => {
                if (!result.success) {
                    return;
                }
                
                // Update flipped cards
                this.flippedCards = result.flipped;
                
                if (result.match === undefined) {
                    // First card
                    this.firstCardId = cardId;
                    this.renderCards();
                } else if (result.match) {
                    // Match found
                    this.matchedCards = result.matched;
                    this.matches = result.matches;
                    this.moves = result.moves;
                    this.renderCards();
                    
                    if (result.game_over) {
                        this.gameOver = true;
                        this.showWinModal();
                    }
                } else {
                    // No match - show both cards then flip back
                    this.moves = result.moves;
                    this.renderCards();
                    
                    // Wait before flipping back
                    setTimeout(() => {
                        this.resetFlip();
                    }, 1200);
                }
                
                this.updateDisplay();
            });
        } catch (error) {
            console.error('Error flipping card:', error);
        }
    }
    
    async resetFlip() {
        try {
            const response = await fetch('/api/reset-flip', { method: 'POST' });
            const data = await response.json();
            
            if (data.success) {
                this.flippedCards = data.flipped;
                this.canClick = true;
                this.firstCardId = null;
                this.secondCardId = null;
                this.renderCards();
            }
        } catch (error) {
            console.error('Error resetting flip:', error);
        }
    }
    
    updateDisplay() {
        this.movesDisplay.textContent = this.moves;
        this.matchesDisplay.textContent = `${this.matches}/12`;
    }
    
    showWinModal() {
        this.finalStats.textContent = `You won in ${this.moves} moves! 🎊`;
        this.winModal.classList.remove('hidden');
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
});
