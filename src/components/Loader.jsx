import styles from './Loader.module.css'

export default function Loader({ text = 'Loading...' }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.sprite}>▓▓▒▒░░</div>
      <div className={styles.text}>{text}</div>
    </div>
  )
}
