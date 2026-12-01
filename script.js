// 20 parejas temáticas de Roblox Studio y Lua
const studioItems = [
    { id: 1,  name: "Part (Bloque)", icon: "🧱", type: "studio" },
    { id: 2,  name: "Script", icon: "📜", type: "lua" },
    { id: 3,  name: "LocalScript", icon: "💻", type: "lua" },
    { id: 4,  name: "Workspace", icon: "🌍", type: "studio" },
    { id: 5,  name: "SpawnLocation", icon: "🏁", type: "studio" },
    { id: 6,  name: "while true do", icon: "🔁", type: "lua" },
    { id: 7,  name: "if ... then", icon: "🔀", type: "lua" },
    { id: 8,  name: "Humanoid", icon: "🧍", type: "studio" },
    { id: 9,  name: "Anchored", icon: "⚓", type: "studio" },
    { id: 10, name: "CanCollide", icon: "🚧", type: "studio" },
    { id: 11, name: "Touched:Connect", icon: "⚡", type: "lua" },
    { id: 12, name: "Instance.new()", icon: "✨", type: "lua" },
    { id: 13, name: "ReplicatedStorage", icon: "📦", type: "studio" },
    { id: 14, name: "RemoteEvent", icon: "📡", type: "lua" },
    { id: 15, name: "Tool (Herramienta)", icon: "🗡️", type: "studio" },
    { id: 16, name: "task.wait(1)", icon: "⏱️", type: "lua" },
    { id: 17, name: "BrickColor", icon: "🎨", type: "studio" },
    { id: 18, name: "Vector3.new()", icon: "📐", type: "lua" },
    { id: 19, name: "print('Hola!')", icon: "💬", type: "lua" },
    { id: 20, name: "Leaderstats", icon: "🏆", type: "studio" }
];

// Estado del juego
let cards = [];
let flippedCards = [];
let lockBoard = false;
let currentPlayer = 1;
let scores = { 1: 0, 2: 0 };
let matchedPairs = 0;

// Elementos del DOM
const board = document.getElementById('game-board');
const score1El = document.getElementById('score1');
const score2El = document.getElementById('score2');
const player1Box = document.getElementById('player1-box');
const player2Box = document.getElementById('player2-box');
const turnText = document.getElementById('turn-text');
const modal = document.getElementById('winner-modal');
const winnerTitle = document.getElementById('winner-title');
const winnerMsg = document.getElementById('winner-message');

// Generador de sonidos sencillos (Web Audio API)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(freq, type, duration) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

// Mezclar cartas (Algoritmo Fisher-Yates)
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Iniciar o reiniciar partida
function initGame() {
    board.innerHTML = '';
    flippedCards = [];
    lockBoard = false;
    currentPlayer = 1;
    scores = { 1: 0, 2: 0 };
    matchedPairs = 0;
    modal.classList.add('hidden');
    updateUI();

    // Duplicar los 20 elementos para crear las 40 cartas
    const deck = shuffle([...studioItems, ...studioItems]);

    deck.forEach((item) => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.id = item.id;

        const tagLabel = item.type === 'lua' ? 'Código Lua' : 'Roblox Studio';
        const tagClass = item.type === 'lua' ? 'tag-lua' : 'tag-studio';

        card.innerHTML = `
            <div class="card-face card-back"></div>
            <div class="card-face card-front">
                <div class="card-icon">${item.icon}</div>
                <div class="card-title">${item.name}</div>
                <span class="card-tag ${tagClass}">${tagLabel}</span>
            </div>
        `;

        card.addEventListener('click', () => flipCard(card));
        board.appendChild(card);
    });
}

function flipCard(card) {
    if (lockBoard || card.classList.contains('flipped') || card.classList.contains('matched')) {
        return;
    }

    playTone(350, 'sine', 0.1);
    card.classList.add('flipped');
    flippedCards.push(card);

    if (flippedCards.length === 2) {
        checkMatch();
    }
}

function checkMatch() {
    lockBoard = true;
    const [card1, card2] = flippedCards;
    const isMatch = card1.dataset.id === card2.dataset.id;

    if (isMatch) {
        setTimeout(() => {
            playTone(580, 'triangle', 0.25);
            card1.classList.add('matched');
            card2.classList.add('matched');
            scores[currentPlayer]++;
            matchedPairs++;
            flippedCards = [];
            lockBoard = false;
            updateUI();

            if (matchedPairs === studioItems.length) {
                endGame();
            }
        }, 400);
    } else {
        setTimeout(() => {
            playTone(180, 'sawtooth', 0.2);
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            flippedCards = [];
            currentPlayer = currentPlayer === 1 ? 2 : 1;
            lockBoard = false;
            updateUI();
        }, 1100);
    }
}

function updateUI() {
    score1El.textContent = scores[1];
    score2El.textContent = scores[2];
    turnText.textContent = `Turno: Jugador ${currentPlayer}`;

    if (currentPlayer === 1) {
        player1Box.classList.add('active');
        player2Box.classList.remove('active');
    } else {
        player2Box.classList.add('active');
        player1Box.classList.remove('active');
    }
}

function endGame() {
    playTone(523.25, 'sine', 0.15);
    setTimeout(() => playTone(659.25, 'sine', 0.15), 150);
    setTimeout(() => playTone(783.99, 'sine', 0.3), 300);

    if (scores[1] > scores[2]) {
        winnerTitle.textContent = "🏆 ¡Gana Jugador 1!";
        winnerMsg.textContent = `¡Excelente trabajo Builder! Ganaste ${scores[1]} a ${scores[2]}.`;
    } else if (scores[2] > scores[1]) {
        winnerTitle.textContent = "🏆 ¡Gana Jugador 2!";
        winnerMsg.textContent = `¡Increíble Scripter! Ganaste ${scores[2]} a ${scores[1]}.`;
    } else {
        winnerTitle.textContent = "🤝 ¡Empate Épico!";
        winnerMsg.textContent = `Ambos consiguieron ${scores[1]} parejas. ¡Son un gran equipo de desarrollo!`;
    }
    modal.classList.remove('hidden');
}

document.getElementById('restart-btn').addEventListener('click', initGame);
document.getElementById('play-again-btn').addEventListener('click', initGame);

// Arrancar el juego al cargar
initGame();
