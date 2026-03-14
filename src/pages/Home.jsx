import GameCard from '../components/GameCard'
import styles from './Home.module.css'

const GAMES = [
  {
    to: '/silhouette',
    icon: '👤',
    title: 'WHO\'S THAT POKÉMON?',
    desc: 'Guess the Pokémon from its silhouette. Can you recognize the shape?',
    color: '#9bbc0f',
  },
  {
    to: '/stats',
    icon: '📊',
    title: 'GUESS BY STATS',
    desc: 'A stat bar spread is all you get. Figure out who it belongs to.',
    color: '#6890F0',
  },
  {
    to: '/pokerdle',
    icon: '🟩',
    title: 'POKÉRDLE',
    desc: 'Wordle but Pokémon. 6 guesses to find the mystery Pokémon.',
    color: '#78C850',
  },
  {
    to: '/typequiz',
    icon: '⚡',
    title: 'TYPE MATCHUP QUIZ',
    desc: 'How well do you know your type weaknesses and resistances?',
    color: '#F8D030',
  },
  {
    to: '/bst',
    icon: '⚖️',
    title: 'HIGHER BST?',
    desc: 'Two Pokémon. Pick the one with the higher base stat total.',
    color: '#F08030',
  },
]

export default function Home() {
  return (
    <div className={styles.home}>
      <div className={styles.hero}>
        <div className={styles.heroTitle}>POKÉHUB</div>
        <div className={styles.heroSub}>► CHOOSE YOUR GAME ◄</div>
      </div>
      <div className={styles.grid}>
        {GAMES.map(g => <GameCard key={g.to} {...g} />)}
      </div>
      <div className={styles.footer}>
        Built with PokéAPI · All generations · More games coming soon
      </div>
    </div>
  )
}
