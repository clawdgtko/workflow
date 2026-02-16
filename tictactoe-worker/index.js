export default {
    async fetch(request, env, ctx) {
        const html = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TicTacToe - Clawd Games</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Inter', system-ui, sans-serif;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            color: #fff;
            padding: 20px;
        }
        h1 {
            font-size: 3rem;
            margin-bottom: 10px;
            background: linear-gradient(90deg, #00d4ff, #7b68ee);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .subtitle { color: #888; margin-bottom: 30px; }
        .game-info {
            display: flex;
            gap: 30px;
            margin-bottom: 20px;
            font-size: 1.2rem;
        }
        .player {
            padding: 10px 20px;
            border-radius: 10px;
            background: rgba(255,255,255,0.05);
            border: 2px solid transparent;
            transition: all 0.3s;
        }
        .player.active {
            border-color: #00d4ff;
            background: rgba(0,212,255,0.1);
            box-shadow: 0 0 20px rgba(0,212,255,0.3);
        }
        .player-x { color: #00d4ff; }
        .player-o { color: #ff6b6b; }
        .board {
            display: grid;
            grid-template-columns: repeat(3, 120px);
            grid-template-rows: repeat(3, 120px);
            gap: 10px;
            margin-bottom: 30px;
        }
        .cell {
            background: rgba(255,255,255,0.05);
            border: 2px solid rgba(255,255,255,0.1);
            border-radius: 15px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 3rem;
            font-weight: 800;
            cursor: pointer;
            transition: all 0.3s;
        }
        .cell:hover:not(.taken) {
            background: rgba(255,255,255,0.1);
            transform: scale(1.05);
        }
        .cell.x { color: #00d4ff; text-shadow: 0 0 20px rgba(0,212,255,0.5); }
        .cell.o { color: #ff6b6b; text-shadow: 0 0 20px rgba(255,107,107,0.5); }
        .cell.winner {
            animation: pulse 1s infinite;
            background: rgba(0,255,136,0.2);
            border-color: #00ff88;
        }
        @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.1); }
        }
        .btn {
            padding: 15px 40px;
            background: linear-gradient(135deg, #00d4ff 0%, #7b68ee 100%);
            border: none;
            border-radius: 10px;
            color: white;
            font-size: 1.1rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
        }
        .btn:hover {
            transform: translateY(-3px);
            box-shadow: 0 10px 30px rgba(0,212,255,0.3);
        }
        .message {
            font-size: 1.5rem;
            margin-bottom: 20px;
            min-height: 40px;
        }
        .message.win { color: #00ff88; }
        .message.draw { color: #ffd700; }
        .scores {
            display: flex;
            gap: 40px;
            margin-top: 20px;
            font-size: 1rem;
            color: #888;
        }
        .score { text-align: center; }
        .score-value { font-size: 1.5rem; font-weight: 700; color: #fff; }
        @media (max-width: 500px) {
            .board { grid-template-columns: repeat(3, 90px); grid-template-rows: repeat(3, 90px); }
            .cell { font-size: 2rem; }
            h1 { font-size: 2rem; }
        }
    </style>
</head>
<body>
    <h1>⭕ TicTacToe ❌</h1>
    <p class="subtitle">3 alignés pour gagner !</p>
    
    <div class="game-info">
        <div class="player player-x active" id="playerX">Joueur X</div>
        <div class="player player-o" id="playerO">Joueur O</div>
    </div>
    
    <div class="message" id="message"></div>
    
    <div class="board" id="board">
        <div class="cell" data-index="0"></div>
        <div class="cell" data-index="1"></div>
        <div class="cell" data-index="2"></div>
        <div class="cell" data-index="3"></div>
        <div class="cell" data-index="4"></div>
        <div class="cell" data-index="5"></div>
        <div class="cell" data-index="6"></div>
        <div class="cell" data-index="7"></div>
        <div class="cell" data-index="8"></div>
    </div>
    
    <button class="btn" onclick="resetGame()">🔄 Nouvelle Partie</button>
    
    <div class="scores">
        <div class="score">
            <div class="score-value" id="scoreX">0</div>
            <div>Victoires X</div>
        </div>
        <div class="score">
            <div class="score-value" id="scoreDraw">0</div>
            <div>Matchs Nuls</div>
        </div>
        <div class="score">
            <div class="score-value" id="scoreO">0</div>
            <div>Victoires O</div>
        </div>
    </div>

    <script>
        let currentPlayer = 'X';
        let gameBoard = ['', '', '', '', '', '', '', '', ''];
        let gameActive = true;
        let scores = { X: 0, O: 0, draw: 0 };
        
        const winningConditions = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        
        document.querySelectorAll('.cell').forEach(cell => {
            cell.addEventListener('click', handleCellClick);
        });
        
        function handleCellClick(e) {
            const clickedCell = e.target;
            const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));
            
            if (gameBoard[clickedCellIndex] !== '' || !gameActive) return;
            
            handleCellPlayed(clickedCell, clickedCellIndex);
            handleResultValidation();
        }
        
        function handleCellPlayed(cell, index) {
            gameBoard[index] = currentPlayer;
            cell.textContent = currentPlayer;
            cell.classList.add(currentPlayer.toLowerCase(), 'taken');
        }
        
        function handleResultValidation() {
            let roundWon = false;
            let winningCombo = [];
            
            for (let i = 0; i < winningConditions.length; i++) {
                const [a, b, c] = winningConditions[i];
                if (gameBoard[a] && gameBoard[a] === gameBoard[b] && gameBoard[a] === gameBoard[c]) {
                    roundWon = true;
                    winningCombo = [a, b, c];
                    break;
                }
            }
            
            if (roundWon) {
                endGame(true, winningCombo);
                return;
            }
            
            if (!gameBoard.includes('')) {
                endGame(false);
                return;
            }
            
            handlePlayerChange();
        }
        
        function handlePlayerChange() {
            currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
            document.getElementById('playerX').classList.toggle('active');
            document.getElementById('playerO').classList.toggle('active');
        }
        
        function endGame(won, combo) {
            gameActive = false;
            const message = document.getElementById('message');
            
            if (won) {
                message.textContent = '🎉 Le Joueur ' + currentPlayer + ' a gagné !';
                message.className = 'message win';
                scores[currentPlayer]++;
                document.getElementById('score' + currentPlayer).textContent = scores[currentPlayer];
                combo.forEach(index => {
                    document.querySelector('[data-index="' + index + '"]').classList.add('winner');
                });
            } else {
                message.textContent = '🤝 Match nul !';
                message.className = 'message draw';
                scores.draw++;
                document.getElementById('scoreDraw').textContent = scores.draw;
            }
        }
        
        function resetGame() {
            gameActive = true;
            currentPlayer = 'X';
            gameBoard = ['', '', '', '', '', '', '', '', ''];
            document.getElementById('message').textContent = '';
            document.getElementById('message').className = 'message';
            document.getElementById('playerX').classList.add('active');
            document.getElementById('playerO').classList.remove('active');
            
            document.querySelectorAll('.cell').forEach(cell => {
                cell.textContent = '';
                cell.className = 'cell';
            });
        }
    </script>
</body>
</html>`;

        return new Response(html, {
            headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });
    }
};
