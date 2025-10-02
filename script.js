const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('game-canvas'), antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;

// Game state
let playerScore = 0;
let opponentScore = 0;
const winningScore = 10;
let gameState = 'start'; // 'start', 'playing', 'gameOver'

// UI Elements
const scoreElement = document.getElementById('score');
const gameOverScreen = document.getElementById('game-over');
const gameOverMessage = document.getElementById('game-over-message');
const restartButton = document.getElementById('restart-button');

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(10, 30, 20);
directionalLight.castShadow = true;
scene.add(directionalLight);

// Table
const tableGeometry = new THREE.BoxGeometry(60, 1, 120);
const tableMaterial = new THREE.MeshLambertMaterial({ color: 0x006400 });
const table = new THREE.Mesh(tableGeometry, tableMaterial);
table.position.y = -1;
table.receiveShadow = true;
scene.add(table);

// Net
const netGeometry = new THREE.BoxGeometry(60, 5, 0.5);
const netMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff });
const net = new THREE.Mesh(netGeometry, netMaterial);
net.position.y = 1.5;
net.receiveShadow = true;
scene.add(net);

// Ball
const ballGeometry = new THREE.SphereGeometry(1, 32, 32);
const ballMaterial = new THREE.MeshPhongMaterial({ color: 0xffffff });
const ball = new THREE.Mesh(ballGeometry, ballMaterial);
ball.castShadow = true;
scene.add(ball);

let ballVelocity = new THREE.Vector3(0, 0, 0);

// Player Paddle
const paddleGeometry = new THREE.CylinderGeometry(4, 4, 1, 32);
const playerMaterial = new THREE.MeshPhongMaterial({ color: 0xff0000 });
const playerPaddle = new THREE.Mesh(paddleGeometry, playerMaterial);
playerPaddle.position.set(0, 5, 55);
playerPaddle.rotation.x = Math.PI / 2;
playerPaddle.castShadow = true;
scene.add(playerPaddle);

// Opponent Paddle
const opponentMaterial = new THREE.MeshPhongMaterial({ color: 0x0000ff });
const opponentPaddle = new THREE.Mesh(paddleGeometry, opponentMaterial);
opponentPaddle.position.set(0, 5, -55);
opponentPaddle.rotation.x = Math.PI / 2;
opponentPaddle.castShadow = true;
scene.add(opponentPaddle);

// Camera Position
camera.position.set(0, 25, 75);
camera.lookAt(0, 0, 0);

// --- GAME LOGIC ---

function resetBall(direction) {
    ball.position.set(0, 5, 0);
    let speed = 0.8;
    ballVelocity.set(
        (Math.random() - 0.5) * 0.5, 
        (Math.random() - 0.5) * 0.2, 
        direction * speed
    );
}

function updateScoreUI() {
    scoreElement.innerHTML = `<span>Player: ${playerScore}</span> | <span>Opponent: ${opponentScore}</span>`;
}

function handleGameOver(playerWon) {
    gameState = 'gameOver';
    gameOverMessage.textContent = playerWon ? 'You Win!' : 'You Lose!';
    gameOverScreen.style.display = 'flex';
}

restartButton.addEventListener('click', () => {
    playerScore = 0;
    opponentScore = 0;
    updateScoreUI();
    gameOverScreen.style.display = 'none';
    resetBall(1);
    gameState = 'playing';
});

// Mouse movement for player paddle
window.addEventListener('mousemove', (event) => {
    const mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    const mouseY = -(event.clientY / window.innerHeight) * 2 + 1;

    playerPaddle.position.x = mouseX * 25;
    playerPaddle.position.y = mouseY * 15 + 5;
});

function animate() {
    requestAnimationFrame(animate);

    if (gameState === 'playing') {
        // Ball movement
        ball.position.add(ballVelocity);

        // AI for opponent paddle
        const targetX = ball.position.x;
        opponentPaddle.position.x += (targetX - opponentPaddle.position.x) * 0.08; // Slower reaction

        // --- Collision Detection ---

        // Side walls
        if (ball.position.x > 29 || ball.position.x < -29) {
            ballVelocity.x *= -1;
        }

        // Table bounce
        if (ball.position.y < 0 && ballVelocity.y < 0) {
            ballVelocity.y *= -1;
        }

        // Paddle collisions
        const playerDist = ball.position.distanceTo(playerPaddle.position);
        if (playerDist < 5 && ball.position.z > 53 && ballVelocity.z > 0) {
            ballVelocity.z *= -1.05; // Increase speed slightly
            ballVelocity.x += (ball.position.x - playerPaddle.position.x) * 0.1;
        }

        const opponentDist = ball.position.distanceTo(opponentPaddle.position);
        if (opponentDist < 5 && ball.position.z < -53 && ballVelocity.z < 0) {
            ballVelocity.z *= -1.05;
            ballVelocity.x += (ball.position.x - opponentPaddle.position.x) * 0.1;
        }

        // Scoring
        if (ball.position.z > 65) {
            opponentScore++;
            updateScoreUI();
            if (opponentScore >= winningScore) {
                handleGameOver(false); // Player loses
            } else {
                resetBall(-1); // Serve to opponent
            }
        } else if (ball.position.z < -65) {
            playerScore++;
            updateScoreUI();
            if (playerScore >= winningScore) {
                handleGameOver(true); // Player wins
            } else {
                resetBall(1); // Serve to player
            }
        }
    }

    renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Start Game
updateScoreUI();
resetBall(1);
gameState = 'playing';
animate();
