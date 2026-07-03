import { useState } from 'react'
import { YEARS, SUBJECTS, SUBJECT_KEYS } from '../data/questions'
import { roundCorrect, roundTotal } from '../utils/rounds'

export default function YearSelect({ storage, startQuiz, questions }) {
  const [selectedSubject, setSelectedSubject] = useState(null)

  return (
    <div className="fade-in">
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">🎯 目標: 全セット 5周以上</div>
        <p style={{ fontSize: '.85rem', color: 'var(--text-light)' }}>
          本試験形式（法令15問・物理化学10問・性質消火10問の計35問）の模擬試験です。
          合格基準は各科目60%以上（法令9問・物化6問・性消6問以上）。試験時間は2時間です。
        </p>
      </div>

      <div className="subject-toggle" style={{ marginBottom: 16 }}>
        <button className={!selectedSubject ? 'active' : ''} onClick={() => setSelectedSubject(null)}>
          全科目 (35問)
        </button>
        {SUBJECT_KEYS.map(key => (
          <button key={key} className={selectedSubject === key ? 'active' : ''}
            onClick={() => setSelectedSubject(key)}>
            {SUBJECTS[key].short} ({SUBJECTS[key].total}問)
          </button>
        ))}
      </div>

      <div className="year-grid">
        {Object.entries(YEARS).map(([key, info]) => {
          const rounds = storage.getYearRounds(key)
          const yearQs = questions.filter(q => q.year === key && (!selectedSubject || q.subject === selectedSubject))
          const answeredCount = yearQs.filter(q => storage.data.questionHistory[q.id]).length
          const pct = yearQs.length > 0 ? Math.round((answeredCount / yearQs.length) * 100) : 0

          const lastRound = rounds[rounds.length - 1]
          const bestRound = rounds.reduce((best, r) => {
            return roundCorrect(r) > (best ? roundCorrect(best) : -1) ? r : best
          }, null)

          return (
            <div key={key} className={`year-card ${rounds.length >= 5 ? 'completed' : ''}`}
              onClick={() => startQuiz({ year: key, subject: selectedSubject || undefined })}
              style={{ cursor: 'pointer' }}>
              <div className="year-name">{info.label}</div>
              <div style={{ fontSize: '.75rem', color: 'var(--text-light)', margin: '4px 0' }}>
                {yearQs.length}問
              </div>
              <div className="progress-bar" style={{ marginBottom: 6 }}>
                <div className="progress-fill primary" style={{ width: `${pct}%` }} />
              </div>
              <div className="year-rounds">
                {rounds.length >= 5 ? '✅ ' : ''}{rounds.length}周 / 5周
              </div>
              {lastRound && (
                <div className="year-score" style={{
                  color: lastRound.passed ? 'var(--success)' : 'var(--danger)',
                  fontSize: '.78rem'
                }}>
                  最新: {SUBJECT_KEYS.filter(s => lastRound.scores?.[s])
                    .map(s => `${SUBJECTS[s].short}${lastRound.scores[s].correct}/${lastRound.scores[s].total}`)
                    .join(' ')}
                </div>
              )}
              {bestRound && (
                <div style={{ fontSize: '.7rem', color: 'var(--text-light)' }}>
                  最高: {roundCorrect(bestRound)}/{roundTotal(bestRound)}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-header">📊 周回サマリー</div>
        <table className="history-table">
          <thead>
            <tr><th>セット</th><th>周回数</th><th>最新スコア</th><th>合格</th></tr>
          </thead>
          <tbody>
            {Object.entries(YEARS).map(([key, info]) => {
              const rounds = storage.getYearRounds(key)
              const last = rounds[rounds.length - 1]
              return (
                <tr key={key}>
                  <td>{info.label}</td>
                  <td>{rounds.length}</td>
                  <td>{last ? `${roundCorrect(last)}/${roundTotal(last)}` : '-'}</td>
                  <td style={{ color: last?.passed ? 'var(--success)' : 'var(--text-light)', fontWeight: 600 }}>
                    {last ? (last.passed ? '○' : '✕') : '-'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
