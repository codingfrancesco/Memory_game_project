# 🎮 GameHub - Comprehensive Gaming Platform

A feature-rich web-based gaming platform with multiple games built with Flask and vanilla JavaScript. Play instantly in your browser with no downloads required!

## 🎮 Available Games

### 1. **Memory Game** 🧠
- Match pairs of emojis
- Track your moves and matches
- Beat your best score
- 24 cards (12 matching pairs)

### 2. **Snake** 🐍
- Classic snake gameplay
- Collect food to grow
- Avoid self-collision
- Progressive difficulty
- Real-time scoring

### 3. **Ping Pong** 🏓
- Battle against AI
- Smooth paddle controls
- First to 5 points wins
- Mouse or keyboard controls

### 4. **Football (Soccer)** ⚽
- 60-second timed matches
- Click to shoot and score
- Compete against AI
- Track your goals

### 5. **Pac Apple** 🍎
- Collect apples
- Avoid enemies
- 3 lives system
- Mouse or keyboard movement

## 🚀 Quick Start

### Installation

1. **Clone or extract the project**
```bash
cd Memory_game_project
```

2. **Install Python dependencies**
```bash
pip install -r requirements.txt
```

### Running the Application

```bash
python app.py
```

Then open your browser and navigate to: **http://localhost:5000**

## 📁 Project Structure

```
Memory_game_project/
├── app.py                          # Flask backend with all game logic
├── requirements.txt                # Python dependencies
├── README.md                       # This file
├── front/                          # Card images (optional, now using emojis)
├── templates/
│   ├── home.html                  # Homepage/dashboard
│   ├── games.html                 # Games selection page
│   ├── game_memory.html           # Memory game
│   ├── game_snake.html            # Snake game
│   ├── game_pong.html             # Ping Pong game
│   ├── game_football.html         # Football game
│   └── game_pac_apple.html        # Pac Apple game
└── static/
    ├── css/
    │   ├── base.css               # Common styles & navbar
    │   ├── home.css               # Homepage styles
    │   └── games.css              # Games page styles
    └── js/
        └── games/
            ├── memory.js          # Memory game logic
            ├── snake.js           # Snake game logic
            ├── pong.js            # Ping Pong logic
            ├── football.js        # Football game logic
            └── pac-apple.js       # Pac Apple logic
```

## 🎯 Features

✅ **Multiple Games** - 5 fully functional games
✅ **Responsive Design** - Works on desktop, tablet, mobile
✅ **Beautiful UI** - Modern gradient design with animations
✅ **Score Tracking** - Track your performance in each game
✅ **Easy Navigation** - Intuitive interface with clear navigation
✅ **No Downloads** - Play directly in browser
✅ **Extensible Architecture** - Easy to add new games

## 🔧 How to Add New Games

Adding a new game to GameHub is simple:

1. **Create a template** in `templates/game_yourname.html`
2. **Create a route** in `app.py`:
   ```python
   @app.route('/game/yourname')
   def play_yourname():
       return render_template('game_yourname.html', game_title='Your Game')
   ```
3. **Add to games list** in `app.py` `play_game()` function
4. **Create JavaScript file** in `static/js/games/yourname.js`
5. **Link CSS** from `static/css/games.css` or create new CSS file

Example template structure:
```html
<div class="game-container">
    <div class="game-header">
        <h1>🎮 Your Game</h1>
        <a href="/games" class="btn btn-back">← Back to Games</a>
    </div>
    <div class="game-content">
        <!-- Your game content here -->
    </div>
</div>
```

## 🎮 Game Controls

### Memory Game
- **Click** cards to flip and match pairs
- **Goal**: Match all pairs in minimum moves

### Snake
- **Arrow Keys** or **WASD** to move
- **Goal**: Collect food and grow without hitting walls or yourself

### Ping Pong
- **Mouse** or **Arrow Keys** to move paddle
- **Goal**: Score 5 points before AI

### Football
- **Click** on the field to shoot
- **Goal**: Score more goals than AI in 60 seconds

### Pac Apple
- **Arrow Keys** or **Mouse** to move
- **Goal**: Collect apples while avoiding enemies

## 🔌 API Endpoints

### Memory Game
- `POST /api/memory/initialize` - Start new game
- `POST /api/memory/flip` - Flip a card
- `POST /api/memory/reset-flip` - Reset non-matched cards

### Snake Game
- `POST /api/snake/initialize` - Start new game
- `POST /api/snake/move` - Move snake

### Other Games
- Client-side only (HTML5 Canvas)

## 🎨 Customization

### Change Colors
Edit `:root` variables in `static/css/base.css`:
```css
:root {
    --primary: #667eea;
    --secondary: #764ba2;
    --success: #84fab0;
    /* ... more colors ... */
}
```

### Add More Games
1. Create template and JavaScript game class
2. Add route to `app.py`
3. Add to games list in `/games` route
4. Style with existing CSS classes

## 🐛 Known Issues Fixed

✅ Complete game logic for all games
✅ Proper state management
✅ Responsive design
✅ Cross-browser compatibility
✅ No external image dependencies (uses emojis)
✅ Fast and smooth gameplay
✅ Proper collision detection
✅ Score tracking and win conditions

## 🚀 Future Enhancements

- High score leaderboard (localStorage)
- Multiplayer support (WebSockets)
- Mobile app version
- More games (Flappy Bird, Space Shooter, etc.)
- Sound effects and background music
- Game difficulty levels
- Achievements and badges
- User accounts and profiles

## 📱 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers

## 👨‍💻 Technologies Used

**Backend:**
- Python 3.11+
- Flask 2.3.2
- Werkzeug 2.3.6

**Frontend:**
- HTML5
- CSS3 (Grid, Flexbox, Animations)
- JavaScript ES6+
- Canvas API
- Fetch API

## 📄 License

Open source - Feel free to use and modify!

## 🎊 Enjoy Playing!

Have fun with GameHub! Feel free to improve, extend, and share your improvements.

**Made with ❤️ for gamers**

---

### Quick Commands

```bash
# Start the application
python app.py

# Access the website
# http://localhost:5000

# Stop the server
# Ctrl + C in terminal
```

Need help? Check the games page at http://localhost:5000/games for all available games!

