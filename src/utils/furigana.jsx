export function renderFurigana(text) {
  if (!text) return ''
  const parts = text.split(/\{([^}]+)\}/g)
  return parts.map((part, i) => {
    if (i % 2 === 0) return <span key={i}>{part}</span>
    const [kanji, reading] = part.split('|')
    if (!reading) return <span key={i}>{kanji}</span>
    return <ruby key={i}>{kanji}<rt>{reading}</rt></ruby>
  })
}

export function stripFurigana(text) {
  if (!text) return ''
  return text.replace(/\{([^|]+)\|[^}]+\}/g, '$1')
}
