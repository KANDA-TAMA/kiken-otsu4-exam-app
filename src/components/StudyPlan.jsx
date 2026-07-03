import { useMemo } from 'react'
import { YEARS } from '../data/questions'
import ExamDateCard, { getDaysLeft } from './ExamDateCard'

export default function StudyPlan({ storage, questions }) {
  const now = new Date()
  const examDate = storage.data.settings.examDate
  const daysLeftRaw = getDaysLeft(examDate)
  const daysLeft = daysLeftRaw === null ? null : Math.max(0, daysLeftRaw)
  const weeksLeft = daysLeft === null ? null : Math.ceil(daysLeft / 7)
  const todayStudy = storage.getTodayStudy()
  const isWeekend = now.getDay() === 0 || now.getDay() === 6

  const numSets = Object.keys(YEARS).length
  const targetRoundsPerSet = 5

  const plan = useMemo(() => {
    const weeklyMinutes = 30 * 5 + 120 * 2 // 平日30分×5 + 休日120分×2 = 390分/週
    const totalPlannedMinutes = weeksLeft === null ? null : weeklyMinutes * weeksLeft
    const totalPlannedHours = totalPlannedMinutes === null ? null : Math.round(totalPlannedMinutes / 60)
    const actualMinutes = Object.values(storage.data.studyLog).reduce((s, d) => s + d.minutes, 0)

    const totalRounds = Object.values(storage.data.examRounds)
      .reduce((s, yr) => s + yr.rounds.length, 0)
    const targetTotalRounds = numSets * targetRoundsPerSet

    const yearsNeedingRounds = Object.entries(YEARS).map(([key, info]) => {
      const rounds = storage.getYearRounds(key)
      return { key, label: info.label, rounds: rounds.length, remaining: Math.max(0, targetRoundsPerSet - rounds.length) }
    }).filter(y => y.remaining > 0)

    // 残り周回数から必要ペースを算出（試験日設定時のみ）
    const remainingRounds = yearsNeedingRounds.reduce((s, y) => s + y.remaining, 0)
    const roundsPerWeek = weeksLeft && weeksLeft > 0 && remainingRounds > 0
      ? Math.ceil(remainingRounds / weeksLeft * 10) / 10
      : null

    return {
      weeklyMinutes, totalPlannedHours, actualMinutes,
      totalRounds, targetTotalRounds, yearsNeedingRounds, remainingRounds, roundsPerWeek,
    }
  }, [storage, weeksLeft, numSets])

  const studyStreaks = useMemo(() => {
    const log = storage.data.studyLog
    const dates = Object.keys(log).sort()
    if (dates.length === 0) return { current: 0, best: 0 }

    let current = 0, best = 0, streak = 0
    const today = now.toISOString().slice(0, 10)

    for (let i = 0; i <= 60; i++) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = d.toISOString().slice(0, 10)
      if (log[key] && log[key].minutes > 0) {
        streak++
        if (i <= 1 || (i === 1 && !log[today])) current = streak
        best = Math.max(best, streak)
      } else if (i > 0) {
        streak = 0
      }
    }
    return { current, best }
  }, [storage.data.studyLog, now])

  const milestones = [
    { label: '1周目完了', target: numSets, current: Math.min(numSets, plan.totalRounds), done: plan.totalRounds >= numSets },
    { label: '3周目完了', target: numSets * 3, current: Math.min(numSets * 3, plan.totalRounds), done: plan.totalRounds >= numSets * 3 },
    { label: `5周目完了 (目標)`, target: plan.targetTotalRounds, current: Math.min(plan.targetTotalRounds, plan.totalRounds), done: plan.totalRounds >= plan.targetTotalRounds },
    { label: '全問正答率80%以上', target: 100, current: getOverallMastery(storage, questions), done: getOverallMastery(storage, questions) >= 80 },
  ]

  return (
    <div className="fade-in">
      <ExamDateCard storage={storage} />

      <div className="card" style={{ marginBottom: 12 }}>
        <div className="card-header">📖 本日の学習</div>
        <div className="study-goal">
          <div className="study-goal-icon">{todayStudy.minutes >= (isWeekend ? 120 : 30) ? '🎉' : '📖'}</div>
          <div className="study-goal-text">
            <div style={{ fontWeight: 700, fontSize: '.9rem' }}>
              {isWeekend ? '休日目標: 2時間以上' : '平日目標: 30分'}
            </div>
            <div className="progress-bar" style={{ marginTop: 6 }}>
              <div className="progress-fill accent"
                style={{ width: `${Math.min(100, (todayStudy.minutes / (isWeekend ? 120 : 30)) * 100)}%` }} />
            </div>
            <div style={{ fontSize: '.75rem', color: 'var(--text-light)', marginTop: 4 }}>
              {todayStudy.minutes}分学習 ・ {todayStudy.questions}問解答
            </div>
          </div>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: 16 }}>
        <div className="stat-card">
          <div className="stat-value accent">{studyStreaks.current}</div>
          <div className="stat-label">連続学習日数</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{studyStreaks.best}</div>
          <div className="stat-label">最長記録</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{Math.round(plan.actualMinutes / 60 * 10) / 10}h</div>
          <div className="stat-label">累計学習時間</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{plan.totalPlannedHours === null ? '--' : `${plan.totalPlannedHours}h`}</div>
          <div className="stat-label">残り予定時間</div>
        </div>
      </div>

      {daysLeft !== null && plan.remainingRounds > 0 && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-header">⏱ 合格までのペース</div>
          <div style={{ fontSize: '.85rem', lineHeight: 1.8 }}>
            <p>
              残り<strong>{daysLeft}日（{weeksLeft}週間）</strong>で、
              目標の全{numSets}セット×{targetRoundsPerSet}周まで
              あと<strong>{plan.remainingRounds}周</strong>です。
            </p>
            {plan.roundsPerWeek !== null && (
              <p style={{ marginTop: 4 }}>
                → 週に<strong>約{plan.roundsPerWeek}周</strong>（1周=35問・約40〜60分）のペースで達成できます。
              </p>
            )}
          </div>
        </div>
      )}

      {daysLeft === null && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-header">⏱ 合格までのペース</div>
          <p style={{ fontSize: '.85rem', color: 'var(--text-light)' }}>
            試験日を設定すると、残り日数から必要な学習ペース（週あたりの周回数・学習時間）を自動計算します。
            上のカードから試験日を入力してください。
          </p>
        </div>
      )}

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">🏆 マイルストーン</div>
        {milestones.map((m, i) => (
          <div key={i} style={{ padding: '10px 0', borderBottom: i < milestones.length - 1 ? '1px solid var(--border)' : 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <span style={{ fontWeight: 600, fontSize: '.88rem' }}>
                {m.done ? '✅' : '⬜'} {m.label}
              </span>
              <span style={{ fontSize: '.8rem', fontWeight: 600, color: m.done ? 'var(--success)' : 'var(--text-light)' }}>
                {m.done ? '達成！' : `${m.current}/${m.target}`}
              </span>
            </div>
            <div className="progress-bar thin">
              <div className={`progress-fill ${m.done ? 'success' : 'accent'}`}
                style={{ width: `${Math.min(100, (m.current / m.target) * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">📋 推奨学習ステップ</div>
        <div style={{ fontSize: '.85rem', lineHeight: 1.8, color: 'var(--text)' }}>
          <p style={{ marginBottom: 8 }}>
            <strong>【Step 1】基礎固め（試験日までの前半）</strong><br />
            全セットを1周する。法令・物理化学・性質消火の基本概念を理解し、
            出題パターンに慣れる。間違えた問題は解説を熟読。
          </p>
          <p style={{ marginBottom: 8 }}>
            <strong>【Step 2】弱点克服（中盤）</strong><br />
            2〜3周目。カテゴリ別演習で苦手分野を重点的に学習。
            間違いノートを活用し、同じ間違いを繰り返さない。
          </p>
          <p style={{ marginBottom: 8 }}>
            <strong>【Step 3】仕上げ（試験直前2〜3週間）</strong><br />
            4〜5周目。本番を意識した時間配分（35問を2時間以内）で演習。
            全セットで安定して各科目60%以上を超えることを目標に。
          </p>
        </div>
      </div>

      {plan.yearsNeedingRounds.length > 0 && (
        <div className="card">
          <div className="card-header">📝 残り周回数</div>
          <table className="history-table">
            <thead>
              <tr><th>セット</th><th>完了</th><th>残り</th></tr>
            </thead>
            <tbody>
              {plan.yearsNeedingRounds.map(y => (
                <tr key={y.key}>
                  <td style={{ fontWeight: 600 }}>{y.label}</td>
                  <td>{y.rounds}周</td>
                  <td style={{ color: 'var(--accent)', fontWeight: 700 }}>あと{y.remaining}周</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function getOverallMastery(storage, questions) {
  const h = storage.data.questionHistory
  const answered = Object.keys(h).length
  if (answered === 0) return 0
  const totalCorrect = Object.values(h).reduce((s, v) => s + v.correct, 0)
  const totalAttempts = Object.values(h).reduce((s, v) => s + v.attempts, 0)
  return totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0
}
