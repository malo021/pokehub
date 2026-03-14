import { useState, useCallback } from 'react'
import { ALL_TYPES, TYPE_CHART, TYPE_COLORS } from '../utils/pokeapi'
import styles from './TypeQuiz.module.css'

function randItem(arr) { return arr[Math.floor(Math.random() * arr.length)] }

function generateQuestion() {
  const mode = Math.random() < 0.5 ? 'weakness' : 'resistance'
  const type = randItem(ALL_TYPES)
  const chart = TYPE_CHART[type]

  if (mode === 'weakness') {
    const weakTo = chart.weakTo
    if (weakTo.length === 0) return generateQuestion()
    const correct = randItem(weakTo)
    const wrongs = ALL_TYPES.filter(t => !weakTo.includes(t) && !chart.immuneTo.includes(t)).sort(() => 0.5 - Math.random()).slice(0, 3)
    const options = [...wrongs, correct].sort(() => 0.5 - Math.random())
    return {
      question: `What type is ${type.toUpperCase()} weak against?`,
      type,
      correct,
      options,
      mode: 'weakness',
    }
  } else {
    const resistantTo = chart.resistantTo
    if (resistantTo.length === 0) return generateQuestion()
    const correct = randItem(resistantTo)
    const wrongs = ALL_TYPES.filter(t => !resistantTo.includes(t)).sort(() => 0.5 - Math.random()).slice(0, 3)
    const options = [...wrongs, correct].sort(() => 0.5 - Math.random())
    return {
      question: `What type does ${type.toUpperCase()} resist?`,
      type,
      correct,
      options,
      mode: 'resistance',
    }
  }
}

export default function TypeQuiz() {
  const [question, setQuestion] = useState(() => generateQuestion())
  const [selected, setSelected] = useState(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [total, setTotal] = useState(0)

  function handleAnswer(opt) {
    if (selected) return
    setSelected(opt)
    setTotal(t => t + 1)
    if (opt === question.correct) {
      setScore(s => s + 1)
      setStreak(s => s + 1)
    } else {
      setStreak(0)
    }
  }

  function next() {
    setQuestion(generateQuestion())
    setSelected(null)
  }

  const chart = TYPE_CHART[question.type]

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.title}>TYPE MATCHUP QUIZ</div>
        <div className={styles.scores}>
          <span>Score <span className={styles.val}>{score}/{total}</span></span>
          <span>Streak <span className={styles.val}>{streak}</span></span>
        </div>
      </div>

      <div className={styles.game}>
        <div className={styles.questionCard}>
          <div className={styles.typePill} style={{ background: TYPE_COLORS[question.type] }}>
            {question.type}
          </div>
          <div className={styles.questionText}>{question.question}</div>
        </div>

        <div className={styles.options}>
          {question.options.map(opt => {
            let state = ''
            if (selected) {
              if (opt === question.correct) state = 'correct'
              else if (opt === selected) state = 'wrong'
              else state = 'dim'
            }
            return (
              <button
                key={opt}
                className={`${styles.optBtn} ${styles[state]}`}
                onClick={() => handleAnswer(opt)}
                style={{ '--type-color': TYPE_COLORS[opt] }}
                disabled={!!selected}
              >
                <span className={styles.typeDot} style={{ background: TYPE_COLORS[opt] }} />
                {opt}
              </button>
            )
          })}
        </div>

        {selected && (
          <div className={styles.explainBox}>
            <div className={selected === question.correct ? styles.feedbackCorrect : styles.feedbackWrong}>
              {selected === question.correct ? '✓ CORRECT!' : `✗ WRONG — Answer: ${question.correct.toUpperCase()}`}
            </div>
            <div className={styles.typeDetails}>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Weak to:</span>
                <span>{chart.weakTo.length ? chart.weakTo.join(', ') : 'nothing'}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Resists:</span>
                <span>{chart.resistantTo.length ? chart.resistantTo.join(', ') : 'nothing'}</span>
              </div>
              {chart.immuneTo.length > 0 && (
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Immune to:</span>
                  <span>{chart.immuneTo.join(', ')}</span>
                </div>
              )}
            </div>
            <button className={styles.btnPrimary} onClick={next}>NEXT QUESTION ▶</button>
          </div>
        )}
      </div>
    </div>
  )
}
