        // Canvas and Context
        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');

        // Game Variables
        let gameRunning = false;
        let playerScore = 0;
        let computerScore = 0;

        // Paddle Properties
        const paddleWidth = 10;
        const paddleHeight = 80;
        const paddleSpeed = 6;

        // Player Paddle (Left)
        const player = {
            x: 10,
            y: canvas.height / 2 - paddleHeight / 2,
            width: paddleWidth,
            height: paddleHeight,
            dy: 0,
            moveUp: false,
            moveDown: false
        };

        // Computer Paddle (Right)
        const computer = {
            x: canvas.width - paddleWidth - 10,
            y: canvas.height / 2 - paddleHeight / 2,
            width: paddleWidth,
            height: paddleHeight,
            dy: 0
        };

        // Ball Properties
        const ball = {
            x: canvas.width / 2,
            y: canvas.height / 2,
            radius: 7,
            dx: 5,
            dy: 5,
            speed: 5
        };

        // Game Constants
        const maxBallSpeed = 8;

        // Mouse tracking
        let mouseY = canvas.height / 2;

        // Event Listeners
        document.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            mouseY = e.clientY - rect.top;
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === ' ') {
                e.preventDefault();
                gameRunning = !gameRunning;
            }
            if (e.key === 'ArrowUp') {
                player.moveUp = true;
            }
            if (e.key === 'ArrowDown') {
                player.moveDown = true;
            }
        });

        document.addEventListener('keyup', (e) => {
            if (e.key === 'ArrowUp') {
                player.moveUp = false;
            }
            if (e.key === 'ArrowDown') {
                player.moveDown = false;
            }
        });

        // Draw Functions
        function drawRect(x, y, width, height, color = '#fff') {
            ctx.fillStyle = color;
            ctx.fillRect(x, y, width, height);
        }

        function drawCircle(x, y, radius, color = '#fff') {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        function drawCenterLine() {
            ctx.strokeStyle = '#fff';
            ctx.setLineDash([10, 10]);
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(canvas.width / 2, 0);
            ctx.lineTo(canvas.width / 2, canvas.height);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        function drawGame() {
            // Clear canvas
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Draw center line
            drawCenterLine();

            // Draw paddles
            drawRect(player.x, player.y, player.width, player.height, '#00ff00');
            drawRect(computer.x, computer.y, computer.width, computer.height, '#ff0000');

            // Draw ball
            drawCircle(ball.x, ball.y, ball.radius, '#fff');

            // Draw border
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.strokeRect(0, 0, canvas.width, canvas.height);
        }

        // Update Functions
        function updatePlayerPaddle() {
            // Mouse control
            if (mouseY > 0 && mouseY < canvas.height) {
                player.y = mouseY - paddleHeight / 2;
            }

            // Arrow key control
            if (player.moveUp) {
                player.y -= paddleSpeed;
            }
            if (player.moveDown) {
                player.y += paddleSpeed;
            }

            // Boundary check
            if (player.y < 0) {
                player.y = 0;
            }
            if (player.y + paddleHeight > canvas.height) {
                player.y = canvas.height - paddleHeight;
            }
        }

        function updateComputerPaddle() {
            const computerCenter = computer.y + paddleHeight / 2;
            const difficulty = 0.05; // Higher = easier for player

            // AI Logic: Follow ball with some delay
            if (computerCenter < ball.y - 35) {
                computer.y += paddleSpeed * difficulty;
            } else if (computerCenter > ball.y + 35) {
                computer.y -= paddleSpeed * difficulty;
            }

            // Boundary check
            if (computer.y < 0) {
                computer.y = 0;
            }
            if (computer.y + paddleHeight > canvas.height) {
                computer.y = canvas.height - paddleHeight;
            }
        }

        function updateBall() {
            if (!gameRunning) return;

            ball.x += ball.dx;
            ball.y += ball.dy;

            // Top and Bottom collision
            if (ball.y - ball.radius < 0 || ball.y + ball.radius > canvas.height) {
                ball.dy *= -1;
                ball.y = Math.max(ball.radius, Math.min(canvas.height - ball.radius, ball.y));
            }

            // Player paddle collision
            if (
                ball.x - ball.radius < player.x + player.width &&
                ball.y > player.y &&
                ball.y < player.y + player.height
            ) {
                ball.dx = Math.abs(ball.dx);
                ball.x = player.x + player.width + ball.radius;
                
                // Add spin based on paddle position
                const deltaY = ball.y - (player.y + paddleHeight / 2);
                ball.dy += deltaY * 0.1;
                
                // Increase speed slightly
                const speed = Math.sqrt(ball.dx ** 2 + ball.dy ** 2);
                if (speed < maxBallSpeed) {
                    ball.dx = (ball.dx / speed) * (speed + 1);
                    ball.dy = (ball.dy / speed) * (speed + 1);
                }
            }

            // Computer paddle collision
            if (
                ball.x + ball.radius > computer.x &&
                ball.y > computer.y &&
                ball.y < computer.y + computer.height
            ) {
                ball.dx = -Math.abs(ball.dx);
                ball.x = computer.x - ball.radius;
                
                // Add spin based on paddle position
                const deltaY = ball.y - (computer.y + paddleHeight / 2);
                ball.dy += deltaY * 0.1;
                
                // Increase speed slightly
                const speed = Math.sqrt(ball.dx ** 2 + ball.dy ** 2);
                if (speed < maxBallSpeed) {
                    ball.dx = (ball.dx / speed) * (speed + 1);
                    ball.dy = (ball.dy / speed) * (speed + 1);
                }
            }

            // Score points
            if (ball.x - ball.radius < 0) {
                computerScore++;
                document.getElementById('computerScore').textContent = computerScore;
                resetBall();
            }
            if (ball.x + ball.radius > canvas.width) {
                playerScore++;
                document.getElementById('playerScore').textContent = playerScore;
                resetBall();
            }
        }

        function resetBall() {
            ball.x = canvas.width / 2;
            ball.y = canvas.height / 2;
            ball.dx = (Math.random() > 0.5 ? 1 : -1) * 5;
            ball.dy = (Math.random() - 0.5) * 6;
            gameRunning = false;
        }

        function resetGame() {
            playerScore = 0;
            computerScore = 0;
            document.getElementById('playerScore').textContent = '0';
            document.getElementById('computerScore').textContent = '0';
            resetBall();
            player.y = canvas.height / 2 - paddleHeight / 2;
            computer.y = canvas.height / 2 - paddleHeight / 2;
        }

        // Game Loop
        function gameLoop() {
            updatePlayerPaddle();
            updateComputerPaddle();
            updateBall();
            drawGame();
            requestAnimationFrame(gameLoop);
        }

        // Start the game
        gameLoop();
