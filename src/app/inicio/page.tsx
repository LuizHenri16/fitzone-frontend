'use client'

import {
  ClienteEditarModalForm,
  ClienteModalForm,
  Template,
} from "@/components";
import api from "@/services/api";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { DATA_CHANGED_EVENT } from "@/components/fitzone/motionProvider";
import {
  ArrowDownRight,
  ArrowUpRight,
  Cake,
  Calendar,
  ClipboardList,
  Dumbbell,
  Search,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
  X,
} from "lucide-react";

interface AlunoResumo {
  id: string;
  name: string;
  status: string;
}

interface User {
  id: number;
  username: string;
  access: string;
}

const AVATAR_TONES = [
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-violet-100 text-violet-700",
  "bg-amber-100 text-amber-800",
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getCurrentWeekDays(weekOffset = 0) {
  const now = new Date();
  const currentDay = now.getDay(); // 0=Sun, 1=Mon
  const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMonday + weekOffset * 7);

  const labels = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
  return labels.map((label, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    const isToday =
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate();
    return {
      label,
      dayNumber: d.getDate(),
      isToday,
      isWeekend: idx >= 5,
    };
  });
}

const SCHEDULE_PATTERNS = [
  {
    startCol: 0,
    spanCols: 3,
    title: "Treino A · Força",
    colorClass:
      "bg-gradient-to-r from-[#7C3AED] to-[#6366F1] text-white shadow-[0_6px_16px_rgba(99,102,241,0.22)]",
    tagText: "Ativo",
  },
  {
    startCol: 1,
    spanCols: 3,
    title: "Musculação & Cardio",
    colorClass:
      "bg-gradient-to-r from-[#10B981] to-[#059669] text-white shadow-[0_6px_16px_rgba(16,185,129,0.22)]",
    tagText: "Em dia",
  },
  {
    startCol: 2,
    spanCols: 3,
    title: "Treino B · Hipertrofia",
    colorClass:
      "bg-gradient-to-r from-[#60A5FA] to-[#3B82F6] text-white shadow-[0_6px_16px_rgba(59,130,246,0.22)]",
    tagText: "Ativo",
  },
];

export default function InicioPage() {
  const router = useRouter();
  const [clienteCadastroModalIsOpen, setClienteCadastroModalIsOpen] =
    useState(false);
  const [editingAlunoId, setEditingAlunoId] = useState<string | null>(null);

  const [alunos, setAlunos] = useState<AlunoResumo[]>([]);
  const [loadingAlunos, setLoadingAlunos] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Todos" | "Ativo" | "Inativo">(
    "Todos"
  );
  const [weekOffset, setWeekOffset] = useState(0);

  const [activeCustomers, setActiveCustomers] = useState(0);
  const [registeredCustomers, setRegisteredCustomers] = useState(0);
  const [birthdayName, setBirthdayName] = useState<string | null>(null);
  const [receitaTotal, setReceitaTotal] = useState<number>(0);
  const [despesaTotal, setDespesaTotal] = useState<number>(0);
  const [loadingStats, setLoadingStats] = useState(true);

  const [user, setUser] = useState<User>({
    id: 1,
    username: "Administrador",
    access: "Total",
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const loadDashboardData = useCallback(() => {
    api
      .get("/customer", { params: { page: 0, size: 8 } })
      .then((res) => {
        setAlunos(res.data?.content ?? []);
      })
      .catch(() => {
        setAlunos([]);
      })
      .finally(() => {
        setLoadingAlunos(false);
      });

    Promise.allSettled([
      api.get("/customer/activecustomers"),
      api.get("/customer/registeredcustomers"),
      api.get("/customer/birthday"),
      api.get("finance/payment/total"),
      api.get("finance/expense/total"),
    ])
      .then(([activeRes, regRes, bdayRes, pagRes, despRes]) => {
        if (activeRes.status === "fulfilled") {
          setActiveCustomers(activeRes.value.data?.ativos ?? 0);
        }
        if (regRes.status === "fulfilled") {
          setRegisteredCustomers(regRes.value.data?.registrados ?? 0);
        }
        if (
          bdayRes.status === "fulfilled" &&
          bdayRes.value.status === 200 &&
          bdayRes.value.data?.name
        ) {
          setBirthdayName(bdayRes.value.data.name);
        } else {
          setBirthdayName(null);
        }
        if (pagRes.status === "fulfilled") {
          setReceitaTotal(Number(pagRes.value.data?.valor ?? 0));
        }
        if (despRes.status === "fulfilled") {
          setDespesaTotal(Number(despRes.value.data?.valor ?? 0));
        }
      })
      .finally(() => {
        setLoadingStats(false);
      });
  }, []);

  useEffect(() => {
    loadDashboardData();
    window.addEventListener(DATA_CHANGED_EVENT, loadDashboardData);
    return () =>
      window.removeEventListener(DATA_CHANGED_EVENT, loadDashboardData);
  }, [loadDashboardData]);

  const filteredAlunos = useMemo(() => {
    return alunos.filter((aluno) => {
      const matchesSearch = aluno.name
        .toLowerCase()
        .includes(searchTerm.trim().toLowerCase());
      const matchesStatus =
        statusFilter === "Todos" || aluno.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [alunos, searchTerm, statusFilter]);

  const weekDays = useMemo(() => getCurrentWeekDays(weekOffset), [weekOffset]);
  const todayColIndex = useMemo(
    () => weekDays.findIndex((d) => d.isToday),
    [weekDays]
  );

  const formatBRL = (value: number) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);

  const todayFormatted = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const saldoLiquido = receitaTotal - despesaTotal;
  const activeRate =
    registeredCustomers > 0
      ? Math.round((activeCustomers / registeredCustomers) * 100)
      : 0;

  return (
    <div>
      <ClienteModalForm
        isOpen={clienteCadastroModalIsOpen}
        onClose={() => setClienteCadastroModalIsOpen(false)}
      />

      {editingAlunoId && (
        <ClienteEditarModalForm
          isOpen={true}
          onClose={() => setEditingAlunoId(null)}
          idAluno={editingAlunoId}
        />
      )}

      <Template
        onAbrirModal={() => setClienteCadastroModalIsOpen(true)}
        pagename="Início"
      >
        <div className="flex flex-col gap-5">
          {/* Row 1: Wide Bento Schedule / Members Overview Card (Reference: Planned Absences) */}
          <section
            aria-label="Agenda de treinos e alunos"
            className="fz-card p-5 sm:p-6 overflow-hidden"
          >
            {/* Card Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
              <div>
                <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900">
                  Agenda da Academia
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Frequência semanal e acompanhamento de matrículas ativas
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setWeekOffset((prev) => (prev === 0 ? 1 : 0))}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-slate-200/90 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="capitalize">
                    {weekOffset === 0 ? todayFormatted : "Próxima semana"}
                  </span>
                </button>

                <div className="flex items-center gap-0.5 p-1 bg-slate-100 rounded-full">
                  {(["Todos", "Ativo", "Inativo"] as const).map((status) => {
                    const selected = statusFilter === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={`relative px-3 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          selected
                            ? "text-slate-900"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {selected && (
                          <motion.span
                            layoutId="inicio-status-tab"
                            transition={{
                              type: "spring",
                              stiffness: 520,
                              damping: 38,
                              mass: 0.8,
                            }}
                            className="absolute inset-0 bg-white rounded-full shadow-xs"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{status}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => router.push("/aluno")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-200/90 bg-white hover:border-blue-300 hover:text-[#2563EB] active:scale-[0.97] text-xs font-medium text-slate-700 transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  <span>Ver todos</span>
                </button>
              </div>
            </div>

            {/* Weekly Matrix Grid */}
            <div className="overflow-x-auto pb-1">
              <div className="min-w-[780px]">
                {/* Matrix Header */}
                <div className="grid grid-cols-[220px_1fr] gap-4 items-center pb-3 border-b border-slate-100">
                  <span className="text-xs font-medium text-slate-500 pl-1">
                    Alunos ({filteredAlunos.length})
                  </span>
                  <div className="grid grid-cols-7 gap-2">
                    {weekDays.map((day) => (
                      <div
                        key={day.label + day.dayNumber}
                        className={`py-1.5 px-2 rounded-xl text-center flex flex-col items-center justify-center transition-colors ${
                          day.isToday
                            ? "bg-[#2563EB] text-white shadow-[0_4px_12px_rgba(37,99,235,0.28)]"
                            : "bg-slate-50/80 text-slate-600"
                        }`}
                      >
                        <span
                          className={`text-[11px] font-medium ${
                            day.isToday ? "text-blue-100" : "text-slate-400"
                          }`}
                        >
                          {day.label}
                        </span>
                        <span className="font-mono tabular-nums text-xs font-bold">
                          {day.dayNumber}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Matrix Rows */}
                <div className="relative divide-y divide-slate-100/90 mt-1">
                  {/* Vertical Dashed Today Guide Line */}
                  {todayColIndex >= 0 && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-[236px] right-0 grid grid-cols-7 gap-2 z-0"
                    >
                      {weekDays.map((d, i) => (
                        <div key={i} className="relative h-full">
                          {d.isToday && (
                            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 border-l-2 border-dashed border-[#2563EB]/35" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {loadingAlunos ? (
                    Array.from({ length: 3 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-[220px_1fr] gap-4 items-center py-3.5"
                      >
                        <div className="flex items-center gap-3 pl-1">
                          <div className="w-9 h-9 rounded-full bg-slate-100 animate-pulse shrink-0" />
                          <div className="space-y-1.5 flex-1">
                            <div className="h-3.5 w-28 bg-slate-100 rounded animate-pulse" />
                            <div className="h-3 w-16 bg-slate-100 rounded animate-pulse" />
                          </div>
                        </div>
                        <div className="h-10 bg-slate-100/80 rounded-xl animate-pulse" />
                      </div>
                    ))
                  ) : filteredAlunos.length === 0 ? (
                    <div className="py-10 text-center">
                      <p className="text-sm font-semibold text-slate-800">
                        Nenhum aluno encontrado
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Ajuste os filtros ou cadastre um novo aluno na academia.
                      </p>
                      <button
                        type="button"
                        onClick={() => setClienteCadastroModalIsOpen(true)}
                        className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.97] text-white text-xs font-medium transition-all cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Cadastrar Aluno</span>
                      </button>
                    </div>
                  ) : (
                    filteredAlunos.slice(0, 5).map((aluno, rowIndex) => {
                      const pattern =
                        SCHEDULE_PATTERNS[rowIndex % SCHEDULE_PATTERNS.length];
                      const isInactive = aluno.status !== "Ativo";
                      const barClass = isInactive
                        ? "bg-slate-200/90 text-slate-700"
                        : pattern.colorClass;

                      return (
                        <div
                          key={aluno.id}
                          onClick={() =>
                            user.access === "Total"
                              ? setEditingAlunoId(aluno.id)
                              : router.push("/aluno")
                          }
                          className="group relative z-10 grid grid-cols-[220px_1fr] gap-4 items-center py-3 hover:bg-slate-50/70 rounded-xl transition-colors cursor-pointer"
                        >
                          {/* Student Identity */}
                          <div className="flex items-center gap-3 pl-1 min-w-0">
                            <span
                              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                                AVATAR_TONES[rowIndex % AVATAR_TONES.length]
                              }`}
                            >
                              {getInitials(aluno.name)}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 truncate group-hover:text-[#2563EB] transition-colors">
                                {aluno.name}
                              </p>
                              <p className="text-xs text-slate-500 font-mono tabular-nums truncate">
                                #{aluno.id} · {aluno.status}
                              </p>
                            </div>
                          </div>

                          {/* 7-Day Grid Cells + Floating Plan Block */}
                          <div className="relative grid grid-cols-7 gap-2 h-11 items-center">
                            {weekDays.map((day, colIdx) => (
                              <div
                                key={colIdx}
                                className={`h-10 rounded-xl ${
                                  day.isWeekend
                                    ? "fz-hatched border border-slate-200/50"
                                    : "bg-slate-50/60"
                                }`}
                              />
                            ))}

                            {/* Interactive Schedule Span */}
                            <div
                              style={{
                                gridColumnStart: pattern.startCol + 1,
                                gridColumnEnd:
                                  pattern.startCol + pattern.spanCols + 1,
                              }}
                              className={`absolute inset-y-0.5 left-0 right-0 rounded-xl px-3 flex items-center justify-between gap-2 transition-transform duration-150 group-hover:scale-[1.01] ${barClass}`}
                            >
                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold truncate">
                                <Dumbbell className="w-3.5 h-3.5 shrink-0 opacity-90" />
                                <span className="truncate">
                                  {isInactive
                                    ? "Matrícula Pausada"
                                    : pattern.title}
                                </span>
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${
                                  isInactive
                                    ? "bg-white text-rose-600"
                                    : "bg-white/95 text-slate-800"
                                }`}
                              >
                                {isInactive ? "Inativo" : pattern.tagText}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Row 2: 3-Column Bento Grid (Reference: Future Events / Onboarding / Welcome Panel) */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
            {/* Column 1: Destaques & Financeiro (Reference: Future Events) */}
            <div className="fz-card p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-slate-900">
                  Destaques & Caixa
                </h2>
                <button
                  type="button"
                  onClick={() => router.push("/financeiro")}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-slate-200/80 bg-white hover:border-blue-300 hover:text-[#2563EB] text-xs font-medium text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Ver tudo</span>
                </button>
              </div>

              <div className="flex flex-col gap-3 flex-1">
                {/* Warm Gold Highlight Block */}
                <div className="rounded-[18px] bg-[#FDE047] p-4 text-slate-900 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold leading-snug">
                        {loadingStats
                          ? "Verificando aniversariantes..."
                          : birthdayName
                          ? `Aniversário: ${birthdayName}`
                          : "Fluxo de Mensalidades"}
                      </p>
                      <p className="text-xs text-slate-800/85 mt-0.5">
                        {birthdayName
                          ? "Comemorando aniversário hoje na FitZone"
                          : "Acompanhe recebimentos e cobranças"}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-white/90 text-[11px] font-semibold text-slate-900 shrink-0">
                      Hoje
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-900">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/10">
                      <Cake className="w-3.5 h-3.5" />
                      <span>{birthdayName ? "Parabéns ao aluno" : "Sem aniversários"}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/10 font-mono tabular-nums">
                      {todayFormatted}
                    </span>
                  </div>
                </div>

                {/* Financial Subcard 1 */}
                <button
                  type="button"
                  onClick={() => router.push("/financeiro")}
                  className="text-left fz-subcard p-4 hover:border-blue-200 transition-colors cursor-pointer flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Receita do Mês
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Mensalidades quitadas
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-base font-bold text-emerald-600 shrink-0">
                    {loadingStats ? "..." : formatBRL(receitaTotal)}
                  </span>
                </button>

                {/* Financial Subcard 2 */}
                <button
                  type="button"
                  onClick={() => router.push("/financeiro")}
                  className="text-left fz-subcard p-4 hover:border-blue-200 transition-colors cursor-pointer flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Saldo Líquido
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Receitas menos despesas ({formatBRL(despesaTotal)})
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-base font-bold text-slate-900 shrink-0">
                    {loadingStats
                      ? "..."
                      : user.access === "Total"
                      ? formatBRL(saldoLiquido)
                      : "R$ *****"}
                  </span>
                </button>
              </div>
            </div>

            {/* Column 2: 2x2 Metric Grid (Reference: Onboarding) */}
            <div className="fz-card p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-slate-900">
                  Indicadores da Base
                </h2>
                <button
                  type="button"
                  onClick={() => router.push("/aluno")}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-slate-200/80 bg-white hover:border-blue-300 hover:text-[#2563EB] text-xs font-medium text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Ver todos</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 flex-1">
                <div className="fz-subcard p-4 flex flex-col items-center justify-center text-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-[#2563EB] flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-mono tabular-nums text-2xl font-bold text-slate-900">
                      {loadingStats ? "—" : registeredCustomers}
                    </p>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      Cadastrados
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-200/70 text-[11px] font-medium text-slate-700">
                    Base total
                  </span>
                </div>

                <div className="fz-subcard p-4 flex flex-col items-center justify-center text-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-mono tabular-nums text-2xl font-bold text-slate-900">
                      {loadingStats ? "—" : activeCustomers}
                    </p>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      Alunos Ativos
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100/80 text-[11px] font-mono tabular-nums font-semibold text-emerald-700">
                    {activeRate}% ativos
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => router.push("/financeiro")}
                  className="fz-subcard p-4 flex flex-col items-center justify-center text-center gap-2 hover:border-blue-200 transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                    <ArrowDownRight className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-mono tabular-nums text-base font-bold text-slate-900">
                      {loadingStats
                        ? "—"
                        : user.access === "Total"
                        ? formatBRL(despesaTotal)
                        : "R$ *****"}
                    </p>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      Despesas
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-200/70 text-[11px] font-medium text-slate-700">
                    Ver financeiro
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => router.push("/fichadetreino")}
                  className="fz-subcard p-4 flex flex-col items-center justify-center text-center gap-2 hover:border-blue-200 transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center">
                    <ClipboardList className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-[family-name:var(--font-display)] text-base font-bold text-slate-900">
                      Treinos A/B/C
                    </p>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      Editor pronto
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-200/70 text-[11px] font-medium text-slate-700">
                    Criar ficha
                  </span>
                </button>
              </div>
            </div>

            {/* Column 3: Welcome & Quick Actions Panel (Reference: Right Action Card) */}
            <div className="fz-card p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="flex flex-col items-center text-center pt-2">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#3B82F6] to-[#2563EB] text-white shadow-[0_10px_24px_rgba(37,99,235,0.28)] flex items-center justify-center mb-4">
                  <Dumbbell className="w-6 h-6" />
                </div>
                <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-slate-900">
                  Olá, {user.username || "Administrador"}
                </h2>
                <p className="text-sm text-slate-500 mt-1 text-balance">
                  O que deseja gerenciar hoje na academia?
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setClienteCadastroModalIsOpen(true)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40 active:scale-[0.97] text-xs font-semibold text-slate-700 transition-all cursor-pointer whitespace-nowrap"
                >
                  <UserPlus className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                  <span>Novo Aluno</span>
                </button>

                <button
                  type="button"
                  onClick={() => router.push("/financeiro")}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40 active:scale-[0.97] text-xs font-semibold text-slate-700 transition-all cursor-pointer whitespace-nowrap"
                >
                  <Wallet className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                  <span>Pagamentos</span>
                </button>

                <button
                  type="button"
                  onClick={() => router.push("/fichadetreino")}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40 active:scale-[0.97] text-xs font-semibold text-slate-700 transition-all cursor-pointer whitespace-nowrap"
                >
                  <ClipboardList className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                  <span>Treinos</span>
                </button>
              </div>

              {/* Live Student Filter Box */}
              <div className="fz-subcard p-3.5 flex flex-col gap-2.5">
                <label
                  htmlFor="quick-student-filter"
                  className="text-xs font-medium text-slate-500 flex items-center justify-between"
                >
                  <span>Filtrar agenda por aluno</span>
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm("")}
                      className="inline-flex items-center gap-1 text-[#2563EB] hover:underline cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                      <span>Limpar</span>
                    </button>
                  )}
                </label>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="quick-student-filter"
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Digite o nome do aluno..."
                      className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200/90 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] transition-colors"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => router.push("/aluno")}
                    className="px-3 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.97] text-white text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Lista
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </Template>
    </div>
  );
}