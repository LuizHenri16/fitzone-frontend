'use client'

import { Sidebar } from "@/components";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import api from "@/services/api";
import { DATA_CHANGED_EVENT } from "@/components/fitzone/motionProvider";
import {
  ArrowRight,
  ClipboardList,
  LayoutDashboard,
  Plus,
  Search,
  ShieldCheck,
  User as UserIcon,
  Users,
  Wallet,
  X,
} from "lucide-react";

interface TemplateProps {
  children?: React.ReactNode;
  pagename?: string;
  onAbrirModal?: () => void;
}

interface User {
  id: number;
  username: string;
  access: string;
}

interface AlunoMini {
  id: string;
  name: string;
  status: string;
}

const AVATAR_TONES = [
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-800",
  "bg-violet-100 text-violet-700",
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const Template: React.FC<TemplateProps> = ({
  children,
  pagename,
  onAbrirModal,
}) => {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [alunos, setAlunos] = useState<AlunoMini[]>([]);
  const [totalAlunos, setTotalAlunos] = useState(0);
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

  const loadHeaderSummary = useCallback(() => {
    api
      .get("/customer", { params: { page: 0, size: 12 } })
      .then((res) => {
        setAlunos(res.data?.content ?? []);
        setTotalAlunos(res.data?.totalElements ?? (res.data?.content?.length ?? 0));
      })
      .catch(() => {
        setAlunos([]);
      });
  }, []);

  useEffect(() => {
    loadHeaderSummary();
    window.addEventListener(DATA_CHANGED_EVENT, loadHeaderSummary);
    return () => window.removeEventListener(DATA_CHANGED_EVENT, loadHeaderSummary);
  }, [loadHeaderSummary]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const topTabs = useMemo(
    () => [
      { label: "Início", href: "/inicio", icon: LayoutDashboard },
      { label: "Alunos", href: "/aluno", icon: Users },
      { label: "Financeiro", href: "/financeiro", icon: Wallet },
      { label: "Treinos", href: "/fichadetreino", icon: ClipboardList },
      ...(user.access === "Total"
        ? [{ label: "Admin", href: "/administrador", icon: ShieldCheck }]
        : []),
    ],
    [user.access]
  );

  const searchResults = useMemo(() => {
    const term = query.trim().toLowerCase();
    const matchedPages = topTabs.filter(
      (tab) => !term || tab.label.toLowerCase().includes(term)
    );
    const matchedAlunos = alunos
      .filter(
        (a) =>
          !term ||
          a.name.toLowerCase().includes(term) ||
          String(a.id).includes(term)
      )
      .slice(0, 8);
    return { matchedPages, matchedAlunos };
  }, [query, topTabs, alunos]);

  const avatarAlunos = alunos.slice(0, 3);
  const extraCount = Math.max(0, totalAlunos - avatarAlunos.length);

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#EEF1F6] text-slate-900">
      <Sidebar onAbrirModal={onAbrirModal} />

      <main className="flex-1 min-w-0 flex flex-col">
        {/* Top Contextual Utility Header */}
        <header className="px-4 sm:px-6 lg:px-8 pt-4 pb-2 flex items-center justify-between gap-4 shrink-0 print:hidden">
          {/* Left Zone: Contextual Breadcrumb + Quick Search Trigger */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-2 text-sm text-slate-500 min-w-0">
              <span className="font-medium text-slate-500 whitespace-nowrap shrink-0">
                FitZone
              </span>
              <span aria-hidden="true">/</span>
              <span className="font-[family-name:var(--font-display)] font-semibold text-slate-900 truncate">
                {pagename || "Início"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Pesquisar alunos ou páginas"
              title="Pesquisar (Ctrl+K)"
              className="inline-flex items-center gap-2 h-9 px-3 sm:px-3.5 rounded-full bg-white border border-slate-200/85 shadow-[0_1px_6px_rgba(15,23,42,0.04)] text-xs text-slate-500 hover:text-[#2563EB] hover:border-blue-200 active:scale-[0.97] transition-all cursor-pointer shrink-0"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline whitespace-nowrap">Buscar...</span>
            </button>
          </div>

          {/* Right Zone: Member Stack + Primary Action + Operator */}
          <div className="flex items-center gap-3 shrink-0">
            {avatarAlunos.length > 0 && (
              <button
                type="button"
                onClick={() => router.push("/aluno")}
                title="Ver lista de alunos"
                className="hidden xl:flex items-center -space-x-2 hover:opacity-90 transition-opacity cursor-pointer"
              >
                {avatarAlunos.map((aluno, idx) => (
                  <span
                    key={aluno.id}
                    className={`w-8 h-8 rounded-full border-2 border-[#EEF1F6] flex items-center justify-center text-[11px] font-bold ${
                      AVATAR_TONES[idx % AVATAR_TONES.length]
                    }`}
                  >
                    {getInitials(aluno.name)}
                  </span>
                ))}
                {extraCount > 0 && (
                  <span className="w-8 h-8 rounded-full border-2 border-[#EEF1F6] bg-white text-slate-700 font-mono tabular-nums text-[11px] font-semibold flex items-center justify-center">
                    {extraCount}+
                  </span>
                )}
              </button>
            )}

            {onAbrirModal && (
              <button
                type="button"
                onClick={onAbrirModal}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200/90 hover:border-blue-300 hover:bg-blue-50/40 shadow-[0_2px_8px_rgba(15,23,42,0.04)] active:scale-[0.97] text-slate-900 text-xs sm:text-sm font-medium transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <Plus className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>Cadastrar Aluno</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => router.push("/login")}
              title={`Operador: ${user.username} (${user.access})`}
              aria-label={`Operador ${user.username}, acessar tela de login`}
              className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-semibold shadow-xs hover:bg-[#2563EB] active:scale-[0.95] transition-all cursor-pointer shrink-0"
            >
              {user.username ? (
                getInitials(user.username)
              ) : (
                <UserIcon className="w-4 h-4" />
              )}
            </button>
          </div>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:py-5"
        >
          {children}
        </motion.div>
      </main>

      {/* Quick Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-900/35 backdrop-blur-xs print:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Busca rápida"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -4 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-white border border-slate-200 rounded-[24px] shadow-2xl overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3.5">
                <Search className="w-5 h-5 text-[#2563EB] shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar aluno ou seção do sistema..."
                  className="flex-1 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Fechar busca"
                  className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 max-h-[28rem] overflow-y-auto flex flex-col gap-4">
                {searchResults.matchedPages.length > 0 && (
                  <div>
                    <p className="px-2 pb-1 text-[11px] font-semibold text-slate-400">
                      Navegação
                    </p>
                    <div className="flex flex-col gap-0.5">
                      {searchResults.matchedPages.map((page) => {
                        const Icon = page.icon;
                        return (
                          <button
                            key={page.href}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              setQuery("");
                              router.push(page.href);
                            }}
                            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm text-slate-700 hover:bg-slate-100/80 hover:text-slate-900 transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-3">
                              <Icon className="w-4 h-4 text-[#2563EB]" />
                              <span>{page.label}</span>
                            </span>
                            <ArrowRight className="w-4 h-4 text-slate-400" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <p className="px-2 pb-1.5 text-xs font-semibold text-slate-400">
                    Alunos
                  </p>
                  {searchResults.matchedAlunos.length === 0 ? (
                    <p className="px-3.5 py-2.5 text-xs text-slate-400">
                      Nenhum aluno correspondente encontrado.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-1">
                      {searchResults.matchedAlunos.map((aluno) => (
                        <button
                          key={aluno.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            setQuery("");
                            router.push("/aluno");
                          }}
                          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm text-slate-700 hover:bg-slate-100/80 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-3">
                            <span className="w-7 h-7 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold flex items-center justify-center">
                              {getInitials(aluno.name)}
                            </span>
                            <span className="font-medium text-slate-900">
                              {aluno.name}
                            </span>
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              aluno.status === "Ativo"
                                ? "text-emerald-600"
                                : "text-rose-600"
                            }`}
                          >
                            {aluno.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};