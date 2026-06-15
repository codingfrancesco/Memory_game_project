from flask import Flask, render_template, jsonify, request, session
import os
import random
import secrets

app = Flask(__name__)
app.secret_key = secrets.token_hex(16)

# ==================== MEMORY GAME STATE ====================
memory_game_state = {
    'cards': [],
    'flipped': [],
    'matched': [],
    'moves': 0,
    'matches': 0,
    'game_over': False,
    'first_card': None,
    'second_card': None,
    'can_click': True
}

MEMORY_CARD_PAIRS = [
    ('🐶', 'Dog 1'), ('🐱', 'Cat'), ('🐭', 'Mouse'), ('🐹', 'Hamster'),
    ('🐰', 'Rabbit'), ('🦊', 'Fox'), ('🐻', 'Bear'), ('🐼', 'Panda'),
    ('🐨', 'Koala'), ('🐯', 'Tiger'), ('🦁', 'Lion'), ('🐮', 'Cow'),
]

# ==================== SNAKE GAME STATE ====================
snake_game_state = {
    'snake': [(10, 10)],
    'food': (15, 15),
    'direction': 'RIGHT',
    'next_direction': 'RIGHT',
    'score': 0,
    'game_over': False,
    'grid_width': 30,
    'grid_height': 20,
}

# ==================== ROUTES ====================

@app.route('/')
def home():
    """Serve the home/dashboard page"""
    return render_template('home.html')


@app.route('/games')
def games():
    """Serve all games page"""
    games_list = [
        {
            'id': 'memory',
            'name': 'Memory Game',
            'emoji': '🧠',
            'description': 'Match pairs of emojis',
            'difficulty': 'Easy',
            'url': '/game/memory'
        },
        {
            'id': 'snake',
            'name': 'Snake',
            'emoji': '🐍',
            'description': 'Collect food and grow your snake',
            'difficulty': 'Medium',
            'url': '/game/snake'
        },
        {
            'id': 'pong',
            'name': 'Ping Pong',
            'emoji': '🏓',
            'description': 'Classic paddle game',
            'difficulty': 'Medium',
            'url': '/game/pong'
        },
        {
            'id': 'football',
            'name': 'Football (Soccer)',
            'emoji': '⚽',
            'description': 'Score goals against AI',
            'difficulty': 'Hard',
            'url': '/game/football'
        },
        {
            'id': 'pac',
            'name': 'Pac Apple',
            'emoji': '🍎',
            'description': 'Collect apples and avoid enemies',
            'difficulty': 'Hard',
            'url': '/game/pac-apple'
        },
    ]
    return render_template('games.html', games=games_list)


@app.route('/game/<game_id>')
def play_game(game_id):
    """Load specific game"""
    games_map = {
        'memory': ('game_memory.html', 'Memory Game'),
        'snake': ('game_snake.html', 'Snake Game'),
        'pong': ('game_pong.html', 'Ping Pong'),
        'football': ('game_football.html', 'Football'),
        'pac-apple': ('game_pac_apple.html', 'Pac Apple'),
    }
    
    if game_id not in games_map:
        return render_template('home.html'), 404
    
    template, title = games_map[game_id]
    return render_template(template, game_title=title)


# ==================== MEMORY GAME API ====================

def initialize_memory_game():
    """Initialize a new memory game"""
    global memory_game_state
    
    cards = []
    for emoji, name in MEMORY_CARD_PAIRS:
        cards.append({'emoji': emoji, 'name': name, 'id': len(cards)})
        cards.append({'emoji': emoji, 'name': name, 'id': len(cards)})
    
    random.shuffle(cards)
    
    memory_game_state = {
        'cards': cards,
        'flipped': [False] * len(cards),
        'matched': [False] * len(cards),
        'moves': 0,
        'matches': 0,
        'game_over': False,
        'first_card': None,
        'second_card': None,
        'can_click': True
    }
    
    return cards


@app.route('/api/memory/initialize', methods=['POST'])
def api_memory_initialize():
    """Initialize a new memory game"""
    cards = initialize_memory_game()
    return jsonify({'cards': cards, 'moves': 0, 'matches': 0})


@app.route('/api/memory/flip', methods=['POST'])
def api_memory_flip():
    """Handle memory card flip"""
    data = request.json
    card_id = data.get('cardId')
    
    if not memory_game_state['can_click'] or memory_game_state['flipped'][card_id] or memory_game_state['matched'][card_id]:
        return jsonify({'success': False})
    
    memory_game_state['flipped'][card_id] = True
    
    if memory_game_state['first_card'] is None:
        memory_game_state['first_card'] = card_id
        return jsonify({'success': True, 'card': memory_game_state['cards'][card_id], 'message': 'First'})
    
    elif memory_game_state['second_card'] is None:
        memory_game_state['second_card'] = card_id
        memory_game_state['can_click'] = False
        memory_game_state['moves'] += 1
        
        first_id = memory_game_state['first_card']
        second_id = memory_game_state['second_card']
        
        is_match = memory_game_state['cards'][first_id]['emoji'] == memory_game_state['cards'][second_id]['emoji']
        
        if is_match:
            memory_game_state['matched'][first_id] = True
            memory_game_state['matched'][second_id] = True
            memory_game_state['matches'] += 1
            memory_game_state['can_click'] = True
            game_over = memory_game_state['matches'] == len(MEMORY_CARD_PAIRS)
            memory_game_state['game_over'] = game_over
            
            return jsonify({
                'success': True, 'match': True, 'matched': memory_game_state['matched'],
                'moves': memory_game_state['moves'], 'matches': memory_game_state['matches'],
                'game_over': game_over
            })
        else:
            return jsonify({
                'success': True, 'match': False, 'flipped': memory_game_state['flipped'],
                'moves': memory_game_state['moves'],
                'firstCard': memory_game_state['cards'][first_id],
                'secondCard': memory_game_state['cards'][second_id]
            })
    
    return jsonify({'success': False})


@app.route('/api/memory/reset-flip', methods=['POST'])
def api_memory_reset_flip():
    """Reset non-matched cards"""
    first_id = memory_game_state['first_card']
    second_id = memory_game_state['second_card']
    
    memory_game_state['flipped'][first_id] = False
    memory_game_state['flipped'][second_id] = False
    memory_game_state['first_card'] = None
    memory_game_state['second_card'] = None
    memory_game_state['can_click'] = True
    
    return jsonify({'success': True, 'flipped': memory_game_state['flipped']})


# ==================== SNAKE GAME API ====================

def initialize_snake_game():
    """Initialize a new snake game"""
    global snake_game_state
    snake_game_state = {
        'snake': [(10, 10)],
        'food': (15, 15),
        'direction': 'RIGHT',
        'next_direction': 'RIGHT',
        'score': 0,
        'game_over': False,
        'grid_width': 30,
        'grid_height': 20,
    }
    return snake_game_state


@app.route('/api/snake/initialize', methods=['POST'])
def api_snake_initialize():
    """Initialize snake game"""
    state = initialize_snake_game()
    return jsonify(state)


@app.route('/api/snake/move', methods=['POST'])
def api_snake_move():
    """Process snake movement"""
    data = request.json
    direction = data.get('direction')
    
    # Update direction
    snake_game_state['next_direction'] = direction
    
    # Move snake
    head_x, head_y = snake_game_state['snake'][0]
    
    if direction == 'UP':
        new_head = (head_x, head_y - 1)
    elif direction == 'DOWN':
        new_head = (head_x, head_y + 1)
    elif direction == 'LEFT':
        new_head = (head_x - 1, head_y)
    elif direction == 'RIGHT':
        new_head = (head_x + 1, head_y)
    else:
        new_head = (head_x, head_y)
    
    # Check collisions with walls
    if (new_head[0] < 0 or new_head[0] >= snake_game_state['grid_width'] or
        new_head[1] < 0 or new_head[1] >= snake_game_state['grid_height']):
        snake_game_state['game_over'] = True
        return jsonify(snake_game_state)
    
    # Check collision with self
    if new_head in snake_game_state['snake']:
        snake_game_state['game_over'] = True
        return jsonify(snake_game_state)
    
    snake_game_state['snake'].insert(0, new_head)
    
    # Check food collision
    if new_head == snake_game_state['food']:
        snake_game_state['score'] += 10
        # Generate new food
        snake_game_state['food'] = (
            random.randint(0, snake_game_state['grid_width'] - 1),
            random.randint(0, snake_game_state['grid_height'] - 1)
        )
    else:
        snake_game_state['snake'].pop()
    
    snake_game_state['direction'] = direction
    return jsonify(snake_game_state)


if __name__ == '__main__':
    app.run(debug=True, host='localhost', port=5000)