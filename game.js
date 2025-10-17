// Configuración del canvas
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Configuración del juego
const TILE_COUNT = 30;
let gridSize = 20;

// Configurar tamaño del canvas
function resizeCanvas() {
    const size = Math.min(window.innerWidth - 40, 500);
    canvas.width = size;
    canvas.height = size;
    gridSize = canvas.width / TILE_COUNT;
}

resizeCanvas();
window.addEventListener('resize', () => {
    resizeCanvas();
    if (gameRunning) {
        drawGame();
    }
});

// Variables del juego
let snake = [
    { x: 15, y: 15 },
    { x: 14, y: 15 },
    { x: 13, y: 15 }
];
let snake2 = [
    { x: 10, y: 10 },
    { x: 11, y: 10 },
    { x: 12, y: 10 }
];
let food = { x: 20, y: 15 };
let dx = 1;
let dy = 0;
let dx2 = -1;
let dy2 = 0;
let score = 0;
let score2 = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let gameLoop;
let autoPlay = false;
let twoSnakesMode = false;

// Elementos del DOM
const scoreElement = document.getElementById('score');
const score2Element = document.getElementById('score2');
const highScoreElement = document.getElementById('highScore');
const finalScoreElement = document.getElementById('finalScore');
const gameOverScreen = document.getElementById('gameOver');
const startScreen = document.getElementById('startScreen');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const toggleAutoPlayBtn = document.getElementById('toggleAutoPlay');
const autoPlayText = document.getElementById('autoPlayText');
const toggle2SnakesBtn = document.getElementById('toggle2Snakes');
const twoSnakesText = document.getElementById('twoSnakesText');
const scorePlayer1 = document.getElementById('scorePlayer1');
const scorePlayer2 = document.getElementById('scorePlayer2');
const highScoreItem = document.getElementById('highScoreItem');
const touchControls = document.querySelectorAll('.control-btn');

// Actualizar puntuación alta
highScoreElement.textContent = highScore;

// Función para generar comida en posición aleatoria
function generateFood() {
    food.x = Math.floor(Math.random() * TILE_COUNT);
    food.y = Math.floor(Math.random() * TILE_COUNT);
    
    // Asegurarse de que la comida no aparezca sobre la serpiente 1
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            generateFood();
            return;
        }
    }
    
    // Asegurarse de que la comida no aparezca sobre la serpiente 2 (si está activa)
    if (twoSnakesMode) {
        for (let segment of snake2) {
            if (segment.x === food.x && segment.y === food.y) {
                generateFood();
                return;
            }
        }
    }
}

// Dibujar el juego
function drawGame() {
    // Limpiar canvas
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Dibujar cuadrícula sutil
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i < TILE_COUNT; i++) {
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }
    
    // Función auxiliar para dibujar una serpiente
    const drawSnake = (snakeArray, dxSnake, dySnake, color1, color2, colorRgb) => {
        snakeArray.forEach((segment, index) => {
            if (index === 0) {
                // Cabeza de la serpiente
                const gradient = ctx.createLinearGradient(
                    segment.x * gridSize, 
                    segment.y * gridSize,
                    (segment.x + 1) * gridSize,
                    (segment.y + 1) * gridSize
                );
                gradient.addColorStop(0, color1);
                gradient.addColorStop(1, color2);
                ctx.fillStyle = gradient;
            } else {
                // Cuerpo de la serpiente
                const opacity = 1 - (index / snakeArray.length) * 0.3;
                ctx.fillStyle = `rgba(${colorRgb}, ${opacity})`;
            }
            
            ctx.fillRect(
                segment.x * gridSize + 1,
                segment.y * gridSize + 1,
                gridSize - 2,
                gridSize - 2
            );
            
            // Ojos en la cabeza
            if (index === 0) {
                ctx.fillStyle = '#fff';
                const eyeSize = 3;
                const eyeOffset = 5;
                
                if (dxSnake === 1 || (dxSnake === 0 && dySnake === 0)) { // Mirando derecha (por defecto)
                    ctx.fillRect(segment.x * gridSize + gridSize - eyeOffset - eyeSize, segment.y * gridSize + 4, eyeSize, eyeSize);
                    ctx.fillRect(segment.x * gridSize + gridSize - eyeOffset - eyeSize, segment.y * gridSize + gridSize - 7, eyeSize, eyeSize);
                } else if (dxSnake === -1) { // Mirando izquierda
                    ctx.fillRect(segment.x * gridSize + eyeOffset, segment.y * gridSize + 4, eyeSize, eyeSize);
                    ctx.fillRect(segment.x * gridSize + eyeOffset, segment.y * gridSize + gridSize - 7, eyeSize, eyeSize);
                } else if (dySnake === 1) { // Mirando abajo
                    ctx.fillRect(segment.x * gridSize + 4, segment.y * gridSize + gridSize - eyeOffset - eyeSize, eyeSize, eyeSize);
                    ctx.fillRect(segment.x * gridSize + gridSize - 7, segment.y * gridSize + gridSize - eyeOffset - eyeSize, eyeSize, eyeSize);
                } else if (dySnake === -1) { // Mirando arriba
                    ctx.fillRect(segment.x * gridSize + 4, segment.y * gridSize + eyeOffset, eyeSize, eyeSize);
                    ctx.fillRect(segment.x * gridSize + gridSize - 7, segment.y * gridSize + eyeOffset, eyeSize, eyeSize);
                }
            }
        });
    };
    
    // Dibujar serpiente 1 (verde)
    drawSnake(snake, dx, dy, '#4ade80', '#22c55e', '34, 197, 94');
    
    // Dibujar serpiente 2 (azul) si está en modo 2 serpientes
    if (twoSnakesMode) {
        drawSnake(snake2, dx2, dy2, '#60a5fa', '#3b82f6', '59, 130, 246');
    }
    
    // Dibujar comida con efecto brillante
    const gradient = ctx.createRadialGradient(
        food.x * gridSize + gridSize / 2,
        food.y * gridSize + gridSize / 2,
        0,
        food.x * gridSize + gridSize / 2,
        food.y * gridSize + gridSize / 2,
        gridSize / 2
    );
    gradient.addColorStop(0, '#fbbf24');
    gradient.addColorStop(0.5, '#f59e0b');
    gradient.addColorStop(1, '#d97706');
    ctx.fillStyle = gradient;
    
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2,
        food.y * gridSize + gridSize / 2,
        gridSize / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
}

// Algoritmo de autojuego usando BFS (Breadth-First Search)
function autoPlayMove(snakeArray, otherSnake, snakeId = 1) {
    const head = snakeArray[0];
    
    // Posibles direcciones con orden diferente para cada serpiente
    let directions;
    if (snakeId === 1) {
        // Serpiente 1 prefiere moverse horizontal primero
        directions = [
            { dx: 1, dy: 0 },   // Derecha
            { dx: -1, dy: 0 },  // Izquierda
            { dx: 0, dy: -1 },  // Arriba
            { dx: 0, dy: 1 }    // Abajo
        ];
    } else {
        // Serpiente 2 prefiere moverse vertical primero
        directions = [
            { dx: 0, dy: -1 },  // Arriba
            { dx: 0, dy: 1 },   // Abajo
            { dx: 1, dy: 0 },   // Derecha
            { dx: -1, dy: 0 }   // Izquierda
        ];
    }
    
    // BFS para encontrar el camino más corto a la comida
    const queue = [];
    const visited = new Set();
    const parent = new Map();
    
    queue.push({ x: head.x, y: head.y, path: [] });
    visited.add(`${head.x},${head.y}`);
    
    let foundPath = null;
    
    while (queue.length > 0 && !foundPath) {
        const current = queue.shift();
        
        // Si llegamos a la comida
        if (current.x === food.x && current.y === food.y) {
            foundPath = current.path;
            break;
        }
        
        // Explorar todas las direcciones
        for (let dir of directions) {
            let newX = current.x + dir.dx;
            let newY = current.y + dir.dy;
            
            // Aplicar teletransporte
            if (newX < 0) newX = TILE_COUNT - 1;
            if (newX >= TILE_COUNT) newX = 0;
            if (newY < 0) newY = TILE_COUNT - 1;
            if (newY >= TILE_COUNT) newY = 0;
            
            const key = `${newX},${newY}`;
            
            // Verificar si es una posición válida
            if (!visited.has(key)) {
                // Verificar que no choque con el cuerpo (excepto la cola que se moverá)
                let collision = false;
                for (let i = 0; i < snakeArray.length - 1; i++) {
                    if (snakeArray[i].x === newX && snakeArray[i].y === newY) {
                        collision = true;
                        break;
                    }
                }
                
                // Verificar que no choque con la otra serpiente
                if (!collision && otherSnake && twoSnakesMode) {
                    for (let i = 0; i < otherSnake.length; i++) {
                        if (otherSnake[i].x === newX && otherSnake[i].y === newY) {
                            collision = true;
                            break;
                        }
                    }
                }
                
                if (!collision) {
                    visited.add(key);
                    const newPath = [...current.path, dir];
                    queue.push({ x: newX, y: newY, path: newPath });
                }
            }
        }
    }
    
    // Devolver el movimiento
    let result = null;
    
    // Si encontramos un camino, tomar el primer paso
    if (foundPath && foundPath.length > 0) {
        result = foundPath[0];
    } else {
        // Si no hay camino a la comida, intentar moverse de forma segura
        // Cada serpiente tiene una estrategia diferente de exploración
        
        // Calcular opciones seguras con puntuación
        const safeOptions = [];
        
        for (let dir of directions) {
            let newX = head.x + dir.dx;
            let newY = head.y + dir.dy;
            
            // Aplicar teletransporte
            if (newX < 0) newX = TILE_COUNT - 1;
            if (newX >= TILE_COUNT) newX = 0;
            if (newY < 0) newY = TILE_COUNT - 1;
            if (newY >= TILE_COUNT) newY = 0;
            
            // Verificar colisión con sí misma
            let safe = true;
            for (let segment of snakeArray) {
                if (segment.x === newX && segment.y === newY) {
                    safe = false;
                    break;
                }
            }
            
            // Verificar colisión con la otra serpiente
            if (safe && otherSnake && twoSnakesMode) {
                for (let segment of otherSnake) {
                    if (segment.x === newX && segment.y === newY) {
                        safe = false;
                        break;
                    }
                }
            }
            
            if (safe) {
                // Calcular distancia a la comida para priorizar
                let distToFood = Math.abs(newX - food.x) + Math.abs(newY - food.y);
                
                // Serpiente 1: prefiere alejarse del centro
                // Serpiente 2: prefiere acercarse al centro
                const centerX = TILE_COUNT / 2;
                const centerY = TILE_COUNT / 2;
                let distToCenter = Math.abs(newX - centerX) + Math.abs(newY - centerY);
                
                let priority;
                if (snakeId === 1) {
                    // Serpiente 1: prioriza distancia al centro (explorar bordes)
                    priority = distToCenter * 0.7 - distToFood * 0.3;
                } else {
                    // Serpiente 2: prioriza cercanía a la comida
                    priority = -distToFood * 0.8 - distToCenter * 0.2;
                }
                
                safeOptions.push({ dir, priority });
            }
        }
        
        // Ordenar por prioridad y elegir la mejor
        if (safeOptions.length > 0) {
            safeOptions.sort((a, b) => b.priority - a.priority);
            result = safeOptions[0].dir;
        }
    }
    
    return result;
}

// Actualizar el juego
function update() {
    if (!gameRunning) return;
    
    // Si está en modo auto-juego, calcular el próximo movimiento
    if (autoPlay) {
        const move1 = autoPlayMove(snake, twoSnakesMode ? snake2 : null, 1);
        if (move1 && !(move1.dx === -lastDirection.dx && move1.dy === -lastDirection.dy)) {
            dx = move1.dx;
            dy = move1.dy;
        }
        
        if (twoSnakesMode) {
            const move2 = autoPlayMove(snake2, snake, 2);
            if (move2 && !(move2.dx === -lastDirection2.dx && move2.dy === -lastDirection2.dy)) {
                dx2 = move2.dx;
                dy2 = move2.dy;
            }
        }
    }
    
    // Crear nueva cabeza para serpiente 1
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    
    // Verificar colisión con paredes (con teletransporte)
    if (head.x < 0) head.x = TILE_COUNT - 1;
    if (head.x >= TILE_COUNT) head.x = 0;
    if (head.y < 0) head.y = TILE_COUNT - 1;
    if (head.y >= TILE_COUNT) head.y = 0;
    
    // Crear nueva cabeza para serpiente 2 (si está activa)
    let head2 = null;
    if (twoSnakesMode) {
        head2 = { x: snake2[0].x + dx2, y: snake2[0].y + dy2 };
        
        // Verificar colisión con paredes (con teletransporte)
        if (head2.x < 0) head2.x = TILE_COUNT - 1;
        if (head2.x >= TILE_COUNT) head2.x = 0;
        if (head2.y < 0) head2.y = TILE_COUNT - 1;
        if (head2.y >= TILE_COUNT) head2.y = 0;
    }
    
    // Verificar colisión de serpiente 1 con su propio cuerpo
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            endGame('Serpiente 1 chocó consigo misma');
            return;
        }
    }
    
    // Verificar colisión de serpiente 2 con su propio cuerpo
    if (twoSnakesMode) {
        for (let segment of snake2) {
            if (head2.x === segment.x && head2.y === segment.y) {
                endGame('Serpiente 2 chocó consigo misma');
                return;
            }
        }
        
        // Verificar colisión entre serpientes
        for (let segment of snake2) {
            if (head.x === segment.x && head.y === segment.y) {
                endGame('Serpiente Verde chocó con Serpiente Azul');
                return;
            }
        }
        
        for (let segment of snake) {
            if (head2.x === segment.x && head2.y === segment.y) {
                endGame('Serpiente Azul chocó con Serpiente Verde');
                return;
            }
        }
        
        // Verificar colisión frontal
        if (head.x === head2.x && head.y === head2.y) {
            endGame('Ambas serpientes chocaron de frente');
            return;
        }
    }
    
    // Agregar nuevas cabezas
    snake.unshift(head);
    if (twoSnakesMode) {
        snake2.unshift(head2);
    }
    
    // Verificar cuál serpiente comió la comida
    let snake1AteFood = head.x === food.x && head.y === food.y;
    let snake2AteFood = twoSnakesMode && head2 && head2.x === food.x && head2.y === food.y;
    
    // Si ambas llegan a la comida al mismo tiempo, dar prioridad a la que esté más cerca
    // o en caso de empate, a la serpiente 1
    if (snake1AteFood && snake2AteFood) {
        // Calcular quién estaba más cerca antes de moverse
        const prevHead1 = snake[1]; // Posición anterior de serpiente 1
        const prevHead2 = snake2[1]; // Posición anterior de serpiente 2
        
        const dist1 = Math.abs(prevHead1.x - food.x) + Math.abs(prevHead1.y - food.y);
        const dist2 = Math.abs(prevHead2.x - food.x) + Math.abs(prevHead2.y - food.y);
        
        // La que estaba más lejos no come (prioridad a la más cercana)
        if (dist1 <= dist2) {
            snake2AteFood = false;
        } else {
            snake1AteFood = false;
        }
    }
    
    // Procesar si serpiente 1 comió
    if (snake1AteFood) {
        score += 10;
        scoreElement.textContent = score;
        
        // Actualizar récord en modo 1 serpiente
        if (!twoSnakesMode && score > highScore) {
            highScore = score;
            localStorage.setItem('snakeHighScore', highScore);
            highScoreElement.textContent = highScore;
        }
    } else {
        // Remover cola si no comió
        snake.pop();
    }
    
    // Procesar si serpiente 2 comió
    if (snake2AteFood) {
        score2 += 10;
        score2Element.textContent = score2;
    } else if (twoSnakesMode) {
        // Remover cola si no comió
        snake2.pop();
    }
    
    // Generar nueva comida si fue comida por alguna serpiente
    if (snake1AteFood || snake2AteFood) {
        generateFood();
    }
    
    lastDirection = { dx, dy };
    if (twoSnakesMode) {
        lastDirection2 = { dx: dx2, dy: dy2 };
    }
    
    drawGame();
}

// Iniciar el juego
function startGame(autoMode = false) {
    snake = [
        { x: 15, y: 15 },
        { x: 14, y: 15 },
        { x: 13, y: 15 }
    ];
    snake2 = [
        { x: 10, y: 10 },
        { x: 11, y: 10 },
        { x: 12, y: 10 }
    ];
    dx = 1; // Comenzar moviéndose hacia la derecha
    dy = 0;
    dx2 = -1; // Serpiente 2 comienza moviéndose hacia la izquierda
    dy2 = 0;
    lastDirection = { dx: 1, dy: 0 };
    lastDirection2 = { dx: -1, dy: 0 };
    score = 0;
    score2 = 0;
    scoreElement.textContent = score;
    score2Element.textContent = score2;
    generateFood();
    gameRunning = true;
    autoPlay = autoMode;
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    
    // Actualizar visibilidad de puntuaciones según el modo
    if (twoSnakesMode) {
        scorePlayer2.style.display = 'flex';
        highScoreItem.style.display = 'none';
    } else {
        scorePlayer2.style.display = 'none';
        highScoreItem.style.display = 'flex';
    }
    
    // Mostrar botón de toggle y actualizar estado
    toggleAutoPlayBtn.style.display = 'flex';
    updateAutoPlayButton();
    
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(update, 100);
    drawGame();
}

// Actualizar el botón de auto-juego
function updateAutoPlayButton() {
    if (autoPlay) {
        toggleAutoPlayBtn.classList.add('active');
        autoPlayText.textContent = 'AUTO ON';
        canvas.style.cursor = 'default';
    } else {
        toggleAutoPlayBtn.classList.remove('active');
        autoPlayText.textContent = 'AUTO OFF';
        canvas.style.cursor = 'pointer';
    }
}

// Toggle del modo auto-juego
function toggleAutoPlay() {
    if (!gameRunning) return;
    
    autoPlay = !autoPlay;
    updateAutoPlayButton();
}

// Terminar el juego
function endGame(message = null) {
    gameRunning = false;
    clearInterval(gameLoop);
    
    if (twoSnakesMode) {
        const winner = score > score2 ? 'Serpiente 1 (Verde)' : score2 > score ? 'Serpiente 2 (Azul)' : 'Empate';
        const resultText = `🐍1: ${score} pts | 🐍2: ${score2} pts\nGanador: ${winner}`;
        if (message) {
            finalScoreElement.textContent = `${message}\n\n${resultText}`;
        } else {
            finalScoreElement.textContent = resultText;
        }
    } else {
        finalScoreElement.textContent = score;
        if (message) {
            finalScoreElement.textContent = `${message}\nPuntuación: ${score}`;
        }
    }
    
    gameOverScreen.classList.remove('hidden');
    toggleAutoPlayBtn.style.display = 'none';
}

// Toggle del modo 2 serpientes
function toggle2Snakes() {
    twoSnakesMode = !twoSnakesMode;
    
    if (twoSnakesMode) {
        toggle2SnakesBtn.classList.add('active');
        twoSnakesText.textContent = '2 SNAKES ON';
        scorePlayer2.style.display = 'flex';
        highScoreItem.style.display = 'none';
    } else {
        toggle2SnakesBtn.classList.remove('active');
        twoSnakesText.textContent = '2 SNAKES OFF';
        scorePlayer2.style.display = 'none';
        highScoreItem.style.display = 'flex';
    }
}

// Controles de teclado
let lastDirection = { dx: 1, dy: 0 };
let lastDirection2 = { dx: -1, dy: 0 };

document.addEventListener('keydown', (e) => {
    // Alternar auto-juego con la tecla 'O'
    if (e.key.toLowerCase() === 'o' && gameRunning) {
        toggleAutoPlay();
        return;
    }
    
    if (!gameRunning || autoPlay) return; // Ignorar en modo auto-juego
    
    // Controles para serpiente 1 (flechas)
    switch (e.key) {
        case 'ArrowUp':
            if (lastDirection.dy !== 1) {
                dx = 0;
                dy = -1;
            }
            e.preventDefault();
            break;
        case 'ArrowDown':
            if (lastDirection.dy !== -1) {
                dx = 0;
                dy = 1;
            }
            e.preventDefault();
            break;
        case 'ArrowLeft':
            if (lastDirection.dx !== 1) {
                dx = -1;
                dy = 0;
            }
            e.preventDefault();
            break;
        case 'ArrowRight':
            if (lastDirection.dx !== -1) {
                dx = 1;
                dy = 0;
            }
            e.preventDefault();
            break;
    }
    
    // Controles para serpiente 2 (WASD)
    if (twoSnakesMode) {
        switch (e.key.toLowerCase()) {
            case 'w':
                if (lastDirection2.dy !== 1) {
                    dx2 = 0;
                    dy2 = -1;
                }
                e.preventDefault();
                break;
            case 's':
                if (lastDirection2.dy !== -1) {
                    dx2 = 0;
                    dy2 = 1;
                }
                e.preventDefault();
                break;
            case 'a':
                if (lastDirection2.dx !== 1) {
                    dx2 = -1;
                    dy2 = 0;
                }
                e.preventDefault();
                break;
            case 'd':
                if (lastDirection2.dx !== -1) {
                    dx2 = 1;
                    dy2 = 0;
                }
                e.preventDefault();
                break;
        }
        lastDirection2 = { dx: dx2, dy: dy2 };
    }
    
    lastDirection = { dx, dy };
});

// Controles táctiles
touchControls.forEach(button => {
    button.addEventListener('click', (e) => {
        if (!gameRunning || autoPlay) return; // Ignorar en modo auto-juego
        
        const direction = e.target.dataset.direction;
        
        switch (direction) {
            case 'up':
                if (lastDirection.dy !== 1) {
                    dx = 0;
                    dy = -1;
                }
                break;
            case 'down':
                if (lastDirection.dy !== -1) {
                    dx = 0;
                    dy = 1;
                }
                break;
            case 'left':
                if (lastDirection.dx !== 1) {
                    dx = -1;
                    dy = 0;
                }
                break;
            case 'right':
                if (lastDirection.dx !== -1) {
                    dx = 1;
                    dy = 0;
                }
                break;
        }
        
        lastDirection = { dx, dy };
    });
});

// Prevenir el desplazamiento de la página con las flechas
window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
    }
});

// Eventos de botones
startBtn.addEventListener('click', () => startGame(false));
restartBtn.addEventListener('click', () => startGame(autoPlay));
toggleAutoPlayBtn.addEventListener('click', toggleAutoPlay);
toggle2SnakesBtn.addEventListener('click', toggle2Snakes);

// Controles táctiles en el canvas
canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
canvas.addEventListener('click', handleCanvasClick);

function handleTouchStart(e) {
    if (!gameRunning || autoPlay) return; // Ignorar en modo auto-juego
    e.preventDefault();
    
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const touchX = touch.clientX - rect.left;
    const touchY = touch.clientY - rect.top;
    
    changeDirectionBasedOnTouch(touchX, touchY);
}

function handleCanvasClick(e) {
    if (!gameRunning || autoPlay) return; // Ignorar en modo auto-juego
    
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    
    changeDirectionBasedOnTouch(clickX, clickY);
}

function changeDirectionBasedOnTouch(touchX, touchY) {
    // Obtener posición de la cabeza de la serpiente en píxeles
    const headX = snake[0].x * gridSize + gridSize / 2;
    const headY = snake[0].y * gridSize + gridSize / 2;
    
    // Calcular diferencias
    const diffX = touchX - headX;
    const diffY = touchY - headY;
    
    // Determinar dirección basada en la diferencia mayor
    if (Math.abs(diffX) > Math.abs(diffY)) {
        // Movimiento horizontal
        if (diffX > 0 && lastDirection.dx !== -1) {
            // Tocar a la derecha
            dx = 1;
            dy = 0;
        } else if (diffX < 0 && lastDirection.dx !== 1) {
            // Tocar a la izquierda
            dx = -1;
            dy = 0;
        }
    } else {
        // Movimiento vertical
        if (diffY > 0 && lastDirection.dy !== -1) {
            // Tocar abajo
            dx = 0;
            dy = 1;
        } else if (diffY < 0 && lastDirection.dy !== 1) {
            // Tocar arriba
            dx = 0;
            dy = -1;
        }
    }
    
    lastDirection = { dx, dy };
}

// Dibujar pantalla inicial
drawGame();

