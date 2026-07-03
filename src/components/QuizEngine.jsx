import { useState, useEffect, useRef, useCallback } from 'react'
import { CATEGORIES } from '../data/questions'
import { renderFurigana } from '../utils/furigana'

const CHOICE_LABELS = ['ア', 'イ', 'ウ', 'エ', 'オ', 'カ']

export default function QuizEngine({ questions: qs, storage, onFinish, params }) {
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

  const currentQ = qs[currentIdx]
  const total = qs.length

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
      if (params.year) {
        const lawCorrect = results.filter((r, i) => qs[i].subject === 'law' && r.correct).length +
          (qs[currentIdx]?.subject === 'law' && selected === currentQ.answer ? 1 : 0)
        const sciCorrect = results.filter((r, i) => qs[i].subject === 'science' && r.correct).length +
          (qs[currentIdx]?.subject === 'science' && selected === currentQ.answer ? 1 : 0)
        const lawTotal = qs.filter(q => q.subject === 'law').length
        const sciTotal = qs.filter(q => q.subject === 'science').length
        storage.recordExamRound(params.year, lawCorrect, sciCorrect, lawTotal, sciTotal)
      }
      setShowScore(true)
      return
    }
    setCurrentIdx(prev => prev + 1)
    setSelected(null)
    setAnswered(false)
    window.scrollTo(0, 0)
  }, [currentIdx, total, elapsed, storage, params, results, qs, selected, currentQ])

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  if (!qs.length) {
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
    const lawQs = qs.filter(q => q.subject === 'law')
    const sciQs = qs.filter(q => q.subject === 'science')
    const lawCorrect = results.filter((r, i) => qs[i].subject === 'law' && r.correct).length
    const sciCorrect = results.filter((r, i) => qs[i].subject === 'science' && r.correct).length
    const lawPass = lawQs.length === 0 || lawCorrect >= Math.ceil(lawQs.length * 0.6)
    const sciPass = sciQs.length === 0 || sciCorrect >= Math.ceil(sciQs.length * 0.6)
    const passed = lawPass && sciPass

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
          {lawQs.length > 0 && sciQs.length > 0 && (
            <div className="score-detail">
              <div className="score-subject" style={{ borderColor: lawPass ? 'var(--success)' : 'var(--danger)' }}>
                <div className="score-subject-name">法令</div>
                <div className="score-subject-value" style={{ color: lawPass ? 'var(--success)' : 'var(--danger)' }}>
                  {lawCorrect}/{lawQs.length}
                </div>
                <div style={{ fontSize: '.7rem', color: 'var(--text-light)' }}>合格: {Math.ceil(lawQs.length * 0.6)}問以上</div>
              </div>
              <div className="score-subject" style={{ borderColor: sciPass ? 'var(--success)' : 'var(--danger)' }}>
                <div className="score-subject-name">火薬学</div>
                <div className="score-subject-value" style={{ color: sciPass ? 'var(--success)' : 'var(--danger)' }}>
                  {sciCorrect}/{sciQs.length}
                </div>
                <div style={{ fontSize: '.7rem', color: 'var(--text-light)' }}>合格: {Math.ceil(sciQs.length * 0.6)}問以上</div>
              </div>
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
                setCurrentIdx(0)
                setSelected(null)
                setAnswered(false)
                setResults([])
                setShowScore(false)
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
                  <td style={{ fontSize: '.78rem' }}>{renderFurigana(CATEGORIES[qs[i].category]?.label)}</td>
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
