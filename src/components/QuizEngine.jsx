import { useState, useEffect, useRef, useCallback } from 'react'
import { CATEGORIES, SUBJECTS, SUBJECT_KEYS } from '../data/questions'
import { renderFurigana } from '../utils/furigana'

// 乙4は五肢択一（本試験の表記に合わせて数字ラベル）
const CHOICE_LABELS = ['1', '2', '3', '4', '5']

export default function QuizEngine({ questions: qs, storage, onFinish, params }) {
  const [quizList, setQuizList] = useState(qs)
  const [isRetry, setIsRetry] = useState(false)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [selected, setSelected] = useState(null)
  const [answered, setAnswered] = useState(false)
  const [results, setResults] = useState([])
  const [showScore, setShowScore] = useState(false)
  const [startTime] = useState(Date.now())
  const [elapsed, setElapsed] = useState(0)
  const timerRef = useRef(null)

  useEffect(() => {
    timerRef.current = setInterval(() => setElapsed(Math.floor((Date.now() - startTime) / 1000)), 1000)
    return () => clearInterval(timerRef.current)
  }, [startTime])

  const currentQ = quizList[currentIdx]
  const total = quizList.length

  const handleSelect = useCallback((idx) => {
    if (answered) return
    setSelected(idx)
  }, [answered])

  const handleAnswer = useCallback(() => {
    if (selected === null) return
    const isCorrect = selected === currentQ.answer
    storage.recordAnswer(currentQ.id, isCorrect)
    setResults(prev => [...prev, { id: currentQ.id, correct: isCorrect, selected }])
    setAnswered(true)
  }, [selected, currentQ, storage])

  const handleNext = useCallback(() => {
    if (currentIdx + 1 >= total) {
      clearInterval(timerRef.current)
      const mins = Math.max(1, Math.round(elapsed / 60))
      storage.logStudy(mins, total)
      if (params.year && !isRetry) {
        // 科目別スコアを集計して周回として記録（resultsは全問解答済み）
        const scores = {}
        for (const key of SUBJECT_KEYS) {
          const totalInSubject = quizList.filter(q => q.subject === key).length
          if (totalInSubject === 0) continue
          const correct = results.filter((r, i) => quizList[i].subject === key && r.correct).length
          scores[key] = { correct, total: totalInSubject }
        }
        storage.recordExamRound(params.year, scores)
      }
      setShowScore(true)
      return
    }
    setCurrentIdx(prev => prev + 1)
    setSelected(null)
    setAnswered(false)
    window.scrollTo(0, 0)
  }, [currentIdx, total, elapsed, storage, params, results, quizList, isRetry])

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  if (!quizList.length) {
    return (
      <div className="empty-state fade-in">
        <div className="empty-state-icon">📭</div>
        <div className="empty-state-text">該当する問題がありません</div>
        <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={onFinish}>戻る</button>
      </div>
    )
  }

  if (showScore) {
    const totalCorrect = results.filter(r => r.correct).length
    const pct = Math.round((totalCorrect / total) * 100)

    // 科目別の合否（出題された科目のみ判定。各科目60%以上で合格）
    const subjectResults = SUBJECT_KEYS.map(key => {
      const subjectQs = quizList.filter(q => q.subject === key)
      if (subjectQs.length === 0) return null
      const correct = results.filter((r, i) => quizList[i].subject === key && r.correct).length
      const passLine = Math.ceil(subjectQs.length * 0.6)
      return { key, label: SUBJECTS[key].short, correct, total: subjectQs.length, passLine, pass: correct >= passLine }
    }).filter(Boolean)
    const passed = subjectResults.every(s => s.pass)

    return (
      <div className="fade-in">
        <div className="card score-display">
          <div className={`score-circle ${passed ? 'pass' : 'fail'}`}>
            <div className="score-number">{pct}%</div>
            <div className="score-label">{totalCorrect}/{total}問正解</div>
          </div>
          <div className="score-message" style={{ color: passed ? 'var(--success)' : 'var(--danger)' }}>
            {passed ? '合格ライン達成！' : '合格ラインに届きませんでした'}
          </div>
          {subjectResults.length > 1 && (
            <div className="score-detail">
              {subjectResults.map(s => (
                <div key={s.key} className="score-subject" style={{ borderColor: s.pass ? 'var(--success)' : 'var(--danger)' }}>
                  <div className="score-subject-name">{s.label}</div>
                  <div className="score-subject-value" style={{ color: s.pass ? 'var(--success)' : 'var(--danger)' }}>
                    {s.correct}/{s.total}
                  </div>
                  <div style={{ fontSize: '.7rem', color: 'var(--text-light)' }}>合格: {s.passLine}問以上</div>
                </div>
              ))}
            </div>
          )}
          <div style={{ fontSize: '.85rem', color: 'var(--text-light)', marginBottom: 16 }}>
            所要時間: {formatTime(elapsed)}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={onFinish}>結果を閉じる</button>
            {results.some(r => !r.correct) && (
              <button className="btn btn-accent" onClick={() => {
                const wrongIds = results.filter(r => !r.correct).map(r => r.id)
                setQuizList(quizList.filter(q => wrongIds.includes(q.id)))
                setIsRetry(true)
                setCurrentIdx(0)
                setSelected(null)
                setAnswered(false)
                setResults([])
                setShowScore(false)
                window.scrollTo(0, 0)
              }}>
                間違えた問題をやり直す
              </button>
            )}
          </div>
        </div>

        <div className="card" style={{ marginTop: 12 }}>
          <div className="card-header">解答一覧</div>
          <table className="history-table">
            <thead>
              <tr><th>No.</th><th>カテゴリ</th><th>結果</th></tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td style={{ fontSize: '.78rem' }}>{renderFurigana(CATEGORIES[quizList[i].category]?.label)}</td>
                  <td style={{ color: r.correct ? 'var(--success)' : 'var(--danger)', fontWeight: 700 }}>
                    {r.correct ? '○' : '✕'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  const history = storage.getQuestionHistory(currentQ.id)

  return (
    <div className="fade-in">
      <div className="quiz-header">
        <span className="quiz-progress">問{currentIdx + 1} / {total}</span>
        <span className="timer">⏱ {formatTime(elapsed)}</span>
        <span className="quiz-category">{renderFurigana(CATEGORIES[currentQ.category]?.label)}</span>
      </div>

      <div className="progress-bar thin" style={{ marginBottom: 16 }}>
        <div className="progress-fill primary" style={{ width: `${((currentIdx + 1) / total) * 100}%` }} />
      </div>

      {history && history.attempts > 0 && (
        <div style={{ fontSize: '.75rem', color: 'var(--text-light)', marginBottom: 8, display: 'flex', gap: 12 }}>
          <span>過去{history.attempts}回解答</span>
          <span>正答率: {Math.round((history.correct / history.attempts) * 100)}%</span>
        </div>
      )}

      <div className="quiz-question">{renderFurigana(currentQ.question)}</div>

      <div className="quiz-choices">
        {currentQ.choices.map((choice, idx) => {
          let cls = 'choice-btn'
          if (answered) {
            if (idx === currentQ.answer) cls += ' correct'
            else if (idx === selected) cls += ' incorrect'
          } else if (idx === selected) {
            cls += ' selected'
          }
          return (
            <button key={idx} className={cls} onClick={() => handleSelect(idx)} disabled={answered}>
              <span className="choice-label">{CHOICE_LABELS[idx]}</span>
              <span className="choice-text">{renderFurigana(choice)}</span>
            </button>
          )
        })}
      </div>

      {!answered && (
        <button className="btn btn-primary btn-block btn-lg" style={{ marginTop: 16 }}
          onClick={handleAnswer} disabled={selected === null}>
          解答する
        </button>
      )}

      {answered && (
        <div className="fade-in">
          <div className="explanation" style={{ marginTop: 16 }}>
            <div className="explanation-title">
              {selected === currentQ.answer ? '⭕ 正解！' : '❌ 不正解'}
            </div>
            <p>{renderFurigana(currentQ.explanation)}</p>
          </div>
          <button className="btn btn-accent btn-block btn-lg" style={{ marginTop: 12 }} onClick={handleNext}>
            {currentIdx + 1 >= total ? '結果を見る' : '次の問題へ →'}
          </button>
        </div>
      )}
    </div>
  )
}
