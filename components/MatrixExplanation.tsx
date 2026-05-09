export default function MatrixExplanation() {
  return (
    <section className="card p-6 mb-8">
      <h2 className="text-lg font-semibold text-white mb-1">O que é a Matriz F × I × C / E?</h2>
      <p className="text-sm text-gray-400 mb-5">
        Uma ferramenta simples para priorizar quais agentes de IA vale a pena construir primeiro.
        Atribua notas de <strong className="text-white">1 a 5</strong> em cada critério — a fórmula
        calcula automaticamente um <em>score de prioridade</em>. Quanto maior o score, maior a prioridade.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {[
          {
            letter: "F",
            name: "Frequência",
            color: "text-blue-400 border-blue-400/30 bg-blue-400/5",
            desc: "Com que frequência esse tipo de tarefa ocorre? Tarefas diárias têm nota 5; esporádicas, nota 1.",
          },
          {
            letter: "I",
            name: "Impacto",
            color: "text-purple-400 border-purple-400/30 bg-purple-400/5",
            desc: "Qual o impacto no negócio ou na equipe se esse agente existir? Alto impacto = nota 5.",
          },
          {
            letter: "C",
            name: "Complexidade",
            color: "text-orange-400 border-orange-400/30 bg-orange-400/5",
            desc: "Quão complexo é o problema que o agente resolve? Problemas complexos que a IA consegue resolver bem recebem nota 5.",
          },
          {
            letter: "E",
            name: "Esforço",
            color: "text-red-400 border-red-400/30 bg-red-400/5",
            desc: "Quanto esforço (tempo/dinheiro) será necessário para construir? Alto esforço = nota 5 (vai dividir o score — penaliza).",
          },
        ].map(({ letter, name, color, desc }) => (
          <div key={letter} className={`rounded-lg border p-4 ${color}`}>
            <div className="text-2xl font-bold mb-1">{letter}</div>
            <div className="font-semibold text-sm mb-2">{name}</div>
            <p className="text-xs text-gray-400 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      <div className="rounded-lg bg-white/5 border border-white/10 p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="text-2xl font-mono font-bold text-white">
          Score = <span className="text-blue-400">F</span> ×{" "}
          <span className="text-purple-400">I</span> ×{" "}
          <span className="text-orange-400">C</span>{" "}
          <span className="text-gray-400">/</span>{" "}
          <span className="text-red-400">E</span>
        </div>
        <div className="text-xs text-gray-400 flex-1">
          <p>Exemplo: F=4, I=5, C=3, E=2 → Score = <strong className="text-white">30</strong></p>
          <p className="mt-1 flex gap-4">
            <span className="score-high">● &gt;40 Alta prioridade</span>
            <span className="score-mid">● 15–40 Média</span>
            <span className="score-low">● &lt;15 Baixa</span>
          </p>
        </div>
      </div>
    </section>
  )
}
