import { GEN_LABELS } from '../utils/pokeapi'
import styles from './GenFilter.module.css'

export default function GenFilter({ value, onChange }) {
  return (
    <div className={styles.wrap}>
      {Object.entries(GEN_LABELS).map(([key, label]) => (
        <button
          key={key}
          className={`${styles.btn} ${value === key ? styles.active : ''}`}
          onClick={() => onChange(key)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
