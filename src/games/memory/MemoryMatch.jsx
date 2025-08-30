import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';

const MemoryMatch = ({ onBack }) => {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [bestScore, setBestScore] = useState(parseInt(localStorage.getItem('memoryBestScore')) || 0);
  const [gameWon, setGameWon] = useState(false);

  const emojis = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐸'];

  const initializeGame = useCallback(() => {
    const selectedEmojis = emojis.slice(0, 8);
    const gameCards = [...selectedEmojis, ...selectedEmojis]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({ id: index, emoji, isFlipped: false, isMatched: false }));
    setCards(gameCards);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setTime(0);
    setIsPlaying(true);
    setIsPaused(false);
    setGameWon(false);
  }, []);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  useEffect(() => {
    let interval;
    if (isPlaying && !isPaused && !gameWon) {
      interval = setInterval(() => setTime(prev => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isPaused, gameWon]);

  useEffect(() => {
    if (matched.length === cards.length && cards.length > 0) {
      setGameWon(true);
      setIsPlaying(false);
      const score = Math.max(0, 1000 - moves * 10 - time);
      if (!bestScore || score > bestScore) {
        setBestScore(score);
        localStorage.setItem('memoryBestScore', score);
      }
    }
  }, [matched, cards.length, moves, time]);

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

  const handleCardClick = (id) => {
    if (flipped.length === 2 || flipped.includes(id) || matched.includes(id) || isPaused) return;

    playSound(600, 100); // Click sound

    const newFlipped = [...flipped, id];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(prev => prev + 1);
      const [first, second] = newFlipped;
      if (cards[first].emoji === cards[second].emoji) {
        playSound(800, 300); // Match sound
        setMatched(prev => [...prev, first, second]);
        setFlipped([]);
      } else {
        setTimeout(() => setFlipped([]), 1000);
      }
    }
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  const restartGame = () => {
    initializeGame();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 to-blue-500 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <button
            onClick={onBack}
            className="bg-white text-gray-800 px-4 py-2 rounded-lg shadow-md hover:bg-gray-100 transition-colors text-sm md:text-base"
          >
            ← Back to Home
          </button>
          <div className="text-white text-lg md:text-xl font-semibold text-center">
            Moves: {moves} | Time: {time}s
          </div>
          <div className="flex gap-2">
            <button
              onClick={togglePause}
              className="bg-yellow-500 text-white px-3 py-2 md:px-4 md:py-2 rounded-lg shadow-md hover:bg-yellow-600 transition-colors text-sm md:text-base"
            >
              {isPaused ? 'Resume' : 'Pause'}
            </button>
            <button
              onClick={restartGame}
              className="bg-red-500 text-white px-3 py-2 md:px-4 md:py-2 rounded-lg shadow-md hover:bg-red-600 transition-colors text-sm md:text-base"
            >
              Restart
            </button>
          </div>
        </div>

        {bestScore && (
          <div className="text-white text-center mb-4">
            Best Score: {bestScore}
          </div>
        )}

        <div className="grid grid-cols-4 gap-3 md:gap-4 max-w-sm md:max-w-md mx-auto">
          {cards.map((card) => (
            <motion.div
              key={card.id}
              className="aspect-square cursor-pointer"
              onClick={() => handleCardClick(card.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.div
                className="w-full h-full relative"
                initial={false}
                animate={{
                  rotateY: (flipped.includes(card.id) || matched.includes(card.id)) ? 180 : 0
                }}
                transition={{ duration: 0.6 }}
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div className="absolute inset-0 w-full h-full bg-blue-600 rounded-lg flex items-center justify-center text-white text-xl md:text-2xl font-bold backface-hidden">
                  ?
                </div>
                <div className="absolute inset-0 w-full h-full bg-white rounded-lg flex items-center justify-center text-3xl md:text-4xl backface-hidden" style={{ transform: 'rotateY(180deg)' }}>
                  {card.emoji}
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>

        {gameWon && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center mt-8 p-4"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Congratulations!</h2>
            <p className="text-lg md:text-xl text-white mb-4">You won in {moves} moves and {time} seconds!</p>
            <p className="text-base md:text-lg text-white">Score: {Math.max(0, 1000 - moves * 10 - time)}</p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default MemoryMatch;