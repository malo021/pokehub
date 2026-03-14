import { Link } from 'react-router-dom'
import styles from './GameCard.module.css'

export default function GameCard({ to, icon, title, desc, color }) {
  return (
    <Link to={to} className={styles.card} style={{ '--accent': color }}>
      <div className={styles.icon}>{icon}</div>
      <div className={styles.title}>{title}</div>
      <div className={styles.desc}>{desc}</div>
      <div className={styles.play}>PLAY ▶</div>
    </Link>
  )
}
