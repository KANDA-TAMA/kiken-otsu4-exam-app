// 周回記録 round = { date, scores: { law:{correct,total}, physchem:{...}, properties:{...} }, passed }
export function roundCorrect(round) {
  return Object.values(round?.scores || {}).reduce((s, x) => s + x.correct, 0)
}

export function roundTotal(round) {
  return Object.values(round?.scores || {}).reduce((s, x) => s + x.total, 0)
}
