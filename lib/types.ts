export const CATEGORIES = [
  'Administrativo',
  'Analíticos',
  'Comercial',
  'Novos Projetos',
  'Clube de Vantagens',
] as const

export type Category = (typeof CATEGORIES)[number]

export const PARTICIPANTS = [
  'Marcelo', 'Yuscka', 'Samuel', 'Leila',
  'Felipe', 'Pedro', 'Rafaela', 'Andreia',
] as const

export type Participant = (typeof PARTICIPANTS)[number]

export interface Group {
  id: string
  category: Category
  name: string
  created_at: string
}

export interface Agent {
  id: string
  group_id: string
  name: string
  description: string | null
  responsible: string | null
  deadline: string | null
  proposed_by: string | null
  created_at: string
}

export interface Vote {
  id: string
  agent_id: string
  participant_name: string
  group_id: string
  f: number
  i: number
  c: number
  e: number
  created_at: string
}

export function consolidatedScore(votes: Vote[]): number {
  if (votes.length === 0) return 0
  const avg = (key: keyof Pick<Vote, 'f' | 'i' | 'c' | 'e'>) =>
    votes.reduce((s, v) => s + v[key], 0) / votes.length
  return (avg('f') * avg('i') * avg('c')) / avg('e')
}
