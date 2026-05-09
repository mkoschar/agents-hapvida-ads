"use client"

import { use, useState, useEffect } from "react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { Group, Agent, Vote, PARTICIPANTS, consolidatedScore } from "@/lib/types"
import AgentForm from "@/components/AgentForm"
import VoteForm from "@/components/VoteForm"
import { scoreClass } from "@/components/ScoreBadge"

const CATEGORY_COLORS: Record<string, string> = {
  "Administrativo": "bg-blue-500/10 text-blue-400 border-blue-500/20",
  "Analíticos": "bg-purple-500/10 text-purple-400 border-purple-500/20",
  "Comercial": "bg-green-500/10 text-green-400 border-green-500/20",
  "Novos Projetos": "bg-orange-500/10 text-orange-400 border-orange-500/20",
  "Clube de Vantagens": "bg-pink-500/10 text-pink-400 border-pink-500/20",
}

function ParticipantSelect({ group, onSelect }: { group: Group; onSelect: (name: string) => void }) {
  return (
    <div className="min-h-screen p-4 md:p-8 max-w-lg mx-auto flex flex-col justify-center">
      <Link href="/" className="text-sm text-gray-500 hover:text-gray-300 mb-8 block">← Voltar</Link>
      <h1 className="text-2xl font-bold text-white mb-1">{group.name}</h1>
      <span className={`text-xs px-2 py-1 rounded-md border inline-block mb-6 ${CATEGORY_COLORS[group.category] || ""}`}>
        {group.category}
      </span>
      <p className="text-gray-400 mb-6">Quem é você?</p>
      <div className="grid grid-cols-2 gap-3">
        {PARTICIPANTS.map((name) => (
          <button
            key={name}
            onClick={() => onSelect(name)}
            className="card p-4 text-left hover:border-[#c8102e] hover:text-white transition-all text-gray-300 font-medium"
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function GroupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [group, setGroup] = useState<Group | null>(null)
  const [agents, setAgents] = useState<Agent[]>([])
  const [votes, setVotes] = useState<Vote[]>([])
  const [participant, setParticipant] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showAgentForm, setShowAgentForm] = useState(false)
  const [votingAgent, setVotingAgent] = useState<Agent | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem(`hapvida_participant_${id}`)
    if (stored) setParticipant(stored)

    fetchAll()

    const channel = supabase
      .channel(`group-${id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "agents", filter: `group_id=eq.${id}` }, fetchAll)
      .on("postgres_changes", { event: "*", schema: "public", table: "votes", filter: `group_id=eq.${id}` }, fetchAll)
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [id])

  async function fetchAll() {
    const [{ data: g }, { data: a }, { data: v }] = await Promise.all([
      supabase.from("groups").select("*").eq("id", id).single(),
      supabase.from("agents").select("*").eq("group_id", id).order("created_at", { ascending: false }),
      supabase.from("votes").select("*").eq("group_id", id),
    ])
    setGroup(g)
    setAgents(a || [])
    setVotes(v || [])
    setLoading(false)
  }

  function selectParticipant(name: string) {
    localStorage.setItem(`hapvida_participant_${id}`, name)
    setParticipant(name)
  }

  function changeParticipant() {
    localStorage.removeItem(`hapvida_participant_${id}`)
    setParticipant(null)
  }

  async function deleteAgent(agentId: string) {
    if (!confirm("Remover este agente e todos os votos?")) return
    await supabase.from("agents").delete().eq("id", agentId)
    fetchAll()
  }

  if (loading) return <main className="min-h-screen p-8 max-w-4xl mx-auto"><p className="text-gray-500">Carregando...</p></main>
  if (!group) return <main className="min-h-screen p-8 max-w-4xl mx-auto"><p className="text-red-400">Grupo não encontrado.</p></main>
  if (!participant) return <ParticipantSelect group={group} onSelect={selectParticipant} />

  const sortedAgents = [...agents].sort((a, b) => {
    const votesA = votes.filter((v) => v.agent_id === a.id)
    const votesB = votes.filter((v) => v.agent_id === b.id)
    return consolidatedScore(votesB) - consolidatedScore(votesA)
  })

  return (
    <main className="min-h-screen p-4 md:p-8 max-w-4xl mx-auto">
      <Link href="/" className="text-sm text-gray-500 hover:text-gray-300 mb-6 block transition-colors">
        ← Voltar para grupos
      </Link>

      <div className="flex items-start justify-between mb-6">
        <div>
          <span className={`text-xs px-2 py-1 rounded-md border inline-block mb-2 ${CATEGORY_COLORS[group.category] || ""}`}>
            {group.category}
          </span>
          <h1 className="text-2xl font-bold text-white">{group.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-sm text-gray-500">{agents.length} agente{agents.length !== 1 ? "s" : ""}</p>
            <span className="text-gray-700">·</span>
            <button onClick={changeParticipant} className="text-sm text-gray-500 hover:text-[#c8102e] transition-colors">
              {participant} ↗
            </button>
          </div>
        </div>
        <button
          onClick={() => setShowAgentForm(true)}
          className="px-4 py-2 rounded-lg bg-[#c8102e] hover:bg-[#e01535] text-white text-sm font-medium transition-colors"
        >
          + Propor agente
        </button>
      </div>

      {sortedAgents.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="text-gray-500 text-sm mb-3">Nenhum agente proposto ainda.</p>
          <button onClick={() => setShowAgentForm(true)} className="text-sm text-[#c8102e] hover:underline">
            Proponha o primeiro agente →
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedAgents.map((agent, idx) => {
            const agentVotes = votes.filter((v) => v.agent_id === agent.id)
            const myVote = agentVotes.find((v) => v.participant_name === participant)
            const score = consolidatedScore(agentVotes)
            const voteCount = agentVotes.length

            return (
              <div key={agent.id} className="card p-5">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-7 h-7 rounded-full bg-white/5 flex items-center justify-center text-xs text-gray-500 font-medium">
                    {idx + 1}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-semibold text-white leading-tight">{agent.name}</h3>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        {voteCount > 0 ? (
                          <span className={`text-base font-bold tabular-nums ${scoreClass(score)}`}>
                            {score.toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-600">sem votos</span>
                        )}
                        <button
                          onClick={() => deleteAgent(agent.id)}
                          className="text-gray-600 hover:text-red-400 transition-colors text-xs"
                        >✕</button>
                      </div>
                    </div>

                    {agent.description && (
                      <p className="text-sm text-gray-400 mt-1 leading-relaxed">{agent.description}</p>
                    )}

                    <div className="flex flex-wrap gap-3 mt-2">
                      {agent.responsible && <span className="text-xs text-gray-500">👤 {agent.responsible}</span>}
                      {agent.deadline && (
                        <span className="text-xs text-gray-500">
                          📅 {new Date(agent.deadline + "T00:00:00").toLocaleDateString("pt-BR")}
                        </span>
                      )}
                      {agent.proposed_by && (
                        <span className="text-xs text-gray-600">Proposto por {agent.proposed_by}</span>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#2a2a3a]">
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-500">{voteCount}/8 votos</span>
                        {myVote && (
                          <span className="text-xs text-gray-600">
                            Seu voto: F{myVote.f} I{myVote.i} C{myVote.c} E{myVote.e}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => setVotingAgent(agent)}
                        className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                          myVote
                            ? "border-[#2a2a3a] text-gray-400 hover:text-white"
                            : "border-[#c8102e] text-[#c8102e] hover:bg-[#c8102e] hover:text-white"
                        }`}
                      >
                        {myVote ? "Editar voto" : "Votar"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showAgentForm && participant && (
        <AgentForm
          groupId={id}
          participantName={participant}
          onClose={() => setShowAgentForm(false)}
          onSaved={fetchAll}
        />
      )}

      {votingAgent && participant && (
        <VoteForm
          agentId={votingAgent.id}
          agentName={votingAgent.name}
          groupId={id}
          participantName={participant}
          existingVote={votes.find((v) => v.agent_id === votingAgent.id && v.participant_name === participant)}
          onClose={() => setVotingAgent(null)}
          onSaved={fetchAll}
        />
      )}
    </main>
  )
}
