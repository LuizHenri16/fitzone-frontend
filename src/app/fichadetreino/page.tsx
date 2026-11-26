'use client'

import { ClienteModalForm, Template } from "@/components";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Printer, RotateCcw } from "lucide-react";

const WORKOUT_PRESETS = [
  {
    label: "Treino A · Peito e Tríceps",
    content: `TREINO A — PEITO E TRÍCEPS
1. Supino Reto com Barra: 4x 10-12 repetições
2. Supino Inclinado com Halteres: 3x 12 repetições
3. Crucifixo Máquina (Peck Deck): 3x 12-15 repetições
4. Tríceps Pulley Corda: 4x 12 repetições
5. Tríceps Testa com Barra W: 3x 10-12 repetições`,
  },
  {
    label: "Treino B · Costas e Bíceps",
    content: `TREINO B — COSTAS E BÍCEPS
1. Puxada Frontal Aberta: 4x 10-12 repetições
2. Remada Baixa Triângulo: 4x 10-12 repetições
3. Remada Curvada com Halteres: 3x 12 repetições
4. Rosca Direta com Barra: 3x 10-12 repetições
5. Rosca Martelo Alternada: 3x 12 repetições`,
  },
  {
    label: "Treino C · Pernas Completo",
    content: `TREINO C — MEMBROS INFERIORES
1. Agachamento Livre: 4x 10 repetições
2. Leg Press 45°: 4x 12 repetições
3. Cadeira Extensora: 3x 15 repetições
4. Mesa Flexora: 3x 12 repetições
5. Panturrilha em Pé: 4x 15-20 repetições`,
  },
];

export default function FichaDeTreinoPage() {
  const router = useRouter();
  const [clienteCadastroModalIsOpen, setClienteCadastroModalIsOpen] =
    useState(false);

  const [alunoNome, setAlunoNome] = useState("");
  const [objetivo, setObjetivo] = useState("");
  const [ficha, setFicha] = useState("");

  const imprimirFichaHandler = () => {
    window.print();
  };

  const todayFormatted = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date());

  return (
    <div>
      <ClienteModalForm
        isOpen={clienteCadastroModalIsOpen}
        onClose={() => setClienteCadastroModalIsOpen(false)}
      />

      <Template
        pagename="Ficha de Treino"
        onAbrirModal={() => setClienteCadastroModalIsOpen(true)}
      >
        <div className="flex flex-col gap-5">
          {/* Header */}
          <div className="fz-card px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-slate-900">
                Editor de Ficha de Treino
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Monte o plano de exercícios, visualize em tempo real e imprima para o aluno.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => router.push("/inicio")}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-200/90 bg-white hover:bg-slate-50 active:scale-[0.97] text-slate-700 text-xs sm:text-sm font-medium transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Voltar</span>
              </button>

              <button
                type="button"
                onClick={imprimirFichaHandler}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.97] text-white text-xs sm:text-sm font-medium shadow-[0_4px_12px_rgba(37,99,235,0.22)] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Printer className="w-4 h-4 shrink-0" />
                <span>Imprimir Ficha</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
            {/* Editor Panel */}
            <div className="fz-card p-6 flex flex-col gap-5 print:hidden">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="aluno-nome"
                    className="text-xs font-semibold text-slate-600"
                  >
                    Nome do Aluno (opcional)
                  </label>
                  <input
                    id="aluno-nome"
                    type="text"
                    value={alunoNome}
                    onChange={(e) => setAlunoNome(e.target.value)}
                    placeholder="Ex: Maria Silva"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200/90 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="aluno-objetivo"
                    className="text-xs font-semibold text-slate-600"
                  >
                    Objetivo / Observação
                  </label>
                  <input
                    id="aluno-objetivo"
                    type="text"
                    value={objetivo}
                    onChange={(e) => setObjetivo(e.target.value)}
                    placeholder="Ex: Hipertrofia · 3x semana"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200/90 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] transition-colors"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-slate-600">
                  Modelos rápidos
                </span>
                <div className="flex flex-wrap gap-2">
                  {WORKOUT_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        setFicha((prev) =>
                          prev.trim()
                            ? `${prev.trim()}\n\n${preset.content}`
                            : preset.content
                        )
                      }
                      className="px-3.5 py-1.5 text-xs font-medium rounded-full border border-slate-200/90 bg-slate-50 hover:bg-blue-50/70 hover:border-blue-200 hover:text-[#2563EB] text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      + {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5 flex-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="ficha-textarea"
                    className="text-xs font-semibold text-slate-600"
                  >
                    Exercícios, séries e repetições
                  </label>
                  {ficha && (
                    <button
                      type="button"
                      onClick={() => setFicha("")}
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Limpar</span>
                    </button>
                  )}
                </div>
                <textarea
                  id="ficha-textarea"
                  value={ficha}
                  onChange={(e) => setFicha(e.target.value)}
                  rows={12}
                  placeholder="Digite os exercícios, séries, cargas e orientações de descanso..."
                  className="w-full flex-1 min-h-[260px] px-4 py-3 text-sm bg-slate-50 border border-slate-200/90 rounded-2xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] leading-relaxed resize-y transition-colors"
                />
              </div>
            </div>

            {/* Live Printable Preview */}
            <div className="fz-card p-6 flex flex-col justify-between gap-6 print:border-0 print:shadow-none print:p-0">
              <div className="flex flex-col gap-5">
                <div className="pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#2563EB]">
                      FitZone · Ficha de Treino
                    </p>
                    <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-slate-900 mt-1">
                      {alunoNome.trim() || "Plano de Treinamento"}
                    </h2>
                    {objetivo.trim() && (
                      <p className="text-xs text-slate-500 mt-0.5">
                        {objetivo}
                      </p>
                    )}
                  </div>
                  <span className="font-mono tabular-nums text-xs text-slate-500 shrink-0">
                    {todayFormatted}
                  </span>
                </div>

                {ficha.trim() ? (
                  <pre className="whitespace-pre-wrap break-words font-sans text-sm text-slate-800 leading-relaxed">
                    {ficha}
                  </pre>
                ) : (
                  <div className="py-16 text-center">
                    <p className="text-sm font-semibold text-slate-600">
                      Pré-visualização da ficha
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Digite ao lado ou selecione um modelo rápido para montar a ficha.
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                <span>Academia FitZone</span>
                <span>Documento pronto para impressão</span>
              </div>
            </div>
          </div>
        </div>
      </Template>
    </div>
  );
}