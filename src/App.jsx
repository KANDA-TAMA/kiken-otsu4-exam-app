import { useState, useCallback } from 'react'
import { useAuth, useStorage } from './hooks/useStorage'
import { questions, YEARS, SUBJECTS, CATEGORIES } from './data/questions'
import LoginScreen from './components/LoginScreen'
import Dashboard from './components/Dashboard'
import YearSelect from './components/YearSelect'
import CategorySelect from './components/CategorySelect'
import QuizEngine from './components/QuizEngine'
import WrongAnswers from './components/WrongAnswers'
import Progress from './components/Progress'
import StudyPlan from './components/StudyPlan'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'ホーム', icon: '🏠' },
  { id: 'yearSelect', label: '年度別', icon: '📅' },
  { id: 'categorySelect', label: 'カテゴリ', icon: '📚' },
  { id: 'wrongAnswers', label: '間違い', icon: '✏️' },
  { id: 'progress', label: '進捗', icon: '📊' },
]

export default function App() {
  const auth = useAuth()

  if (!auth.activeId) {
    return <LoginScreen onLogin={auth.login} onGuestLogin={auth.guestLogin} />
  }

  return <AppMain
    userId={auth.activeId}
    userName={auth.getAccountName(auth.activeId)}
    userRole={auth.getAccountRole(auth.activeId)}
    onLogout={auth.logout}
  />
}

function AppMain({ userId, userName, userRole, onLogout }) {
  const storage = useStorage(userId)
  const [page, setPage] = useState('dashboard')
  const [quizParams, setQuizParams] = useState(null)
  const [history, setHistory] = useState([])

  const navigate = useCallback((newPage) => {
    if (page !== 'quiz') setHistory(h => [...h, page])
    setPage(newPage)
    setQuizParams(null)
    window.scrollTo(0, 0)
  }, [page])

  const goBack = useCallback(() => {
    const prev = history[history.length - 1] || 'dashboard'
    setHistory(h => h.slice(0, -1))
    setPage(prev)
    setQuizParams(null)
    window.scrollTo(0, 0)
  }, [history])

  const startQuiz = useCallback((params) => {
    setHistory(h => [...h, page])
    setQuizParams(params)
    setPage('quiz')
    window.scrollTo(0, 0)
  }, [page])

  const getFilteredQuestions = useCallback(() => {
    if (!quizParams) return []
    let filtered = [...questions]
    if (quizParams.year) filtered = filtered.filter(q => q.year === quizParams.year)
    if (quizParams.subject) filtered = filtered.filter(q => q.subject === quizParams.subject)
    if (quizParams.category) filtered = filtered.filter(q => q.category === quizParams.category)
    if (quizParams.ids) filtered = filtered.filter(q => quizParams.ids.includes(q.id))
    if (quizParams.wrongOnly) {
      const wrongIds = storage.getAllWrongEver().map(w => w.id)
      filtered = filtered.filter(q => wrongIds.includes(q.id))
    }
    return filtered
  }, [quizParams, storage])

  const pageTitle = () => {
    switch (page) {
      case 'dashboard': return '甲種火薬類取扱保安責任者'
      case 'yearSelect': return '年度別過去問'
      case 'categorySelect': return 'カテゴリ別演習'
      case 'quiz': {
        if (quizParams?.year) return `${YEARS[quizParams.year]?.label || ''} 演習`
        if (quizParams?.category) return CATEGORIES[quizParams.category]?.label || '演習'
        if (quizParams?.wrongOnly) return '間違い問題の復習'
        return '演習'
      }
      case 'wrongAnswers': return '間違いノート'
      case 'progress': return '学習進捗'
      case 'studyPlan': return '学習計画'
      default: return ''
    }
  }

  const showBack = page !== 'dashboard'
  const showNav = page !== 'quiz'

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          {showBack ? (
            <button className="header-back" onClick={goBack} aria-label="戻る">←</button>
          ) : <span />}
          <div style={{ textAlign: 'center', flex: 1 }}>
            <h1>{pageTitle()}</h1>
            {page === 'dashboard' && <div className="header-subtitle">合格トレーニング</div>}
          </div>
          {showBack ? <span style={{ width: 32 }} /> : (
            <button className="header-profile" onClick={onLogout} title="ログアウト">
              🚪
            </button>
          )}
        </div>
      </header>

      {showNav && (
        <>
          <div className="profile-badge" onClick={onLogout}>
            <span className="profile-badge-icon">👤</span>
            <span className="profile-badge-name">{userName}{userRole === 'guest' ? '（体験中）' : ''}</span>
          </div>
          <nav className="nav">
            <div className="container nav-inner">
              {NAV_ITEMS.map(item => (
                <button key={item.id}
                  className={`nav-btn ${page === item.id ? 'active' : ''}`}
                  onClick={() => navigate(item.id)}>
                  {item.icon} {item.label}
                </button>
              ))}
              <button className={`nav-btn ${page === 'studyPlan' ? 'active' : ''}`}
                onClick={() => navigate('studyPlan')}>
                📋 計画
              </button>
            </div>
          </nav>
        </>
      )}

      <main className="container page-content">
        {page === 'dashboard' && (
          <Dashboard storage={storage} navigate={navigate} startQuiz={startQuiz} questions={questions} />
        )}
        {page === 'yearSelect' && (
          <YearSelect storage={storage} startQuiz={startQuiz} questions={questions} />
        )}
        {page === 'categorySelect' && (
          <CategorySelect storage={storage} startQuiz={startQuiz} questions={questions} />
        )}
        {page === 'quiz' && quizParams && (
          <QuizEngine
            questions={getFilteredQuestions()}
            storage={storage}
            onFinish={goBack}
            params={quizParams}
          />
        )}
        {page === 'wrongAnswers' && (
          <WrongAnswers storage={storage} startQuiz={startQuiz} questions={questions} />
        )}
        {page === 'progress' && (
          <Progress storage={storage} questions={questions} />
        )}
        {page === 'studyPlan' && (
          <StudyPlan storage={storage} questions={questions} />
        )}
      </main>
    </>
  )
}
