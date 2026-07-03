// 乙4は年複数回実施のため、試験日はユーザーごとにアプリ内で設定する
// （settings.examDate に 'YYYY-MM-DD' で保存。user1/user2 で別々に設定できる）

export function getDaysLeft(examDate) {
  if (!examDate) return null
  const target = new Date(`${examDate}T00:00:00`)
  if (isNaN(target)) return null
  const now = new Date()
  const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((target - todayMid) / (1000 * 60 * 60 * 24))
}

export function formatExamDate(examDate) {
  if (!examDate) return ''
  const d = new Date(`${examDate}T00:00:00`)
  if (isNaN(d)) return ''
  const dayNames = ['日', '月', '火', '水', '木', '金', '土']
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（${dayNames[d.getDay()]}）`
}

export default function ExamDateCard({ storage }) {
  const examDate = storage.data.settings.examDate
  const daysLeft = getDaysLeft(examDate)

  return (
    <div className="countdown" style={{ marginBottom: 16 }}>
      {daysLeft === null ? (
        <>
          <div className="countdown-days" style={{ fontSize: '1.6rem' }}>📅</div>
          <div className="countdown-label">試験日を設定してください</div>
          <div className="countdown-date">乙4は年に複数回実施されます。受験日が決まったら入力しましょう</div>
        </>
      ) : daysLeft >= 0 ? (
        <>
          <div className="countdown-days">{daysLeft}</div>
          <div className="countdown-label">試験まであと {daysLeft} 日</div>
          <div className="countdown-date">{formatExamDate(examDate)}</div>
        </>
      ) : (
        <>
          <div className="countdown-days" style={{ fontSize: '1.6rem' }}>🎉</div>
          <div className="countdown-label">試験日（{formatExamDate(examDate)}）を過ぎました</div>
          <div className="countdown-date">次に受験する場合は新しい試験日を設定してください</div>
        </>
      )}
      <div style={{ marginTop: 10, display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
        <label htmlFor="examDateInput" style={{ fontSize: '.78rem', opacity: .9 }}>試験日:</label>
        <input
          id="examDateInput"
          type="date"
          value={examDate || ''}
          onChange={e => storage.updateSetting('examDate', e.target.value || null)}
          style={{
            padding: '4px 8px', borderRadius: 6, border: '1px solid rgba(255,255,255,.4)',
            background: 'rgba(255,255,255,.15)', color: 'inherit', fontSize: '.85rem',
            colorScheme: 'dark',
          }}
        />
      </div>
    </div>
  )
}
