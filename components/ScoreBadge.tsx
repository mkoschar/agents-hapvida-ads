interface Props {
  score: number
  size?: "sm" | "lg"
}

export function calcScore(f: number, i: number, c: number, e: number): number {
  return (f * i * c) / e
}

export function scoreClass(score: number): string {
  if (score >= 40) return "score-high"
  if (score >= 15) return "score-mid"
  return "score-low"
}

export default function ScoreBadge({ score, size = "sm" }: Props) {
  const cls = scoreClass(score)
  return (
    <span className={`font-bold tabular-nums ${cls} ${size === "lg" ? "text-3xl" : "text-base"}`}>
      {score.toFixed(1)}
    </span>
  )
}
