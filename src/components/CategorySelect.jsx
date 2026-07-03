import { useState } from 'react'
import { CATEGORIES, SUBJECTS, SUBJECT_KEYS } from '../data/questions'
import { renderFurigana } from '../utils/furigana'

export default function CategorySelect({ storage, startQuiz, questions }) {
  const [filter, setFilter] = useState('all')

  const catsBySubject = SUBJECT_KEYS.map(key => ({
    key,
    label: `${SUBJECTS[key].icon} ${SUBJECTS[key].label}`,
    cats: Object.entries(CATEGORIES).filter(([, c]) => c.subject === key),
  }))

  const getCatStats = (catKey) => {
    const catQs = questions.filter(q => q.category === catKey)
    let totalAttempts = 0, totalCorrect = 0, totalWrong = 0, answered = 0
    for (const q of catQs) {
      const h = storage.data.questionHistory[q.id]
      if (h) {
        answered++
        totalAttempts += h.attempts
        totalCorrect += h.correct
        totalWrong += h.wrongCount
      }
    }
    const rate = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : -1
    return { total: catQs.length, answered, totalAttempts, totalCorrect, totalWrong, rate }
  }

  const getMasteryClass = (rate) => {
    if (rate < 0) return 'none'
    if (rate >= 80) return 'high'
    if (rate >= 60) return 'mid'
    return 'low'
  }

  const renderCategoryList = (categories, subjectLabel) => (
    <div key={subjectLabel}>
      <div className="section-title">{subjectLabel}</div>
      <div className="category-list" style={{ marginBottom: 16 }}>
        {categories.map(([key, cat]) => {
          const stats = getCatStats(key)
          return (
            <div key={key} className="category-item" onClick={() => startQuiz({ category: key })}>
              <div style={{ flex: 1 }}>
                <div className="category-name">
                  <span className="mastery">
                    <span className={`mastery-dot ${getMasteryClass(stats.rate)}`} />
                  </span>
                  {renderFurigana(cat.label)}
                </div>
                <div style={{ fontSize: '.75rem', color: 'var(--text-light)', marginTop: 2 }}>
                  {stats.total}問 ・ 解答済{stats.answered}問 ・ 演習{stats.totalAttempts}回
                </div>
                {stats.rate >= 0 && (
                  <div className="progress-bar thin" style={{ marginTop: 4, maxWidth: 150 }}>
                    <div className={`progress-fill ${stats.rate >= 60 ? 'success' : 'danger'}`}
                      style={{ width: `${stats.rate}%` }} />
                  </div>
                )}
              </div>
              <div className="category-badge">
                {stats.rate >= 0 && (
                  <span className={`badge ${stats.rate >= 80 ? 'badge-success' : stats.rate >= 60 ? 'badge-warning' : 'badge-danger'}`}>
                    {stats.rate}%
                  </span>
                )}
                {stats.totalWrong > 0 && (
                  <span className="badge badge-danger">✕{stats.totalWrong}</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )

  return (
    <div className="fade-in">
      <div className="card" style={{ marginBottom: 16 }}>
        <p style={{ fontSize: '.85rem', color: 'var(--text-light)' }}>
          カテゴリごとに集中的に演習できます。苦手分野を重点的に学習しましょう。
        </p>
      </div>

      <div className="filter-bar">
        <button className={`filter-chip ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>全て</button>
        {SUBJECT_KEYS.map(key => (
          <button key={key} className={`filter-chip ${filter === key ? 'active' : ''}`}
            onClick={() => setFilter(key)}>{SUBJECTS[key].short}</button>
        ))}
        <button className={`filter-chip ${filter === 'weak' ? 'active' : ''}`} onClick={() => setFilter('weak')}>苦手のみ</button>
      </div>

      {catsBySubject.map(group => {
        if (filter !== 'all' && filter !== 'weak' && filter !== group.key) return null
        const cats = filter === 'weak'
          ? group.cats.filter(([k]) => { const s = getCatStats(k); return s.rate >= 0 && s.rate < 60 })
          : group.cats
        if (cats.length === 0) return null
        return renderCategoryList(cats, group.label)
      })}
    </div>
  )
}
