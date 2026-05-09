"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { Group } from "@/lib/types"
import MatrixExplanation from "@/components/MatrixExplanation"
import CreateGroupModal from "@/components/CreateGroupModal"

const CATEGORY_COLORS: Record<string, string> = {
  "Administrativo": "bg-blue-500/10 text-blue-400 border-blue-500/20",
  "Analíticos": "bg-purple-500/10 text-purple-400 border-purple-500/20",
  "Comercial": "bg-green-500/10 text-green-400 border-green-500/20",
  "Novos Projetos": "bg-orange-500/10 text-orange-400 border-orange-500/20",
  "Clube de Vantagens": "bg-pink-500/10 text-pink-400 border-pink-500/20",
}

export default function Home() {
  const [groups, setGroups] = useState<Group[]>([])
  const [agentCounts, setAgentCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    fetchGroups()

    const channel = supabase
      .channel("home-groups")
      .on("postgres_changes", { event: "*", schema: "public", table: "groups" }, fetchGroups)
      .on("postgres_changes", { event: "*", schema: "public", table: "agents" }, fetchGroups)
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  async function fetchGroups() {
    const [{ data: groupData }, { data: agentData }] = await Promise.all([
      supabase.from("groups").select("*").order("created_at", { ascending: false }),
      supabase.from("agents").select("group_id"),
    ])

    setGroups(groupData || [])

    const counts: Record<string, number> = {}
    for (const a of agentData || []) {
      counts[a.group_id] = (counts[a.group_id] || 0) + 1
    }
    setAgentCounts(counts)
    setLoading(false)
  }

  return (
    <main className="min-h-screen p-4 md:p-8 max-w-4xl mx-auto">
      <header className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Agentes Hapvida Ads</h1>
          <p className="text-sm text-gray-500 mt-1">Matriz de Priorização — F × I × C / E</p>
        </div>
        <Link
          href="/dashboard"
          className="text-sm px-4 py-2 rounded-lg border border-[#2a2a3a] text-gray-400 hover:text-white hover:border-gray-500 transition-colors flex items-center gap-2"
        >
          <span>📺</span> Modo Telão
        </Link>
      </header>

      <MatrixExplanation />

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-white">
            Grupos ativos{" "}
            <span className="text-gray-500 font-normal text-sm">· {groups.length}</span>
          </h2>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 rounded-lg bg-[#c8102e] hover:bg-[#e01535] text-white text-sm font-medium transition-colors"
          >
            + Criar grupo
          </button>
        </div>

        {loading ? (
          <p className="text-gray-500 text-sm">Carregando...</p>
        ) : groups.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="text-gray-500 text-sm mb-3">Nenhum grupo ainda.</p>
            <button
              onClick={() => setShowModal(true)}
              className="text-sm text-[#c8102e] hover:underline"
            >
              Crie o primeiro grupo →
            </button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {groups.map((group) => (
              <Link
                key={group.id}
                href={`/grupo/${group.id}`}
                className="card p-5 hover:border-[#3a3a4a] transition-colors block group"
              >
                <div className="flex items-start justify-between mb-3">
                  <span className={`text-xs px-2 py-1 rounded-md border ${CATEGORY_COLORS[group.category] || "bg-gray-500/10 text-gray-400 border-gray-500/20"}`}>
                    {group.category}
                  </span>
                  <span className="text-xs text-gray-500">
                    {agentCounts[group.id] || 0} agente{(agentCounts[group.id] || 0) !== 1 ? "s" : ""}
                  </span>
                </div>
                <h3 className="font-semibold text-white group-hover:text-[#c8102e] transition-colors">
                  {group.name}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {new Date(group.created_at).toLocaleDateString("pt-BR")}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {showModal && (
        <CreateGroupModal
          onClose={() => setShowModal(false)}
          onCreated={fetchGroups}
        />
      )}
    </main>
  )
}
