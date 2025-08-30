# Game Hub

A React-based game hub featuring three mini-games: Memory Match, Reaction Speed, and Endless Runner. Built with Vite, Tailwind CSS, and Framer Motion for smooth animations.

## Features

- **Memory Match**: Flip cards to find matching pairs. Tracks moves and time with increasing difficulty.
- **Reaction Speed**: Click targets before the timer runs out. Difficulty scales with score.
- **Endless Runner**: Jump over obstacles in an endless runner. Use space to jump, down arrow to duck.
- **Leaderboard**: View top scores for each game.
- **Responsive Design**: Mobile-friendly with Tailwind CSS.
- **Smooth Animations**: Powered by Framer Motion.
- **Sound Effects**: Basic audio feedback for interactions.
- **Local Storage**: Saves best scores locally.

## Setup Instructions

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd game-hub
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser to `http://localhost:5173`

## Game Controls

### Memory Match
- Click cards to flip them
- Match pairs to clear the board
- Use Pause/Resume and Restart buttons

### Reaction Speed
- Click the red circle as quickly as possible
- Difficulty increases every 5 points
- Use Start/Pause/Restart buttons

### Endless Runner
- **Desktop**: Press SPACE to jump over obstacles, DOWN ARROW to duck under obstacles
- **Mobile**: Use the on-screen JUMP and DUCK buttons at the bottom of the screen
- Use Start/Pause/Restart buttons

## Technologies Used

- React 19
- Vite
- Tailwind CSS
- Framer Motion
- Web Audio API for sounds

## Deployment

Build for production:
```bash
npm run build
```

Preview the build:
```bash
npm run preview
```

Deploy to Vercel/Netlify by uploading the `dist` folder.

## Known Issues

- Audio may not work on all browsers due to Web Audio API restrictions.
- Endless Runner collision detection is basic.
- Leaderboard uses mock data.

## Contributing

Feel free to submit issues and pull requests.
# lsoys
