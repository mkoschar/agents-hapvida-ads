"use client"

import { useState } from "react"
import { supabase } from "@/lib/supabase"
import { Vote } from "@/lib/types"
import { calcScore } from "./ScoreBadge"

interface Props {
  agentId: string
  agentName: string
  groupId: string
  participantName: string
  existingVote?: Vote
  onClose: () => void
  onSaved: () => void
}

const ScoreInput = ({
  label, letter, value, color, onChange,
}: {
  label: string; letter: string; value: number; color: string; onChange: (v: number) => void
}) => (
  <div>
    <label className={`block text-sm font-semibold mb-2 ${color}`}>{letter} — {label}</label>
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n} type="button" onClick={() => onChange(n)}
          className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-all ${
            value === n
              ? "border-transparent bg-white text-[#0d0d14]"
              : "border-[#2a2a3a] text-gray-400 hover:border-gray-500"
          }`}
        >{n}</button>
      ))}
    </div>
  </div>
)

export default function VoteForm({ agentId, agentName, groupId, participantName, existingVote, onClose, onSaved }: Props) {
  const [f, setF] = useState(existingVote?.f ?? 3)
  const [i, setI] = useState(existingVote?.i ?? 3)
  const [c, setC] = useState(existingVote?.c ?? 3)
  const [e, setE] = useState(existingVote?.e ?? 3)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const preview = calcScore(f, i, c, e)

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault()
    setLoading(true)
    setError("")

    const { error: dbErr } = await supabase.from("votes").upsert(
      { agent_id: agentId, participant_name: participantName, group_id: groupId, f, i, c, e },
      { onConflict: "agent_id,participant_name" }
    )

    setLoading(false)
    if (dbErr) { setError(dbErr.message); return }
    onSaved()
    onClose()
  }

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto"
      onClick={(ev) => ev.target === ev.currentTarget && onClose()}
    >
      <div className="card w-full max-w-md p-6 my-4">
        <div className="flex items-start justify-between mb-1">
          <h2 className="text-lg font-semibold text-white">{existingVote ? "Editar voto" : "Votar"}</h2>
          <div className="text-right">
            <p className="text-xs text-gray-500">Score preview</p>
            <p className={`text-2xl font-bold tabular-nums ${preview >= 40 ? "score-high" : preview >= 15 ? "score-mid" : "score-low"}`}>
              {preview.toFixed(1)}
            </p>
          </div>
        </div>
        <p className="text-sm text-gray-400 mb-1 truncate">{agentName}</p>
        <p className="text-xs text-gray-600 mb-5">Votando como <span className="text-gray-400">{participantName}</span></p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <ScoreInput label="Frequência" letter="F" value={f} color="text-blue-400" onChange={setF} />
          <ScoreInput label="Impacto" letter="I" value={i} color="text-purple-400" onChange={setI} />
          <ScoreInput label="Complexidade" letter="C" value={c} color="text-orange-400" onChange={setC} />
          <ScoreInput label="Esforço" letter="E" value={e} color="text-red-400" onChange={setE} />

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2 rounded-lg border border-[#2a2a3a] text-sm text-gray-400 hover:text-white transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="flex-1 py-2 rounded-lg bg-[#c8102e] hover:bg-[#e01535] text-white text-sm font-medium transition-colors disabled:opacity-50">
              {loading ? "Salvando..." : existingVote ? "Atualizar voto" : "Confirmar voto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
