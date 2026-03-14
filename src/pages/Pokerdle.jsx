import { useState, useEffect } from 'react'
import GenFilter from '../components/GenFilter'
import Loader from '../components/Loader'
import { fetchRandomPokemon } from '../utils/pokeapi'
import styles from './Pokerdle.module.css'

const MAX_GUESSES = 6

function evaluateGuess(guess, answer) {
  const result = Array(guess.length).fill('wrong')
  const answerArr = answer.split('')
  const guessArr = guess.split('')
  const used = Array(answer.length).fill(false)

  guessArr.forEach((l, i) => {
    if (l === answerArr[i]) { result[i] = 'correct'; used[i] = true }
  })
  guessArr.forEach((l, i) => {
    if (result[i] === 'correct') return
    const idx = answerArr.findIndex((al, ai) => !used[ai] && al === l)
    if (idx !== -1) { result[i] = 'present'; used[idx] = true }
  })
  return result
}

export default function Pokerdle() {
  const [gen, setGen] = useState('all')
  const [answer, setAnswer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [guesses, setGuesses] = useState([])
  const [current, setCurrent] = useState('')
  const [gameOver, setGameOver] = useState(false)
  const [won, setWon] = useState(false)
  const [score, setScore] = useState(0)
  const [shake, setShake] = useState(false)
  const [letterStates, setLetterStates] = useState({})

  async function loadAnswer(g = gen) {
    setLoading(true)
    const p = await fetchRandomPokemon(g)
    const cleanName = p.name.replace(/-/g, '')
    setAnswer({ ...p, _cleanName: cleanName })
    setGuesses([])
    setCurrent('')
    setGameOver(false)
    setWon(false)
    setLetterStates({})
    setLoading(false)
  }

  useEffect(() => { loadAnswer() }, [])

  function handleGenChange(g) { setGen(g); loadAnswer(g) }

  const wordLen = answer ? answer._cleanName.length : 5
  const answerClean = answer ? answer._cleanName : ''

  function addLetter(l) {
    if (gameOver || current.length >= wordLen) return
    setCurrent(c => c + l)
  }

  function removeLetter() {
    if (gameOver) return
    setCurrent(c => c.slice(0, -1))
  }

  function submitGuess() {
    if (gameOver) return
    if (current.length < wordLen) {
      setShake(true); setTimeout(() => setShake(false), 500); return
    }
    const result = evaluateGuess(current, answerClean)
    const newGuess = { letters: current.split(''), result }
    const newGuesses = [...guesses, newGuess]
    setGuesses(newGuesses)
    setCurrent('')

    const newStates = { ...letterStates }
    current.split('').forEach((l, i) => {
      const prev = newStates[l]; const cur = result[i]
      if (prev === 'correct') return
      if (cur === 'correct') newStates[l] = 'correct'
      else if (cur === 'present' && prev !== 'correct') newStates[l] = 'present'
      else if (!prev) newStates[l] = 'wrong'
    })
    setLetterStates(newStates)

    if (current === answerClean) {
      setWon(true); setGameOver(true)
      setScore(s => s + Math.max(1, MAX_GUESSES - newGuesses.length + 1))
    } else if (newGuesses.length >= MAX_GUESSES) {
      setGameOver(true)
    }
  }

  useEffect(() => {
    function onKey(e) {
      const k = e.key.toUpperCase()
      if (k === 'ENTER') submitGuess()
      else if (k === 'BACKSPACE') removeLetter()
      else if (/^[A-Z]$/.test(k)) addLetter(k.toLowerCase())
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [current, gameOver, answer, guesses, letterStates, wordLen, answerClean])

  const KEYBOARD_ROWS = [
    ['q','w','e','r','t','y','u','i','o','p'],
    ['a','s','d','f','g','h','j','k','l'],
    ['enter','z','x','c','v','b','n','m','⌫'],
  ]

  const grid = []
  for (let i = 0; i < MAX_GUESSES; i++) {
    if (i < guesses.length) grid.push({ type: 'guess', data: guesses[i] })
    else if (i === guesses.length && !gameOver) grid.push({ type: 'current', letters: current.split('') })
    else grid.push({ type: 'empty' })
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.title}>POKÉRDLE</div>
        <div className={styles.scores}>
          <span>Score <span className={styles.val}>{score}</span></span>
          <span>Guesses <span className={styles.val}>{guesses.length}/{MAX_GUESSES}</span></span>
        </div>
      </div>

      <GenFilter value={gen} onChange={handleGenChange} />

      {loading && <Loader text="Setting the puzzle..." />}

      {!loading && answer && (
        <div className={styles.game}>
          <div className={styles.hint}>
            Pokémon #{answer.id} · {wordLen} letters · Gen {
              answer.id <= 151 ? 'I' : answer.id <= 251 ? 'II' :
              answer.id <= 386 ? 'III' : answer.id <= 493 ? 'IV' :
              answer.id <= 649 ? 'V' : 'VI+'
            }
          </div>

          <div className={`${styles.grid} ${shake ? styles.shake : ''}`}
               style={{ '--word-len': wordLen }}>
            {grid.map((row, ri) => (
              <div key={ri} className={styles.row}>
                {Array.from({ length: wordLen }).map((_, ci) => {
                  let letter = '', state = 'empty'
                  if (row.type === 'guess') {
                    letter = row.data.letters[ci] || ''; state = row.data.result[ci] || 'wrong'
                  } else if (row.type === 'current') {
                    letter = row.letters[ci] || ''; state = letter ? 'filled' : 'empty'
                  }
                  return (
                    <div key={ci} className={`${styles.cell} ${styles[state]}`}>
                      {letter.toUpperCase()}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>

          {gameOver && (
            <div className={styles.endBox}>
              {won
                ? <div className={styles.wonText}>✓ GOT IT IN {guesses.length}!</div>
                : <div className={styles.lostText}>✗ IT WAS {answer.name.toUpperCase()}</div>}
              {!won && <img src={answer.sprites?.front_default} alt={answer.name} className={styles.answerSprite} />}
              <button className={styles.btnPrimary} onClick={() => loadAnswer()}>PLAY AGAIN ▶</button>
            </div>
          )}

          <div className={styles.keyboard}>
            {KEYBOARD_ROWS.map((row, ri) => (
              <div key={ri} className={styles.kbRow}>
                {row.map(key => {
                  const isSpecial = key === 'enter' || key === '⌫'
                  const state = !isSpecial ? letterStates[key] : ''
                  return (
                    <button
                      key={key}
                      className={`${styles.key} ${isSpecial ? styles.keyWide : ''} ${state ? styles[`key_${state}`] : ''}`}
                      onClick={() => {
                        if (key === 'enter') submitGuess()
                        else if (key === '⌫') removeLetter()
                        else addLetter(key)
                      }}
                    >
                      {key.toUpperCase()}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>

          <div className={styles.legend}>
            <span className={styles.legendItem}><span className={`${styles.legendDot} ${styles.legendCorrect}`}/>correct spot</span>
            <span className={styles.legendItem}><span className={`${styles.legendDot} ${styles.legendPresent}`}/>wrong spot</span>
            <span className={styles.legendItem}><span className={`${styles.legendDot} ${styles.legendWrong}`}/>not in name</span>
          </div>
        </div>
      )}
    </div>
  )
}
