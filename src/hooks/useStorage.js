import { useState, useCallback } from 'react'
import { SUBJECT_KEYS } from '../data/questions'

// 甲種アプリ（kayaku_exam_*）と同一オリジン（GitHub Pages）で共存するため、
// localStorage キーは必ず kiken_otsu4_* プレフィックスを使う
const ACCOUNTS_KEY = 'kiken_otsu4_accounts'
const ACTIVE_KEY = 'kiken_otsu4_active_user'

// Pre-registered accounts (ID / password / display name)
// Users can change passwords after first login
const DEFAULT_ACCOUNTS = [
  { id: 'user1', password: '1234', name: 'ユーザー1', role: 'member' },
  { id: 'user2', password: '1234', name: 'ユーザー2', role: 'member' },
  { id: 'guest', password: '', name: 'ゲスト', role: 'guest' },
]

function getStorageKey(userId) {
  return `kiken_otsu4_v1_${userId}`
}

function loadAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY)
    if (!raw) {
      // Initialize with defaults
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(DEFAULT_ACCOUNTS))
      return DEFAULT_ACCOUNTS
    }
    const saved = JSON.parse(raw)
    // Ensure guest always exists
    if (!saved.find(a => a.id === 'guest')) {
      saved.push({ id: 'guest', password: '', name: 'ゲスト', role: 'guest' })
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(saved))
    }
    return saved
  } catch {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(DEFAULT_ACCOUNTS))
    return DEFAULT_ACCOUNTS
  }
}

function saveAccounts(accounts) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
}

function getActiveUserId() {
  return localStorage.getItem(ACTIVE_KEY) || null
}

function setActiveUserId(id) {
  if (id) localStorage.setItem(ACTIVE_KEY, id)
  else localStorage.removeItem(ACTIVE_KEY)
}

function getDefaultData() {
  return {
    questionHistory: {},
    examRounds: {},
    studyLog: {},
    bookmarks: [],
    // examDate: 乙4は年複数回実施のためユーザーごとにアプリ内で設定する（null = 未設定）
    settings: { dailyGoalWeekday: 30, dailyGoalWeekend: 120, examDate: null },
  }
}

function loadData(userId) {
  if (!userId) return getDefaultData()
  try {
    const raw = localStorage.getItem(getStorageKey(userId))
    if (!raw) return getDefaultData()
    const parsed = JSON.parse(raw)
    return {
      ...getDefaultData(),
      ...parsed,
      settings: { ...getDefaultData().settings, ...(parsed.settings || {}) },
    }
  } catch { return getDefaultData() }
}

export function useAuth() {
  const [accounts, setAccountsState] = useState(loadAccounts)
  const [activeId, setActiveIdState] = useState(getActiveUserId)

  const login = useCallback((userId, password) => {
    const accs = loadAccounts()
    const account = accs.find(a => a.id === userId)
    if (!account) return { success: false, error: 'IDが見つかりません' }
    if (account.role !== 'guest' && account.password !== password) {
      return { success: false, error: 'パスワードが違います' }
    }
    setActiveUserId(userId)
    setActiveIdState(userId)
    return { success: true }
  }, [])

  const guestLogin = useCallback(() => {
    setActiveUserId('guest')
    setActiveIdState('guest')
  }, [])

  const logout = useCallback(() => {
    setActiveUserId(null)
    setActiveIdState(null)
  }, [])

  const updateAccountName = useCallback((userId, newName) => {
    const accs = loadAccounts()
    const idx = accs.findIndex(a => a.id === userId)
    if (idx >= 0) {
      accs[idx].name = newName
      saveAccounts(accs)
      setAccountsState([...accs])
    }
  }, [])

  const updatePassword = useCallback((userId, newPassword) => {
    const accs = loadAccounts()
    const idx = accs.findIndex(a => a.id === userId)
    if (idx >= 0) {
      accs[idx].password = newPassword
      saveAccounts(accs)
      setAccountsState([...accs])
    }
  }, [])

  const getAccountName = useCallback((userId) => {
    const accs = loadAccounts()
    return accs.find(a => a.id === userId)?.name || userId
  }, [])

  const getAccountRole = useCallback((userId) => {
    const accs = loadAccounts()
    return accs.find(a => a.id === userId)?.role || 'member'
  }, [])

  return {
    accounts, activeId, login, guestLogin, logout,
    updateAccountName, updatePassword, getAccountName, getAccountRole,
  }
}

export function useStorage(userId) {
  const [data, setData] = useState(() => loadData(userId))

  const save = useCallback((updater) => {
    setData(prev => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }
      if (userId) {
        localStorage.setItem(getStorageKey(userId), JSON.stringify(next))
      }
      return next
    })
  }, [userId])

  const updateSetting = useCallback((key, value) => {
    save(prev => ({
      ...prev,
      settings: { ...prev.settings, [key]: value },
    }))
  }, [save])

  const recordAnswer = useCallback((questionId, isCorrect) => {
    save(prev => {
      const h = prev.questionHistory[questionId] || { attempts: 0, correct: 0, wrongCount: 0 }
      return {
        ...prev,
        questionHistory: {
          ...prev.questionHistory,
          [questionId]: {
            attempts: h.attempts + 1,
            correct: h.correct + (isCorrect ? 1 : 0),
            wrongCount: h.wrongCount + (isCorrect ? 0 : 1),
            lastAttempt: new Date().toISOString().slice(0, 10),
            lastCorrect: isCorrect,
          }
        }
      }
    })
  }, [save])

  // scores = { law: {correct, total}, physchem: {correct, total}, properties: {correct, total} }
  // 乙4の合格基準: 出題された各科目すべてで60%以上
  const recordExamRound = useCallback((setKey, scores) => {
    save(prev => {
      const existing = prev.examRounds[setKey] || { rounds: [] }
      const passed = SUBJECT_KEYS.every(s => {
        const sc = scores[s]
        if (!sc || sc.total === 0) return true
        return sc.correct >= Math.ceil(sc.total * 0.6)
      })
      return {
        ...prev,
        examRounds: {
          ...prev.examRounds,
          [setKey]: {
            rounds: [...existing.rounds, {
              date: new Date().toISOString().slice(0, 10),
              scores,
              passed,
            }]
          }
        }
      }
    })
  }, [save])

  const logStudy = useCallback((minutes, questionsAnswered = 0) => {
    const today = new Date().toISOString().slice(0, 10)
    save(prev => {
      const existing = prev.studyLog[today] || { minutes: 0, questions: 0 }
      return {
        ...prev,
        studyLog: {
          ...prev.studyLog,
          [today]: {
            minutes: existing.minutes + minutes,
            questions: existing.questions + questionsAnswered,
          }
        }
      }
    })
  }, [save])

  const resetAll = useCallback(() => {
    const fresh = getDefaultData()
    if (userId) {
      localStorage.setItem(getStorageKey(userId), JSON.stringify(fresh))
    }
    setData(fresh)
  }, [userId])

  const getWrongQuestions = useCallback(() => {
    return Object.entries(data.questionHistory)
      .filter(([, h]) => h.wrongCount > 0 && !h.lastCorrect)
      .sort((a, b) => b[1].wrongCount - a[1].wrongCount)
      .map(([id, h]) => ({ id, ...h }))
  }, [data.questionHistory])

  const getAllWrongEver = useCallback(() => {
    return Object.entries(data.questionHistory)
      .filter(([, h]) => h.wrongCount > 0)
      .sort((a, b) => b[1].wrongCount - a[1].wrongCount)
      .map(([id, h]) => ({ id, ...h }))
  }, [data.questionHistory])

  const getQuestionHistory = useCallback((questionId) => {
    return data.questionHistory[questionId] || null
  }, [data.questionHistory])

  const getTodayStudy = useCallback(() => {
    const today = new Date().toISOString().slice(0, 10)
    return data.studyLog[today] || { minutes: 0, questions: 0 }
  }, [data.studyLog])

  const getYearRounds = useCallback((year) => {
    return data.examRounds[year]?.rounds || []
  }, [data.examRounds])

  return {
    data, save, updateSetting, recordAnswer, recordExamRound, logStudy, resetAll,
    getWrongQuestions, getAllWrongEver, getQuestionHistory, getTodayStudy, getYearRounds,
  }
}
