import { useState, useMemo } from 'react'
import { CATEGORIES, YEARS } from '../data/questions'
import { renderFurigana, stripFurigana } from '../utils/furigana'

export default function WrongAnswers({ storage, startQuiz, questions }) {
  const [filter, setFilter] = useState('current')
  const [catFilter, setCatFilter] = useState('all')

  const currentWrong = storage.getWrongQuestions()
  const allWrong = storage.getAllWrongEver()
  const wrongList = filter === 'current' ? currentWrong : allWrong

  const filteredList = useMemo(() => {
    if (catFilter === 'all') return wrongList
    return wrongList.filter(w => {
      const q = questions.find(q => q.id === w.id)
      return q && q.category === catFilter
    })
  }, [wrongList, catFilter, questions])

  const wrongCategories = useMemo(() => {
    const cats = {}
    for (const w of allWrong) {
      const q = questions.find(q => q.id === w.id)
      if (q) {
        cats[q.category] = (cats[q.category] || 0) + 1
      }
    }
    return Object.entries(cats).sort((a, b) => b[1] - a[1])
  }, [allWrong, questions])

  return (
    <div className="fade-in">
      <div className="stats-grid" style={{ marginBottom: 16 }}>
        <div className="stat-card">
          <div className="stat-value danger">{currentWrong.length}</div>
          <div className="stat-label">未修正の間違い</div>
        </div>
        <div className="stat-card">
          <div className="stat-value accent">{allWrong.length}</div>
          <div className="stat-label">累計間違い</div>
        </div>
      </div>

      {wrongList.length > 0 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
          <button className="btn btn-danger"
            onClick={() => startQuiz({ wrongOnly: true })}>
            全ての間違い問題を復習 ({wrongList.length}問)
          </button>
          {filteredList.length > 0 && filteredList.length < wrongList.length && (
            <button className="btn btn-accent"
              onClick={() => startQuiz({ ids: filteredList.map(w => w.id) })}>
              フィルタ済みを復習 ({filteredList.length}問)
            </button>
          )}
        </div>
      )}

      <div className="filter-bar">
        <button className={`filter-chip ${filter === 'current' ? 'active' : ''}`}
          onClick={() => setFilter('current')}>未修正のみ</button>
        <button className={`filter-chip ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}>全履歴</button>
      </div>

      {wrongCategories.length > 0 && (
        <div className="filter-bar">
          <button className={`filter-chip ${catFilter === 'all' ? 'active' : ''}`}
            onClick={() => setCatFilter('all')}>全カテゴリ</button>
          {wrongCategories.map(([cat, count]) => (
            <button key={cat} className={`filter-chip ${catFilter === cat ? 'active' : ''}`}
              onClick={() => setCatFilter(cat)}>
              {renderFurigana(CATEGORIES[cat]?.label)} ({count})
            </button>
          ))}
        </div>
      )}

      {filteredList.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🎉</div>
          <div className="empty-state-text">
            {filter === 'current' ? '未修正の間違いはありません！' : '間違い履歴はまだありません'}
          </div>
        </div>
      ) : (
        <div>
          {filteredList.map(w => {
            const q = questions.find(q => q.id === w.id)
            if (!q) return null
            return (
              <div key={w.id} className="wrong-item" onClick={() => startQuiz({ ids: [w.id] })}>
                <div className="wrong-item-header">
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    <span className="badge badge-primary">{YEARS[q.year]?.label}</span>
                    <span className="badge badge-warning">{renderFurigana(CATEGORIES[q.category]?.label)}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span className="wrong-count">✕{w.wrongCount}回</span>
                    <span style={{ fontSize: '.7rem', color: 'var(--text-light)' }}>
                      {w.attempts}回中{w.correct}回正解
                    </span>
                  </div>
                </div>
                <div className="wrong-item-q">{stripFurigana(q.question).slice(0, 80)}...</div>
                <div style={{ fontSize: '.7rem', color: 'var(--text-light)', marginTop: 4 }}>
                  最終: {w.lastAttempt} {w.lastCorrect ? '→ 正解' : '→ 不正解'}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
