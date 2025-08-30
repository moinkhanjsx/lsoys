import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';

const EndlessRunner = ({ onBack }) => {
  const [playerY, setPlayerY] = useState(200);
  const [isJumping, setIsJumping] = useState(false);
  const [isDucking, setIsDucking] = useState(false);
  const [obstacles, setObstacles] = useState([]);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [bestScore, setBestScore] = useState(parseInt(localStorage.getItem('runnerBestScore')) || 0);
  const [speed, setSpeed] = useState(8);
  const [isDuckingPressed, setIsDuckingPressed] = useState(false);
  const minObstacleSpacing = 200; // Minimum pixels between obstacles

  const gameHeight = 300;
  const gameWidth = 800;
  const playerWidth = 40;
  const playerHeight = 40;
  const groundY = gameHeight - playerHeight;

  const startGame = useCallback(() => {
    setIsPlaying(true);
    setIsPaused(false);
    setGameOver(false);
    setScore(0);
    setSpeed(8);
    setPlayerY(groundY);
    setIsJumping(false);
    setIsDucking(false);
    setObstacles([]);
  }, [groundY]);

  const playSound = (frequency = 440, duration = 200) => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration / 1000);
  };

  const jump = useCallback(() => {
    if (!isPlaying || isPaused || gameOver || isJumping || isDucking) return;
    playSound(500, 200); // Jump sound
    setIsJumping(true);

    // Physics-based jump with parabolic curve
    const jumpHeight = 120;
    const jumpDuration = 680; // Slightly longer jump for better timing
    const startY = groundY;
    const peakY = startY - jumpHeight;
    const startTime = Date.now();

    const jumpAnimation = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / jumpDuration, 1);

      // Enhanced parabolic curve with gravity-like acceleration
      // y = -4h(x)(1-x) + slight gravity effect for more natural feel
      const baseParabolic = -4 * jumpHeight * progress * (1 - progress);
      const gravityEffect = progress > 0.5 ? (progress - 0.5) * 20 : 0; // Slight pull down in second half
      const parabolicProgress = baseParabolic - gravityEffect;
      const newY = startY + parabolicProgress;

      setPlayerY(Math.max(peakY - 10, newY)); // Allow slight overshoot for more dynamic feel

      if (progress < 1) {
        requestAnimationFrame(jumpAnimation);
      } else {
        setPlayerY(groundY);
        setIsJumping(false);
      }
    };

    requestAnimationFrame(jumpAnimation);
  }, [isPlaying, isPaused, gameOver, isJumping, isDucking, groundY]);

  const duck = useCallback(() => {
    if (!isPlaying || isPaused || gameOver || isJumping) return;
    setIsDucking(true);
    setPlayerY(groundY + 20);
  }, [isPlaying, isPaused, gameOver, isJumping, groundY]);

  const stopDuck = useCallback(() => {
    if (isDucking) {
      setIsDucking(false);
      setPlayerY(groundY);
    }
  }, [isDucking, groundY]);

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        jump();
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        duck();
      } else if (e.code === 'Enter' && gameOver) {
        e.preventDefault();
        startGame();
      }
    };

    const handleKeyUp = (e) => {
      if (e.code === 'ArrowDown') {
        stopDuck();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [jump, duck, stopDuck, gameOver, startGame, isPlaying, isPaused]);

  useEffect(() => {
    let gameLoop;
    if (isPlaying && !isPaused && !gameOver) {
      gameLoop = setInterval(() => {
        setObstacles(prev => {
          const newObstacles = prev.map(obs => ({ ...obs, x: obs.x - speed }));
          const filtered = newObstacles.filter(obs => obs.x > -obs.width);

          // Calculate rightmost obstacle for spacing
          const rightmostObstacle = filtered.reduce((maxX, obs) => Math.max(maxX, obs.x + obs.width), 0);

          // Spawn new obstacle with proper spacing
          const spacingVariation = minObstacleSpacing + (Math.random() - 0.5) * 100; // ±50px variation
          const canSpawnObstacle = gameWidth - rightmostObstacle >= spacingVariation;
          if (canSpawnObstacle && Math.random() < 0.08) {
            const isJumpObstacle = Math.random() < 0.7; // 70% jump obstacles, 30% duck obstacles
            let newObstacle;

            if (isJumpObstacle) {
              // Jump obstacle - at ground level
              newObstacle = {
                id: Date.now(),
                x: gameWidth,
                y: groundY,
                width: 25 + Math.random() * 10,
                height: 35 + Math.random() * 15
              };
            } else {
              // Duck obstacle - taller, positioned to allow ducking under
              newObstacle = {
                id: Date.now(),
                x: gameWidth,
                y: groundY - 30, // Positioned higher so player can duck under
                width: 20 + Math.random() * 15,
                height: 25 + Math.random() * 15 // Shorter height for ducking
              };
            }

            filtered.push(newObstacle);
          }

          return filtered;
        });

        setScore(prev => prev + 1);
        setSpeed(prev => Math.min(25, prev + 0.06));
      }, 40);
    }
    return () => clearInterval(gameLoop);
  }, [isPlaying, isPaused, gameOver, groundY, gameWidth]);

  useEffect(() => {
    if (isPlaying && !isPaused && !gameOver) {
      const playerTop = playerY;
      const playerBottom = playerY + (isDucking ? playerHeight / 2 : playerHeight);
      const playerLeft = 50;
      const playerRight = 50 + playerWidth;

      for (const obs of obstacles) {
        const obsLeft = obs.x;
        const obsRight = obs.x + obs.width;
        const obsTop = obs.y;
        const obsBottom = obs.y + obs.height;

        // Only check collision if obstacle is in player's horizontal range
        if (playerRight > obsLeft && playerLeft < obsRight) {
          // Check vertical collision
          if (playerBottom > obsTop && playerTop < obsBottom) {
            setGameOver(true);
            setIsPlaying(false);
            if (score > bestScore) {
              setBestScore(score);
              localStorage.setItem('runnerBestScore', score);
            }
            break; // Exit loop once collision is detected
          }
        }
      }
    }
  }, [obstacles, playerY, isPlaying, isPaused, gameOver, isDucking, playerHeight, playerWidth, score, bestScore, isJumping]);

  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  const restartGame = () => {
    startGame();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-400 to-orange-500 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <button
            onClick={onBack}
            className="bg-white text-gray-800 px-4 py-2 rounded-lg shadow-md hover:bg-gray-100 transition-colors text-sm md:text-base self-start"
          >
            ← Back to Home
          </button>
          <div className="text-white text-lg md:text-xl font-semibold order-first md:order-none">
            Score: {score}
          </div>
          <div className="flex gap-2 self-end">
            <button
              onClick={togglePause}
              disabled={!isPlaying || gameOver}
              className="bg-yellow-500 text-white px-3 py-2 md:px-4 md:py-2 rounded-lg shadow-md hover:bg-yellow-600 transition-colors disabled:opacity-50 text-sm md:text-base"
            >
              {isPaused ? 'Resume' : 'Pause'}
            </button>
            <button
              onClick={restartGame}
              className="bg-blue-500 text-white px-3 py-2 md:px-4 md:py-2 rounded-lg shadow-md hover:bg-blue-600 transition-colors text-sm md:text-base"
            >
              {isPlaying ? 'Restart' : 'Start'}
            </button>
          </div>
        </div>

        {bestScore > 0 && (
          <div className="text-white text-center mb-4">
            Best Score: {bestScore}
          </div>
        )}

        <div
          className="relative bg-green-200 border-4 border-green-600 mx-auto overflow-hidden touch-none"
          style={{
            width: Math.min(gameWidth, window.innerWidth - 32),
            height: gameHeight,
            maxWidth: '100%'
          }}
        >
          {/* Ground */}
          <div className="absolute bottom-0 w-full h-4 bg-green-600"></div>

          {/* Player */}
          <motion.div
            className="absolute bg-blue-500 rounded"
            style={{
              width: playerWidth,
              height: isDucking ? playerHeight / 2 : playerHeight,
              left: 50,
              top: playerY
            }}
            animate={{
              scale: isJumping ? 1.1 : 1,
              rotate: isJumping ? -10 : 0
            }}
            transition={{ duration: 0.2 }}
          >
            🏃
          </motion.div>

          {/* Obstacles */}
          {obstacles.map(obs => (
            <div
              key={obs.id}
              className="absolute bg-red-500"
              style={{
                left: obs.x,
                top: obs.y,
                width: obs.width,
                height: obs.height
              }}
            />
          ))}

          {gameOver && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-70 text-white"
            >
              <h2 className="text-5xl font-bold mb-6 text-red-400">Game Over!</h2>
              <div className="text-center mb-6">
                <p className="text-2xl mb-2">Final Score: <span className="text-yellow-400 font-bold">{score}</span></p>
                <p className="text-lg mb-2">Best Score: <span className="text-green-400 font-bold">{bestScore}</span></p>
              </div>
              <div className="text-center">
                <p className="text-xl mb-4 text-gray-300">Press <span className="text-white font-bold bg-gray-800 px-2 py-1 rounded">ENTER</span> to play again</p>
                <p className="text-sm text-gray-400">or click the restart button</p>
              </div>
            </motion.div>
          )}

          {!isPlaying && !gameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-30 text-white">
              <h2 className="text-3xl font-bold mb-4">Endless Runner</h2>
              <p className="mb-2 text-center">
                <span className="hidden md:inline">Press SPACE to jump, DOWN ARROW to duck</span>
                <span className="md:hidden">Use the JUMP and DUCK buttons below</span>
              </p>
              <p className="mb-4 text-sm text-gray-300">Survive as long as possible!</p>
              <button
                onClick={startGame}
                className="bg-green-500 text-white px-8 py-4 rounded-lg text-2xl font-bold shadow-md hover:bg-green-600 transition-colors"
              >
                Start Game
              </button>
            </div>
          )}
        </div>

        {/* Mobile Control Buttons */}
        <div className="md:hidden fixed bottom-4 left-4 right-4 flex gap-4 z-10">
          <button
            onTouchStart={() => {
              if (isPlaying && !gameOver && !isPaused) jump();
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              if (isPlaying && !gameOver && !isPaused) jump();
            }}
            className="flex-1 bg-blue-500 text-white py-4 px-6 rounded-lg text-xl font-bold shadow-lg active:bg-blue-600 transition-all duration-100 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!isPlaying || gameOver}
          >
            🚀 JUMP
          </button>
          <button
            onTouchStart={() => {
              if (isPlaying && !gameOver && !isPaused) {
                setIsDuckingPressed(true);
                duck();
              }
            }}
            onTouchEnd={() => {
              if (isPlaying && !gameOver && !isPaused) {
                setIsDuckingPressed(false);
                stopDuck();
              }
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              if (isPlaying && !gameOver && !isPaused) {
                setIsDuckingPressed(true);
                duck();
              }
            }}
            onMouseUp={(e) => {
              e.preventDefault();
              if (isPlaying && !gameOver && !isPaused) {
                setIsDuckingPressed(false);
                stopDuck();
              }
            }}
            onMouseLeave={(e) => {
              e.preventDefault();
              if (isPlaying && !gameOver && !isPaused) {
                setIsDuckingPressed(false);
                stopDuck();
              }
            }}
            className={`flex-1 text-white py-4 px-6 rounded-lg text-xl font-bold shadow-lg transition-all duration-100 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
              isDuckingPressed
                ? 'bg-green-700 scale-95'
                : 'bg-green-500 active:bg-green-600'
            }`}
            disabled={!isPlaying || gameOver}
          >
            🦆 DUCK
          </button>
        </div>

        <div className="text-center text-white mt-2 md:mt-4 mb-20 md:mb-4">
          <p className="hidden md:block text-sm md:text-base">Use SPACE to jump over obstacles, DOWN ARROW to duck under them.</p>
          <p className="md:hidden text-xs">Tap JUMP to jump, hold DUCK to duck.</p>
          <p className="text-xs md:text-sm text-gray-300">Survive as long as possible!</p>
        </div>
      </div>
    </div>
  );
};

export default EndlessRunner;