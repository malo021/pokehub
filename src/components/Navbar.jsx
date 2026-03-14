import { Link, useLocation } from 'react-router-dom'
import styles from './Navbar.module.css'

export default function Navbar() {
  const { pathname } = useLocation()
  return (
    <nav className={styles.nav}>
      <Link to="/" className={styles.logo}>
        <span className={styles.ball}>◉</span> PokéHub
      </Link>
      <div className={styles.links}>
        {[
          { to: '/silhouette', label: '👤' },
          { to: '/stats',      label: '📊' },
          { to: '/pokerdle',   label: '🟩' },
          { to: '/typequiz',   label: '⚡' },
          { to: '/bst',        label: '⚖️' },
        ].map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            className={`${styles.link} ${pathname === to ? styles.active : ''}`}
            title={to.slice(1)}
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
