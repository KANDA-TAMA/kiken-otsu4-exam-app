import { useState } from 'react'

export default function ProfileSelect({ profiles, onSelect, onAdd }) {
  const [showAdd, setShowAdd] = useState(profiles.length === 0)
  const [name, setName] = useState('')

  const handleAdd = () => {
    const trimmed = name.trim()
    if (!trimmed) return
    const id = onAdd(trimmed)
    onSelect(id)
  }

  return (
    <div className="profile-screen">
      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-icon">📝</div>
          <h1>甲種火薬類取扱保安責任者</h1>
          <p className="profile-subtitle">合格トレーニング</p>
        </div>

        {profiles.length > 0 && !showAdd && (
          <>
            <p className="profile-prompt">ユーザーを選択してください</p>
            <div className="profile-list">
              {profiles.map(p => (
                <button key={p.id} className="profile-btn" onClick={() => onSelect(p.id)}>
                  <span className="profile-avatar">👤</span>
                  <span className="profile-name">{p.name}</span>
                  <span className="profile-arrow">→</span>
                </button>
              ))}
            </div>
            <button className="profile-add-link" onClick={() => setShowAdd(true)}>
              ＋ 新しいユーザーを追加
            </button>
          </>
        )}

        {(showAdd || profiles.length === 0) && (
          <div className="profile-add-form">
            <p className="profile-prompt">
              {profiles.length === 0
                ? 'あなたの名前を入力してください'
                : '新しいユーザー名を入力してください'}
            </p>
            <input
              className="profile-input"
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
              placeholder="例：田中太郎"
              autoFocus
              maxLength={20}
            />
            <button className="btn btn-primary profile-submit"
              onClick={handleAdd}
              disabled={!name.trim()}>
              はじめる
            </button>
            {profiles.length > 0 && (
              <button className="profile-add-link" onClick={() => setShowAdd(false)}>
                ← 戻る
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
