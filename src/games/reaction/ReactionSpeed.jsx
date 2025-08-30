import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';

const ReactionSpeed = ({ onBack }) => {
  const [target, setTarget] = useState({ x: 50, y: 50, size: 80 });
  const [timeLeft, setTimeLeft] = useState(2);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [bestScore, setBestScore] = useState(parseInt(localStorage.getItem('reactionBestScore')) || 0);
  const [level, setLevel] = useState(1);

  const startGame = useCallback(() => {
    setIsPlaying(true);
    setIsPaused(false);
    setGameOver(false);
    setScore(0);
    setLevel(1);
    setTimeLeft(2);
    generateNewTarget(1);
  }, []);

  const generateNewTarget = useCallback((currentLevel) => {
    const size = Math.max(40, 80 - (currentLevel - 1) * 5);
    const x = Math.random() * (100 - size / 4) + size / 8;
    const y = Math.random() * (100 - size / 4) + size / 8;
    setTarget({ x, y, size });
    setTimeLeft(Math.max(0.5, 2 - (currentLevel - 1) * 0.1));
  }, []);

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

  const handleTargetClick = () => {
    if (!isPlaying || isPaused || gameOver) return;
    playSound(700, 150); // Click sound
    setScore(prev => {
      const newScore = prev + 1;
      const newLevel = Math.floor(newScore / 5) + 1;
      setLevel(newLevel);
      generateNewTarget(newLevel);
      return newScore;
    });
  };

  useEffect(() => {
    let interval;
    if (isPlaying && !isPaused && !gameOver) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 0.1) {
            setGameOver(true);
            setIsPlaying(false);
            if (score > bestScore) {
              setBestScore(score);
              localStorage.setItem('reactionBestScore', score);
            }
            return 0;
          }
          return prev - 0.1;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isPaused, gameOver, score, bestScore]);

  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  const restartGame = () => {
    startGame();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-400 to-pink-500 p-4 relative overflow-hidden">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <button
            onClick={onBack}
            className="bg-white text-gray-800 px-4 py-2 rounded-lg shadow-md hover:bg-gray-100 transition-colors text-sm md:text-base self-start"
          >
            ← Back to Home
          </button>
          <div className="text-white text-base md:text-lg font-semibold text-center order-first md:order-none">
            Score: {score} | Level: {level} | Time: {timeLeft.toFixed(1)}s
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

        <div className="relative w-full h-80 md:h-96 bg-white bg-opacity-20 rounded-lg overflow-hidden">
          {isPlaying && !gameOver && (
            <motion.div
              className="absolute bg-red-500 rounded-full cursor-pointer touch-manipulation"
              style={{
                width: `${Math.max(target.size, 70)}px`, // Larger minimum touch target
                height: `${Math.max(target.size, 70)}px`,
                left: `${target.x}%`,
                top: `${target.y}%`,
                transform: 'translate(-50%, -50%)'
              }}
              onClick={handleTargetClick}
              onTouchStart={() => {
                handleTargetClick();
              }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.8 }}
            />
          )}

          {gameOver && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center text-white p-4"
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Game Over!</h2>
              <p className="text-lg md:text-xl mb-2">Final Score: {score}</p>
              <p className="text-base md:text-lg">Level Reached: {level}</p>
            </motion.div>
          )}

          {!isPlaying && !gameOver && (
            <div className="absolute inset-0 flex items-center justify-center">
              <button
                onClick={startGame}
                className="bg-green-500 text-white px-6 py-3 md:px-8 md:py-4 rounded-lg text-xl md:text-2xl font-bold shadow-md hover:bg-green-600 transition-colors"
              >
                Start Game
              </button>
            </div>
          )}
        </div>

        <div className="text-center text-white mt-4">
          <p className="text-sm md:text-base">Click/Tap the red circle as fast as you can!</p>
          <p className="text-sm md:text-base">Difficulty increases every 5 points.</p>
        </div>
      </div>
    </div>
  );
};

export default ReactionSpeed;