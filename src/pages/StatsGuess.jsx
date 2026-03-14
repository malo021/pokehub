import { useState, useEffect, useCallback } from 'react'
import { useAllNames } from '../hooks/usePokemon'
import GenFilter from '../components/GenFilter'
import Loader from '../components/Loader'
import { getSprite, formatName, getBST, fetchRandomPokemon, fetchRandomFullyEvolved } from '../utils/pokeapi'
import styles from './StatsGuess.module.css'

const STAT_LABELS = ['HP', 'ATK', 'DEF', 'SpA', 'SpD', 'SPD']
const STAT_COLORS = ['#e04040', '#f08030', '#6890f0', '#f85888', '#78c850', '#f8d030']

export default function StatsGuess() {
  const [gen, setGen] = useState('all')
  const [fullyEvolved, setFullyEvolved] = useState(false)
  const [pokemon, setPokemon] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const allNames = useAllNames()

  const [guess, setGuess] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [revealed, setRevealed] = useState(false)
  const [correct, setCorrect] = useState(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [hint, setHint] = useState('')

  const loadPokemon = useCallback(async (g, fe) => {
    setLoading(true)
    setError(null)
    try {
      const fetcher = fe ? fetchRandomFullyEvolved : fetchRandomPokemon
      const p = await fetcher(g)
      setPokemon(p)
    } catch {
      setError('Failed to load Pokémon. Try again!')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadPokemon(gen, fullyEvolved) }, [])

  function handleGenChange(g) {
    setGen(g)
    nextRound(g, fullyEvolved)
  }

  function toggleFullyEvolved() {
    const next = !fullyEvolved
    setFullyEvolved(next)
    nextRound(gen, next)
  }

  function handleInput(e) {
    const val = e.target.value
    setGuess(val)
    if (val.length < 2) { setSuggestions([]); return }
    setSuggestions(allNames.filter(n => n.startsWith(val.toLowerCase())).slice(0, 6))
  }

  function submitGuess(name) {
    if (!pokemon || revealed) return
    const isCorrect = name.toLowerCase().replace(/ /g, '-') === pokemon.name.toLowerCase()
    setRevealed(true)
    setCorrect(isCorrect)
    setGuess(formatName(name))
    setSuggestions([])
    if (isCorrect) {
      setScore(s => s + Math.max(1, 3 - hintsUsed))
      setStreak(s => s + 1)
    } else {
      setStreak(0)
    }
  }

  function useHint() {
    if (!pokemon || revealed) return
    const name = pokemon.name.replace(/-/g, ' ')
    const hints = [
      `Starts with "${name[0].toUpperCase()}"`,
      `${name.length} letters long`,
      `First 2 letters: "${name.slice(0, 2).toUpperCase()}"`,
    ]
    setHint(hints[Math.min(hintsUsed, hints.length - 1)])
    setHintsUsed(h => h + 1)
  }

  function nextRound(g = gen, fe = fullyEvolved) {
    setGuess('')
    setSuggestions([])
    setRevealed(false)
    setCorrect(null)
    setHintsUsed(0)
    setHint('')
    loadPokemon(g, fe)
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.title}>GUESS BY STATS</div>
        <div className={styles.scores}>
          <span>Score <span className={styles.val}>{score}</span></span>
          <span>Streak <span className={styles.val}>{streak}</span></span>
        </div>
      </div>

      <GenFilter value={gen} onChange={handleGenChange} />

      <button
        className={`${styles.toggleBtn} ${fullyEvolved ? styles.toggleOn : ''}`}
        onClick={toggleFullyEvolved}
      >
        <span className={styles.toggleDot} />
        FULLY EVOLVED ONLY
      </button>

      {loading && <Loader text={fullyEvolved ? "Finding final forms..." : "Fetching stat data..."} />}
      {error && !pokemon && <div className={styles.error}>{error}</div>}

      {!loading && pokemon && (
        <div className={styles.game}>
          <div className={styles.statCard}>
            <div className={styles.bst}>BST: {getBST(pokemon)}</div>
            {pokemon.stats.map((s, i) => {
              const pct = Math.round((s.base_stat / 255) * 100)
              return (
                <div key={s.stat.name} className={styles.statRow}>
                  <span className={styles.statLabel}>{STAT_LABELS[i]}</span>
                  <div className={styles.barBg}>
                    <div
                      className={styles.barFill}
                      style={{ width: `${pct}%`, background: STAT_COLORS[i] }}
                    />
                  </div>
                  <span className={styles.statVal}>{s.base_stat}</span>
                </div>
              )
            })}

            {revealed && (
              <div className={styles.revealRow}>
                <img src={getSprite(pokemon)} alt={pokemon.name} className={styles.sprite} />
                <div>
                  <div className={`${styles.result} ${correct ? styles.correct : styles.wrong}`}>
                    {correct ? '✓ CORRECT!' : `✗ ${formatName(pokemon.name)}`}
                  </div>
                  <div className={styles.types}>
                    {pokemon.types.map(t => (
                      <span key={t.type.name} className={styles.typeBadge} data-type={t.type.name}>
                        {t.type.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {hint && <div className={styles.hint}>HINT: {hint}</div>}

          {!revealed && (
            <div className={styles.inputWrap}>
              <input
                className={styles.input}
                value={guess}
                onChange={handleInput}
                onKeyDown={e => e.key === 'Enter' && guess && submitGuess(guess)}
                placeholder="Enter Pokémon name..."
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
                <button className={styles.btnHint} onClick={useHint} disabled={hintsUsed >= 3}>
                  HINT ({3 - hintsUsed})
                </button>
                <button className={styles.btnSecondary} onClick={() => { setRevealed(true); setCorrect(false); setStreak(0) }}>
                  SKIP
                </button>
              </div>
            </div>
          )}

          {revealed && (
            <button className={styles.btnPrimary} onClick={() => nextRound(gen, fullyEvolved)}>
              NEXT POKÉMON ▶
            </button>
          )}
        </div>
      )}
    </div>
  )
}