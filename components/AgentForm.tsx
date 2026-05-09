"use client"

import { useState } from "react"
import { supabase } from "@/lib/supabase"

interface Props {
  groupId: string
  participantName: string
  onClose: () => void
  onSaved: () => void
}

export default function AgentForm({ groupId, participantName, onClose, onSaved }: Props) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [responsible, setResponsible] = useState("")
  const [deadline, setDeadline] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault()
    if (!name.trim()) { setError("Digite o nome do agente"); return }

    setLoading(true)
    setError("")

    const { error: dbErr } = await supabase.from("agents").insert({
      group_id: groupId,
      name: name.trim(),
      description: description.trim() || null,
      responsible: responsible.trim() || null,
      deadline: deadline || null,
      proposed_by: participantName,
    })

    setLoading(false)
    if (dbErr) { setError(dbErr.message); return }
    onSaved()
    onClose()
  }

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={(ev) => ev.target === ev.currentTarget && onClose()}
    >
      <div className="card w-full max-w-md p-6">
        <h2 className="text-lg font-semibold text-white mb-1">Propor agente</h2>
        <p className="text-xs text-gray-500 mb-5">Proposto por <span className="text-gray-300">{participantName}</span></p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Nome do agente <span className="text-red-400">*</span></label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Agente de triagem de e-mails"
              className="w-full bg-[#0d0d14] border border-[#2a2a3a] rounded-lg px-3 py-2 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#c8102e]"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Descrição / objetivo</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="O que esse agente faz e qual problema resolve?"
              rows={2}
              className="w-full bg-[#0d0d14] border border-[#2a2a3a] rounded-lg px-3 py-2 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#c8102e] resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Responsável</label>
              <input
                value={responsible}
                onChange={(e) => setResponsible(e.target.value)}
                placeholder="Nome"
                className="w-full bg-[#0d0d14] border border-[#2a2a3a] rounded-lg px-3 py-2 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#c8102e]"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Prazo estimado</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full bg-[#0d0d14] border border-[#2a2a3a] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#c8102e]"
              />
            </div>
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2 rounded-lg border border-[#2a2a3a] text-sm text-gray-400 hover:text-white transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="flex-1 py-2 rounded-lg bg-[#c8102e] hover:bg-[#e01535] text-white text-sm font-medium transition-colors disabled:opacity-50">
              {loading ? "Salvando..." : "Propor agente"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
