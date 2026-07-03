import { useState, useCallback } from 'react'

const ACCOUNTS_KEY = 'kayaku_exam_accounts'
const ACTIVE_KEY = 'kayaku_exam_active_user'

// Pre-registered accounts (ID / password / display name)
// Users can change passwords after first login
const DEFAULT_ACCOUNTS = [
  { id: 'user1', password: '1234', name: 'ユーザー1', role: 'member' },
  { id: 'user2', password: '1234', name: 'ユーザー2', role: 'member' },
  { id: 'guest', password: '', name: 'ゲスト', role: 'guest' },
]

function getStorageKey(userId) {
  return `kayaku_exam_v1_${userId}`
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
    settings: { dailyGoalWeekday: 30, dailyGoalWeekend: 120 },
  }
}

// Migrate data from old profile system or pre-profile system
// Old system used kayaku_exam_profiles (array of {id, name}) and kayaku_exam_v1_{randomId}
// Pre-profile system used kayaku_exam_v1 (single key, no suffix)
function migrateOldData(userId) {
  const newKey = getStorageKey(userId)
  // Already has data under new key — no migration needed
  if (localStorage.getItem(newKey)) return

  // 1. Try migrating from old profile system
  try {
    const profilesRaw = localStorage.getItem('kayaku_exam_profiles')
    if (profilesRaw) {
      const profiles = JSON.parse(profilesRaw)
      // Find old profiles that have actual data
      const profilesWithData = profiles.filter(p => {
        const oldData = localStorage.getItem(`kayaku_exam_v1_${p.id}`)
        if (!oldData) return false
        try {
          const parsed = JSON.parse(oldData)
          return Object.keys(parsed.questionHistory || {}).length > 0
            || Object.keys(parsed.studyLog || {}).length > 0
        } catch { return false }
      })

      if (profilesWithData.length > 0) {
        // On each browser, there's typically only 1 active profile per device
        // Migrate the first one with data (most likely the user on this device)
        const oldProfile = profilesWithData[0]
        const oldData = localStorage.getItem(`kayaku_exam_v1_${oldProfile.id}`)
        if (oldData) {
          localStorage.setItem(newKey, oldData)
          console.log(`[Migration] Migrated data from profile "${oldProfile.name}" (${oldProfile.id}) → ${userId}`)
          return
        }
      }
    }
  } catch (e) {
    console.warn('[Migration] Error reading old profiles:', e)
  }

  // 2. Try migrating from pre-profile single-user data
  try {
    const preProfileRaw = localStorage.getItem('kayaku_exam_v1')
    if (preProfileRaw) {
      const parsed = JSON.parse(preProfileRaw)
      const hasData = Object.keys(parsed.questionHistory || {}).length > 0
        || Object.keys(parsed.studyLog || {}).length > 0
      if (hasData) {
        localStorage.setItem(newKey, preProfileRaw)
        console.log(`[Migration] Migrated pre-profile data → ${userId}`)
        return
      }
    }
  } catch (e) {
    console.warn('[Migration] Error reading pre-profile data:', e)
  }
}

function loadData(userId) {
  if (!userId) return getDefaultData()
  // Run migration before loading
  migrateOldData(userId)
  try {
    const raw = localStorage.getItem(getStorageKey(userId))
    if (!raw) return getDefaultData()
    return { ...getDefaultData(), ...JSON.parse(raw) }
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

  const recordExamRound = useCallback((year, lawScore, sciScore, lawTotal, sciTotal) => {
    save(prev => {
      const existing = prev.examRounds[year] || { rounds: [] }
      return {
        ...prev,
        examRounds: {
          ...prev.examRounds,
          [year]: {
            rounds: [...existing.rounds, {
              date: new Date().toISOString().slice(0, 10),
              lawScore, sciScore, lawTotal, sciTotal,
              passed: lawScore >= Math.ceil(lawTotal * 0.6) && sciScore >= Math.ceil(sciTotal * 0.6),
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
    data, save, recordAnswer, recordExamRound, logStudy, resetAll,
    getWrongQuestions, getAllWrongEver, getQuestionHistory, getTodayStudy, getYearRounds,
  }
}
