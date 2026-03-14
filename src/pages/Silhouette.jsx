import { useState } from 'react'
import { usePokemon, useAllNames } from '../hooks/usePokemon'
import GenFilter from '../components/GenFilter'
import Loader from '../components/Loader'
import { getSprite, formatName } from '../utils/pokeapi'
import styles from './Silhouette.module.css'

export default function Silhouette() {
  const [gen, setGen] = useState('all')
  const { pokemon, loading, error, reload } = usePokemon(gen)
  const allNames = useAllNames()

  const [guess, setGuess] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [revealed, setRevealed] = useState(false)
  const [correct, setCorrect] = useState(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)

  function handleGenChange(g) {
    setGen(g)
    nextRound()
  }

  function handleInput(e) {
    const val = e.target.value
    setGuess(val)
    if (val.length < 2) { setSuggestions([]); return }
    const matches = allNames
      .filter(n => n.startsWith(val.toLowerCase()))
      .slice(0, 6)
    setSuggestions(matches)
  }

  function submitGuess(name) {
    if (!pokemon || revealed) return
    const correct = name.toLowerCase().replace(/ /g, '-') === pokemon.name.toLowerCase()
    setRevealed(true)
    setCorrect(correct)
    setGuess(formatName(name))
    setSuggestions([])
    if (correct) {
      setScore(s => s + 1)
      setStreak(s => s + 1)
    } else {
      setStreak(0)
    }
  }

  function nextRound() {
    setGuess('')
    setSuggestions([])
    setRevealed(false)
    setCorrect(null)
    reload()
  }

  const sprite = pokemon ? getSprite(pokemon) : ''

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.title}>WHO'S THAT POKÉMON?</div>
        <div className={styles.scores}>
          <span>Score <span className={styles.val}>{score}</span></span>
          <span>Streak <span className={styles.val}>{streak}</span></span>
        </div>
      </div>

      <GenFilter value={gen} onChange={handleGenChange} />

      {loading && <Loader text="Wild Pokémon appeared..." />}
      {error && <div className={styles.error}>{error}</div>}

      {!loading && pokemon && (
        <div className={styles.game}>
          <div className={styles.spriteWrap}>
            <img
              src={sprite}
              alt="mystery pokemon"
              className={`${styles.sprite} ${revealed ? styles.revealed : styles.silhouette}`}
            />
            {revealed && (
              <div className={`${styles.result} ${correct ? styles.correct : styles.wrong}`}>
                {correct ? '✓ CORRECT!' : `✗ IT WAS ${formatName(pokemon.name)}`}
              </div>
            )}
          </div>

          {!revealed && (
            <div className={styles.inputWrap}>
              <input
                className={styles.input}
                value={guess}
                onChange={handleInput}
                onKeyDown={e => e.key === 'Enter' && guess && submitGuess(guess)}
                placeholder="Who is this Pokémon?"
                autoComplete="off"
              />
              {suggestions.length > 0 && (
                <div className={styles.suggestions}>
                  {suggestions.map(s => (
                    <button key={s} className={styles.sugg} onClick={() => submitGuess(s)}>
                      {formatName(s)}
                    </button>
                  ))}
                </div>
              )}
              <div className={styles.actions}>
                <button className={styles.btnPrimary} onClick={() => submitGuess(guess)} disabled={!guess}>
                  GUESS
                </button>
                <button className={styles.btnSecondary} onClick={() => { setRevealed(true); setCorrect(false); setStreak(0) }}>
                  GIVE UP
                </button>
              </div>
            </div>
          )}

          {revealed && (
            <div className={styles.revealInfo}>
              <div className={styles.pokeTypes}>
                {pokemon.types.map(t => (
                  <span key={t.type.name} className={styles.typeBadge} data-type={t.type.name}>
                    {t.type.name}
                  </span>
                ))}
              </div>
              <div className={styles.pokeName}>#{pokemon.id} — {formatName(pokemon.name)}</div>
              <button className={styles.btnPrimary} onClick={nextRound}>NEXT POKÉMON ▶</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
