import { useState } from 'react';
import { motion } from 'framer-motion';

const Home = ({ onSelectGame }) => {
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const games = [
    { id: 'memory', name: 'Memory Match', description: 'Flip cards to match pairs', icon: '🧠' },
    { id: 'reaction', name: 'Reaction Speed', description: 'Click targets before timer ends', icon: '⚡' },
    { id: 'runner', name: 'Endless Runner', description: 'Jump and duck obstacles', icon: '🏃' },
  ];

  const leaderboardData = {
    memory: [
      { name: 'Alice', score: 950 },
      { name: 'Bob', score: 880 },
      { name: 'Charlie', score: 750 },
    ],
    reaction: [
      { name: 'Dave', score: 45 },
      { name: 'Eve', score: 38 },
      { name: 'Frank', score: 32 },
    ],
    runner: [
      { name: 'Grace', score: 1250 },
      { name: 'Henry', score: 1100 },
      { name: 'Ivy', score: 980 },
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex flex-col items-center justify-center p-4">
      <motion.h1
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-4xl md:text-6xl font-bold text-white mb-6 md:mb-8 text-center"
      >
        Game Hub
      </motion.h1>

      <div className="mb-6 md:mb-8">
        <button
          onClick={() => setShowLeaderboard(!showLeaderboard)}
          className="bg-white text-gray-800 px-4 py-2 md:px-6 md:py-3 rounded-lg shadow-md hover:bg-gray-100 transition-colors font-semibold text-sm md:text-base"
        >
          {showLeaderboard ? 'Hide Leaderboard' : 'View Leaderboard'}
        </button>
      </div>

      {showLeaderboard && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-4 md:p-6 shadow-lg mb-6 md:mb-8 max-w-4xl w-full mx-4"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 md:mb-6 text-center">Top Scores</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            {games.map(game => (
              <div key={game.id} className="text-center">
                <h3 className="text-lg md:text-xl font-semibold text-gray-700 mb-3 md:mb-4">{game.name}</h3>
                <div className="space-y-2">
                  {leaderboardData[game.id].map((entry, index) => (
                    <div key={index} className="flex justify-between bg-gray-100 p-2 rounded text-sm md:text-base">
                      <span>{entry.name}</span>
                      <span className="font-semibold">{entry.score}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-4xl w-full px-4">
        {games.map((game, index) => (
          <motion.div
            key={game.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: index * 0.2 }}
            whileHover={{ scale: 1.05, boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}
            whileTap={{ scale: 0.95 }}
            className="bg-white rounded-xl p-4 md:p-6 shadow-lg cursor-pointer hover:shadow-2xl transition-shadow"
            onClick={() => onSelectGame(game.id)}
          >
            <div className="text-3xl md:text-4xl mb-3 md:mb-4">{game.icon}</div>
            <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-2">{game.name}</h2>
            <p className="text-gray-600 text-sm md:text-base">{game.description}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Home;