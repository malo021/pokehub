import { useState, useEffect } from 'react'
import GenFilter from '../components/GenFilter'
import Loader from '../components/Loader'
import { fetchRandomPokemon, fetchRandomFullyEvolved, getSprite, formatName, getBST } from '../utils/pokeapi'
import styles from './HigherBST.module.css'

export default function HigherBST() {
  const [gen, setGen] = useState('all')
  const [fullyEvolved, setFullyEvolved] = useState(false)
  const [left, setLeft] = useState(null)
  const [right, setRight] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [correct, setCorrect] = useState(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [total, setTotal] = useState(0)

  async function loadPair(g = gen, fe = fullyEvolved) {
    setLoading(true)
    setSelected(null)
    setCorrect(null)
    const fetcher = fe ? fetchRandomFullyEvolved : fetchRandomPokemon
    const [a, b] = await Promise.all([fetcher(g), fetcher(g)])
    setLeft(a)
    setRight(b)
    setLoading(false)
  }

  useEffect(() => { loadPair() }, [])

  function handleGenChange(g) { setGen(g); loadPair(g, fullyEvolved) }
  function toggleFullyEvolved() {
    const next = !fullyEvolved
    setFullyEvolved(next)
    loadPair(gen, next)
  }

  function pick(side) {
    if (selected || !left || !right) return
    const lBST = getBST(left)
    const rBST = getBST(right)
    const isCorrect =
      (side === 'left' && lBST >= rBST) ||
      (side === 'right' && rBST >= lBST)
    setSelected(side)
    setCorrect(isCorrect)
    setTotal(t => t + 1)
    if (isCorrect) { setScore(s => s + 1); setStreak(s => s + 1) }
    else { setStreak(0) }
  }

  function next() { loadPair() }

  const lBST = left ? getBST(left) : 0
  const rBST = right ? getBST(right) : 0

  function getCardState(side) {
    if (!selected) return ''
    const isWinner = side === 'left' ? lBST >= rBST : rBST >= lBST
    const isPicked = selected === side
    if (isPicked && correct) return 'correct'       // picked the right one — green
    if (isPicked && !correct) return 'wrong'        // picked the wrong one — red
    if (!isPicked && isWinner) return 'correct'     // highlight the right answer — green
    return 'dim'                                    // the other loser — faded, no highlight
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.title}>HIGHER BST?</div>
        <div className={styles.scores}>
          <span>Score <span className={styles.val}>{score}/{total}</span></span>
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

      {loading && <Loader text={fullyEvolved ? "Finding final forms..." : "Loading duel..."} />}

      {!loading && left && right && (
        <div className={styles.game}>
          <div className={styles.vsRow}>
            <button
              className={`${styles.pokeCard} ${styles[getCardState('left')]}`}
              onClick={() => pick('left')}
              disabled={!!selected}
            >
              <img src={getSprite(left)} alt={left.name} className={styles.sprite} />
              <div className={styles.pokeName}>{formatName(left.name)}</div>
              <div className={styles.pokeId}>#{left.id}</div>
              <div className={styles.types}>
                {left.types.map(t => (
                  <span key={t.type.name} className={styles.typeBadge} data-type={t.type.name}>{t.type.name}</span>
                ))}
              </div>
              {selected && (
                <div className={styles.bstReveal}>
                  <span className={styles.bstLabel}>BST</span>
                  <span className={styles.bstValue}>{lBST}</span>
                </div>
              )}
              {!selected && <div className={styles.pickPrompt}>TAP TO PICK ▲</div>}
            </button>

            <div className={styles.vsLabel}>VS</div>

            <button
              className={`${styles.pokeCard} ${styles[getCardState('right')]}`}
              onClick={() => pick('right')}
              disabled={!!selected}
            >
              <img src={getSprite(right)} alt={right.name} className={styles.sprite} />
              <div className={styles.pokeName}>{formatName(right.name)}</div>
              <div className={styles.pokeId}>#{right.id}</div>
              <div className={styles.types}>
                {right.types.map(t => (
                  <span key={t.type.name} className={styles.typeBadge} data-type={t.type.name}>{t.type.name}</span>
                ))}
              </div>
              {selected && (
                <div className={styles.bstReveal}>
                  <span className={styles.bstLabel}>BST</span>
                  <span className={styles.bstValue}>{rBST}</span>
                </div>
              )}
              {!selected && <div className={styles.pickPrompt}>TAP TO PICK ▲</div>}
            </button>
          </div>

          {selected && (
            <div className={styles.result}>
              <div className={correct ? styles.correctText : styles.wrongText}>
                {correct
                  ? `✓ CORRECT! ${formatName(lBST >= rBST ? left.name : right.name)} has higher BST`
                  : `✗ WRONG! ${formatName(lBST >= rBST ? left.name : right.name)} had higher BST`
                }
              </div>
              <div className={styles.bstCompare}>
                <span>{formatName(left.name)}: <strong>{lBST}</strong></span>
                <span>vs</span>
                <span>{formatName(right.name)}: <strong>{rBST}</strong></span>
              </div>
              <button className={styles.btnPrimary} onClick={next}>NEXT DUEL ▶</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}