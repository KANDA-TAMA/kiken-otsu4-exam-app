import { useState } from 'react'
import { YEARS } from '../data/questions'

export default function YearSelect({ storage, startQuiz, questions }) {
  const [selectedSubject, setSelectedSubject] = useState(null)

  return (
    <div className="fade-in">
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">🎯 目標: 全年度 5周以上</div>
        <p style={{ fontSize: '.85rem', color: 'var(--text-light)' }}>
          各年度の過去問を繰り返し解くことで、出題パターンを把握しましょう。
          法令・{'{火薬学|かがくがく}'}それぞれ12問以上正解で合格です。
        </p>
      </div>

      <div className="subject-toggle" style={{ marginBottom: 16 }}>
        <button className={!selectedSubject ? 'active' : ''} onClick={() => setSelectedSubject(null)}>
          全科目 (40問)
        </button>
        <button className={selectedSubject === 'law' ? 'active' : ''} onClick={() => setSelectedSubject('law')}>
          法令 (20問)
        </button>
        <button className={selectedSubject === 'science' ? 'active' : ''} onClick={() => setSelectedSubject('science')}>
          火薬学 (20問)
        </button>
      </div>

      <div className="year-grid">
        {Object.entries(YEARS).map(([key, info]) => {
          const rounds = storage.getYearRounds(key)
          const yearQs = questions.filter(q => q.year === key && (!selectedSubject || q.subject === selectedSubject))
          const answeredCount = yearQs.filter(q => storage.data.questionHistory[q.id]).length
          const pct = yearQs.length > 0 ? Math.round((answeredCount / yearQs.length) * 100) : 0

          const lastRound = rounds[rounds.length - 1]
          const bestRound = rounds.reduce((best, r) => {
            const score = r.lawScore + r.sciScore
            const bestScore = best ? best.lawScore + best.sciScore : -1
            return score > bestScore ? r : best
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
                  最新: 法令{lastRound.lawScore}/{lastRound.lawTotal} 火薬学{lastRound.sciScore}/{lastRound.sciTotal}
                </div>
              )}
              {bestRound && (
                <div style={{ fontSize: '.7rem', color: 'var(--text-light)' }}>
                  最高: {bestRound.lawScore + bestRound.sciScore}/{bestRound.lawTotal + bestRound.sciTotal}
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
            <tr><th>年度</th><th>周回数</th><th>最新スコア</th><th>合格</th></tr>
          </thead>
          <tbody>
            {Object.entries(YEARS).map(([key, info]) => {
              const rounds = storage.getYearRounds(key)
              const last = rounds[rounds.length - 1]
              return (
                <tr key={key}>
                  <td>{info.label}</td>
                  <td>{rounds.length}</td>
                  <td>{last ? `${last.lawScore + last.sciScore}/${last.lawTotal + last.sciTotal}` : '-'}</td>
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
