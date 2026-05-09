"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { Group, Agent, Vote, consolidatedScore, PARTICIPANTS } from "@/lib/types"
import { scoreClass } from "@/components/ScoreBadge"

const CATEGORY_COLORS: Record<string, string> = {
  "Administrativo": "border-blue-500/40 bg-blue-500/5",
  "Analíticos": "border-purple-500/40 bg-purple-500/5",
  "Comercial": "border-green-500/40 bg-green-500/5",
  "Novos Projetos": "border-orange-500/40 bg-orange-500/5",
  "Clube de Vantagens": "border-pink-500/40 bg-pink-500/5",
}

const CATEGORY_TEXT: Record<string, string> = {
  "Administrativo": "text-blue-400",
  "Analíticos": "text-purple-400",
  "Comercial": "text-green-400",
  "Novos Projetos": "text-orange-400",
  "Clube de Vantagens": "text-pink-400",
}

interface AgentWithScore {
  agent: Agent
  votes: Vote[]
  score: number
}

interface GroupSummary {
  group: Group
  agentsWithScores: AgentWithScore[]
  topScore: number
}

export default function Dashboard() {
  const [summaries, setSummaries] = useState<GroupSummary[]>([])
  const [lastUpdate, setLastUpdate] = useState(new Date())

  useEffect(() => {
    fetchData()

    const channel = supabase
      .channel("dashboard")
      .on("postgres_changes", { event: "*", schema: "public", table: "groups" }, fetchData)
      .on("postgres_changes", { event: "*", schema: "public", table: "agents" }, fetchData)
      .on("postgres_changes", { event: "*", schema: "public", table: "votes" }, fetchData)
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  async function fetchData() {
    const [{ data: groups }, { data: agents }, { data: votes }] = await Promise.all([
      supabase.from("groups").select("*"),
      supabase.from("agents").select("*"),
      supabase.from("votes").select("*"),
    ])

    const votesByAgent: Record<string, Vote[]> = {}
    for (const v of votes || []) {
      if (!votesByAgent[v.agent_id]) votesByAgent[v.agent_id] = []
      votesByAgent[v.agent_id].push(v)
    }

    const agentsByGroup: Record<string, Agent[]> = {}
    for (const a of agents || []) {
      if (!agentsByGroup[a.group_id]) agentsByGroup[a.group_id] = []
      agentsByGroup[a.group_id].push(a)
    }

    const result: GroupSummary[] = (groups || []).map((group) => {
      const groupAgents = agentsByGroup[group.id] || []
      const agentsWithScores: AgentWithScore[] = groupAgents
        .map((agent) => {
          const av = votesByAgent[agent.id] || []
          return { agent, votes: av, score: consolidatedScore(av) }
        })
        .sort((a, b) => b.score - a.score)

      const topScore = agentsWithScores[0]?.score ?? 0
      return { group, agentsWithScores, topScore }
    })

    result.sort((a, b) => b.topScore - a.topScore)
    setSummaries(result)
    setLastUpdate(new Date())
  }

  const totalVotes = summaries.reduce((s, g) => s + g.agentsWithScores.reduce((sa, a) => sa + a.votes.length, 0), 0)
  const totalAgents = summaries.reduce((s, g) => s + g.agentsWithScores.length, 0)

  return (
    <main className="min-h-screen p-4 md:p-8 bg-[#0d0d14]">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Agentes Hapvida Ads</h1>
            <p className="text-gray-500 text-sm mt-1">Dashboard ao vivo — F × I × C / E</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block" />
                Ao vivo · {lastUpdate.toLocaleTimeString("pt-BR")}
              </div>
              <p className="text-xs text-gray-600 mt-0.5">
                {summaries.length} grupos · {totalAgents} agentes · {totalVotes} votos
              </p>
            </div>
            <Link href="/" className="text-sm px-3 py-2 rounded-lg border border-[#2a2a3a] text-gray-400 hover:text-white transition-colors">
              ← Voltar
            </Link>
          </div>
        </header>

        {summaries.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 text-lg">Aguardando grupos...</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {summaries.map(({ group, agentsWithScores }, idx) => {
              const totalGroupVotes = agentsWithScores.reduce((s, a) => s + a.votes.length, 0)
              const maxVotesPossible = agentsWithScores.length * PARTICIPANTS.length

              return (
                <div
                  key={group.id}
                  className={`rounded-xl border p-5 ${CATEGORY_COLORS[group.category] || "border-[#2a2a3a] bg-[#16161f]"}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <span className="text-2xl font-bold text-gray-600 block mb-1">#{idx + 1}</span>
                      <h2 className={`font-bold text-lg leading-tight ${CATEGORY_TEXT[group.category] || "text-white"}`}>
                        {group.name}
                      </h2>
                      <p className="text-xs text-gray-500 mt-0.5">{group.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500 mb-0.5">votos</p>
                      <span className="text-xl font-bold text-white">{totalGroupVotes}</span>
                      {maxVotesPossible > 0 && (
                        <p className="text-xs text-gray-600">/{maxVotesPossible}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {agentsWithScores.slice(0, 5).map(({ agent, votes: av, score }) => (
                      <div key={agent.id} className="flex items-center justify-between py-1.5 border-t border-white/5">
                        <div className="flex-1 min-w-0 mr-3">
                          <span className="text-sm text-gray-300 truncate block">{agent.name}</span>
                          <span className="text-xs text-gray-600">{av.length}/{PARTICIPANTS.length} votos</span>
                        </div>
                        {av.length > 0 ? (
                          <span className={`text-sm font-semibold tabular-nums flex-shrink-0 ${scoreClass(score)}`}>
                            {score.toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-700">—</span>
                        )}
                      </div>
                    ))}
                    {agentsWithScores.length === 0 && (
                      <p className="text-xs text-gray-600 pt-1">Nenhum agente proposto</p>
                    )}
                    {agentsWithScores.length > 5 && (
                      <p className="text-xs text-gray-600 pt-1">+{agentsWithScores.length - 5} mais</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
