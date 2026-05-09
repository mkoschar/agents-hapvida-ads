"use client"

import { useState } from "react"
import { supabase } from "@/lib/supabase"
import { CATEGORIES, Category } from "@/lib/types"

interface Props {
  onClose: () => void
  onCreated: () => void
}

export default function CreateGroupModal({ onClose, onCreated }: Props) {
  const [category, setCategory] = useState<Category | "">("")
  const [name, setName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!category) { setError("Selecione um departamento"); return }
    if (!name.trim()) { setError("Digite o nome do grupo"); return }

    setLoading(true)
    setError("")

    const { error: dbErr } = await supabase
      .from("groups")
      .insert({ category, name: name.trim() })

    setLoading(false)
    if (dbErr) { setError(dbErr.message); return }
    onCreated()
    onClose()
  }

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="card w-full max-w-md p-6">
        <h2 className="text-lg font-semibold text-white mb-5">Criar novo grupo</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Departamento</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full bg-[#0d0d14] border border-[#2a2a3a] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#c8102e]"
            >
              <option value="">Selecione...</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Nome do grupo / time</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Time Financeiro, Squad Alpha..."
              className="w-full bg-[#0d0d14] border border-[#2a2a3a] rounded-lg px-3 py-2 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#c8102e]"
            />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-[#2a2a3a] text-sm text-gray-400 hover:text-white transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2 rounded-lg bg-[#c8102e] hover:bg-[#e01535] text-white text-sm font-medium transition-colors disabled:opacity-50"
            >
              {loading ? "Criando..." : "Criar grupo"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
