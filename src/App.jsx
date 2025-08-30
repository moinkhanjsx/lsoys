import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Home from './components/Home'
import MemoryMatch from './games/memory/MemoryMatch'
import ReactionSpeed from './games/reaction/ReactionSpeed'
import EndlessRunner from './games/runner/EndlessRunner'
import './App.css'

function App() {
  const [currentGame, setCurrentGame] = useState(null)

  const handleSelectGame = (gameId) => {
    setCurrentGame(gameId)
  }

  const handleBackToHome = () => {
    setCurrentGame(null)
  }

  const renderGame = () => {
    switch (currentGame) {
      case 'memory':
        return <MemoryMatch onBack={handleBackToHome} />
      case 'reaction':
        return <ReactionSpeed onBack={handleBackToHome} />
      case 'runner':
        return <EndlessRunner onBack={handleBackToHome} />
      default:
        return <Home onSelectGame={handleSelectGame} />
    }
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentGame || 'home'}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
      >
        {renderGame()}
      </motion.div>
    </AnimatePresence>
  )
}

export default App
