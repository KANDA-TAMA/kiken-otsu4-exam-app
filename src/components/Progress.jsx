import { useMemo } from 'react'
import { YEARS, CATEGORIES } from '../data/questions'
import { renderFurigana } from '../utils/furigana'

export default function Progress({ storage, questions }) {
  const totalQs = questions.length
  const history = storage.data.questionHistory

  const stats = useMemo(() => {
    const answered = Object.keys(history).length
    const totalAttempts = Object.values(history).reduce((s, h) => s + h.attempts, 0)
    const totalCorrect = Object.values(history).reduce((s, h) => s + h.correct, 0)
    const mastered = Object.values(history).filter(h => h.attempts >= 2 && h.correct / h.attempts >= 0.8).length
    const overallRate = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0
    const totalRounds = Object.values(storage.data.examRounds).reduce((s, yr) => s + yr.rounds.length, 0)
    const passedRounds = Object.values(storage.data.examRounds)
      .reduce((s, yr) => s + yr.rounds.filter(r => r.passed).length, 0)

    const studyDays = Object.keys(storage.data.studyLog).length
    const totalMinutes = Object.values(storage.data.studyLog).reduce((s, d) => s + d.minutes, 0)

    return { answered, totalAttempts, totalCorrect, mastered, overallRate, totalRounds, passedRounds, studyDays, totalMinutes }
  }, [history, storage.data])

  const yearStats = useMemo(() =>
    Object.entries(YEARS).map(([key, info]) => {
      const rounds = storage.getYearRounds(key)
      const yearQs = questions.filter(q => q.year === key)
      const answered = yearQs.filter(q => history[q.id]).length
      const mastered = yearQs.filter(q => {
        const h = history[q.id]
        return h && h.attempts >= 2 && h.correct / h.attempts >= 0.8
      }).length
      return { key, label: info.label, rounds: rounds.length, total: yearQs.length, answered, mastered, roundData: rounds }
    }), [storage, questions, history])

  const categoryStats = useMemo(() =>
    Object.entries(CATEGORIES).map(([key, cat]) => {
      const catQs = questions.filter(q => q.category === key)
      let attempts = 0, correct = 0, wrong = 0, answered = 0
      for (const q of catQs) {
        const h = history[q.id]
        if (h) { answered++; attempts += h.attempts; correct += h.correct; wrong += h.wrongCount }
      }
      const rate = attempts > 0 ? Math.round((correct / attempts) * 100) : -1
      return { key, label: cat.label, subject: cat.subject, total: catQs.length, answered, attempts, correct, wrong, rate }
    }), [questions, history])

  return (
    <div className="fade-in">
      <div className="stats-grid" style={{ marginBottom: 16 }}>
        <div className="stat-card">
          <div className="stat-value">{stats.answered}/{totalQs}</div>
          <div className="stat-label">解答済み</div>
        </div>
        <div className="stat-card">
          <div className="stat-value success">{stats.mastered}</div>
          <div className="stat-label">習得済み</div>
        </div>
        <div className="stat-card">
          <div className="stat-value accent">{stats.overallRate}%</div>
          <div className="stat-label">総合正答率</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.totalRounds}</div>
          <div className="stat-label">過去問周回</div>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: 16 }}>
        <div className="stat-card">
          <div className="stat-value accent">{stats.totalAttempts}</div>
          <div className="stat-label">総解答数</div>
        </div>
        <div className="stat-card">
          <div className="stat-value success">{stats.passedRounds}</div>
          <div className="stat-label">合格回数</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.studyDays}</div>
          <div className="stat-label">学習日数</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{Math.round(stats.totalMinutes / 60 * 10) / 10}h</div>
          <div className="stat-label">総学習時間</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">📅 年度別達成状況</div>
        <table className="history-table">
          <thead>
            <tr><th>年度</th><th>周回</th><th>解答</th><th>習得</th><th>最高点</th></tr>
          </thead>
          <tbody>
            {yearStats.map(y => {
              const best = y.roundData.reduce((b, r) => {
                const s = r.lawScore + r.sciScore
                return s > (b || 0) ? s : b
              }, 0)
              return (
                <tr key={y.key}>
                  <td style={{ fontWeight: 600 }}>{y.label}</td>
                  <td>
                    <span style={{ color: y.rounds >= 5 ? 'var(--success)' : 'var(--text)', fontWeight: 600 }}>
                      {y.rounds}{y.rounds >= 5 ? '✅' : ''}/5
                    </span>
                  </td>
                  <td>{y.answered}/{y.total}</td>
                  <td style={{ color: 'var(--success)' }}>{y.mastered}</td>
                  <td>{best > 0 ? `${best}/${y.total}` : '-'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">📜 法令カテゴリ</div>
        {categoryStats.filter(c => c.subject === 'law').map(renderCatRow)}
      </div>

      <div className="card">
        <div className="card-header">🔬 火薬学カテゴリ</div>
        {categoryStats.filter(c => c.subject === 'science').map(renderCatRow)}
      </div>

      {stats.totalAttempts > 0 && (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="card-header">📈 学習ログ (直近7日)</div>
          <RecentLog studyLog={storage.data.studyLog} />
        </div>
      )}
    </div>
  )
}

function renderCatRow(cat) {
  return (
    <div key={cat.key} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <span style={{ fontWeight: 600, fontSize: '.85rem' }}>{renderFurigana(cat.label)}</span>
        <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {cat.rate >= 0 && (
            <span className={`badge ${cat.rate >= 80 ? 'badge-success' : cat.rate >= 60 ? 'badge-warning' : 'badge-danger'}`}>
              {cat.rate}%
            </span>
          )}
          {cat.wrong > 0 && <span className="badge badge-danger">✕{cat.wrong}</span>}
        </span>
      </div>
      <div style={{ fontSize: '.75rem', color: 'var(--text-light)', display: 'flex', gap: 12 }}>
        <span>{cat.total}問中{cat.answered}問解答</span>
        <span>演習{cat.attempts}回</span>
      </div>
      {cat.rate >= 0 && (
        <div className="progress-bar thin" style={{ marginTop: 4 }}>
          <div className={`progress-fill ${cat.rate >= 60 ? 'success' : 'danger'}`}
            style={{ width: `${cat.rate}%` }} />
        </div>
      )}
    </div>
  )
}

function RecentLog({ studyLog }) {
  const days = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    const log = studyLog[key] || { minutes: 0, questions: 0 }
    const dayNames = ['日', '月', '火', '水', '木', '金', '土']
    days.push({ date: key, day: dayNames[d.getDay()], ...log })
  }
  const maxMin = Math.max(1, ...days.map(d => d.minutes))

  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 100, padding: '0 4px' }}>
      {days.map(d => (
        <div key={d.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <div style={{ fontSize: '.65rem', color: 'var(--text-light)' }}>{d.minutes}分</div>
          <div style={{
            width: '100%', maxWidth: 30,
            height: `${Math.max(4, (d.minutes / maxMin) * 60)}px`,
            background: d.minutes > 0 ? 'var(--accent)' : 'var(--border)',
            borderRadius: 3,
          }} />
          <div style={{ fontSize: '.7rem', color: d.day === '土' || d.day === '日' ? 'var(--accent)' : 'var(--text-light)' }}>
            {d.day}
          </div>
        </div>
      ))}
    </div>
  )
}
