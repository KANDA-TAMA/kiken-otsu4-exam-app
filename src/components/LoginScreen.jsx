import { useState } from 'react'

export default function LoginScreen({ onLogin, onGuestLogin }) {
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleLogin = () => {
    if (!userId.trim()) {
      setError('ログインIDを入力してください')
      return
    }
    const result = onLogin(userId.trim(), password)
    if (!result.success) {
      setError(result.error)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleLogin()
  }

  return (
    <div className="login-screen">
      <div className="login-container">
        <div className="login-header">
          <div className="login-logo">
            <span className="login-logo-icon">🔬</span>
            <span className="login-logo-sub">EXAM TRAINING SYSTEM</span>
          </div>
          <h1 className="login-title">甲種火薬類取扱保安責任者</h1>
          <p className="login-subtitle">過去問学習システム</p>
        </div>

        <div className="login-form">
          <div className="login-field">
            <label className="login-label" htmlFor="loginId">ログインID</label>
            <div className="login-input-wrap">
              <span className="login-input-icon">👤</span>
              <input
                id="loginId"
                className="login-input"
                type="text"
                value={userId}
                onChange={e => { setUserId(e.target.value); setError('') }}
                onKeyDown={handleKeyDown}
                placeholder="IDを入力"
                autoFocus
                autoComplete="username"
              />
            </div>
          </div>

          <div className="login-field">
            <label className="login-label" htmlFor="loginPw">パスワード</label>
            <div className="login-input-wrap">
              <span className="login-input-icon">🔒</span>
              <input
                id="loginPw"
                className="login-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setError('') }}
                onKeyDown={handleKeyDown}
                placeholder="パスワードを入力"
                autoComplete="current-password"
              />
              <button type="button" className="login-eye"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}>
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          {error && <div className="login-error">{error}</div>}

          <button className="login-btn login-btn-primary" onClick={handleLogin}>
            ログイン
          </button>

          <div className="login-divider">
            <span>または</span>
          </div>

          <button className="login-btn login-btn-guest" onClick={onGuestLogin}>
            🎓 ゲストとして体験する
          </button>
        </div>

        <div className="login-footer">
          <p>2026年10月25日（日）試験対策</p>
          <p className="login-footer-copy">© 甲種火薬類取扱保安責任者 合格トレーニング</p>
        </div>
      </div>
    </div>
  )
}
