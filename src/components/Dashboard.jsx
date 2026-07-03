import { YEARS, CATEGORIES } from '../data/questions'
import { renderFurigana, stripFurigana } from '../utils/furigana'

const EXAM_DATE = new Date('2026-10-25T13:00:00+09:00')

export default function Dashboard({ storage, navigate, startQuiz, questions }) {
  const now = new Date()
  const daysLeft = Math.max(0, Math.ceil((EXAM_DATE - now) / (1000 * 60 * 60 * 24)))
  const isWeekend = now.getDay() === 0 || now.getDay() === 6
  const dailyGoal = isWeekend ? 120 : 30
  const todayStudy = storage.getTodayStudy()
  const goalPct = Math.min(100, Math.round((todayStudy.minutes / dailyGoal) * 100))

  const totalQs = questions.length
  const answered = Object.keys(storage.data.questionHistory).length
  const mastered = Object.values(storage.data.questionHistory)
    .filter(h => h.attempts >= 2 && h.correct / h.attempts >= 0.8).length
  const wrongCount = storage.getAllWrongEver().length

  const totalRounds = Object.values(storage.data.examRounds)
    .reduce((sum, yr) => sum + yr.rounds.length, 0)

  const recentWrong = storage.getWrongQuestions().slice(0, 5)
  const weakCategories = getWeakCategories(storage.data.questionHistory, questions)

  return (
    <div className="fade-in">
      <div className="countdown" style={{ marginBottom: 16 }}>
        <div className="countdown-days">{daysLeft}</div>
        <div className="countdown-label">試験まであと {daysLeft} 日</div>
        <div className="countdown-date">2026年10月25日（日）13:00〜</div>
      </div>

      <div className="card" style={{ marginBottom: 12 }}>
        <div className="study-goal">
          <div className="study-goal-icon">{goalPct >= 100 ? '🎉' : '📖'}</div>
          <div className="study-goal-text">
            <div style={{ fontWeight: 700, fontSize: '.9rem' }}>
              今日の目標 ({isWeekend ? '休日' : '平日'})
            </div>
            <div className="progress-bar" style={{ marginTop: 6 }}>
              <div className="progress-fill accent" style={{ width: `${goalPct}%` }} />
            </div>
            <div style={{ fontSize: '.75rem', color: 'var(--text-light)', marginTop: 4 }}>
              {todayStudy.minutes}分 / {dailyGoal}分 ・ {todayStudy.questions}問解答
            </div>
          </div>
          <div className="study-goal-time">{goalPct}%</div>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: 16 }}>
        <div className="stat-card">
          <div className="stat-value">{answered}</div>
          <div className="stat-label">解答済み / {totalQs}問</div>
        </div>
        <div className="stat-card">
          <div className="stat-value success">{mastered}</div>
          <div className="stat-label">習得済み</div>
        </div>
        <div className="stat-card">
          <div className="stat-value danger">{wrongCount}</div>
          <div className="stat-label">間違い</div>
        </div>
        <div className="stat-card">
          <div className="stat-value accent">{totalRounds}</div>
          <div className="stat-label">過去問周回数</div>
        </div>
      </div>

      <div className="section-title">⚡ クイックスタート</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        <button className="btn btn-primary" onClick={() => navigate('yearSelect')}>
          📅 年度別過去問
        </button>
        <button className="btn btn-accent" onClick={() => navigate('categorySelect')}>
          📚 カテゴリ別演習
        </button>
        {wrongCount > 0 && (
          <button className="btn btn-danger" onClick={() => startQuiz({ wrongOnly: true })}>
            ✏️ 間違い復習 ({wrongCount})
          </button>
        )}
      </div>

      {weakCategories.length > 0 && (
        <>
          <div className="section-title">⚠️ 苦手カテゴリ</div>
          <div className="category-list" style={{ marginBottom: 16 }}>
            {weakCategories.map(cat => (
              <div key={cat.key} className="category-item"
                onClick={() => startQuiz({ category: cat.key })}>
                <div>
                  <div className="category-name">{renderFurigana(cat.label)}</div>
                  <div style={{ fontSize: '.75rem', color: 'var(--text-light)' }}>
                    正答率 {cat.rate}% ・ {cat.wrong}問間違い
                  </div>
                </div>
                <span className="badge badge-danger">要復習</span>
              </div>
            ))}
          </div>
        </>
      )}

      {recentWrong.length > 0 && (
        <>
          <div className="section-title">📝 最近の間違い</div>
          <div className="card">
            {recentWrong.map(w => {
              const q = questions.find(q => q.id === w.id)
              if (!q) return null
              return (
                <div key={w.id} className="wrong-item" onClick={() => startQuiz({ ids: [w.id] })}>
                  <div className="wrong-item-header">
                    <span className="badge badge-primary">{renderFurigana(CATEGORIES[q.category]?.label)}</span>
                    <span className="wrong-count">✕{w.wrongCount}回</span>
                  </div>
                  <div className="wrong-item-q">{stripFurigana(q.question).slice(0, 60)}...</div>
                </div>
              )
            })}
          </div>
        </>
      )}

      <div className="section-title">📅 年度別進捗</div>
      <div className="year-grid">
        {Object.entries(YEARS).map(([key, info]) => {
          const rounds = storage.getYearRounds(key)
          const yearQs = questions.filter(q => q.year === key)
          const answeredInYear = yearQs.filter(q => storage.data.questionHistory[q.id]).length
          return (
            <div key={key} className={`year-card ${rounds.length >= 5 ? 'completed' : ''}`}
              onClick={() => startQuiz({ year: key })}>
              <div className="year-name">{info.label}</div>
              <div className="year-rounds">{rounds.length}周 / 5周</div>
              <div className="progress-bar thin" style={{ marginTop: 6 }}>
                <div className="progress-fill success"
                  style={{ width: `${(answeredInYear / yearQs.length) * 100}%` }} />
              </div>
              {rounds.length > 0 && (
                <div className="year-score" style={{
                  color: rounds[rounds.length - 1].passed ? 'var(--success)' : 'var(--danger)'
                }}>
                  最新: {rounds[rounds.length - 1].passed ? '合格' : '不合格'}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function getWeakCategories(history, questions) {
  const cats = {}
  for (const q of questions) {
    const h = history[q.id]
    if (!h || h.attempts === 0) continue
    if (!cats[q.category]) cats[q.category] = { total: 0, correct: 0, wrong: 0 }
    cats[q.category].total += h.attempts
    cats[q.category].correct += h.correct
    cats[q.category].wrong += h.wrongCount
  }
  return Object.entries(cats)
    .map(([key, data]) => ({
      key,
      label: CATEGORIES[key]?.label || key,
      rate: Math.round((data.correct / data.total) * 100),
      wrong: data.wrong,
    }))
    .filter(c => c.rate < 60 && c.wrong >= 2)
    .sort((a, b) => a.rate - b.rate)
    .slice(0, 3)
}

