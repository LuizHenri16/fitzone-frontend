'use client'

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { logoutUser } from "@/services/auth/authService";
import { AnimatePresence, motion } from "motion/react";
import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";

interface SidebarProps {
  onAbrirModal?: () => void;
}

interface User {
  id: number;
  username: string;
  access: string;
}

export const Sidebar: React.FC<SidebarProps> = () => {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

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

  const handleLogout = () => {
    logoutUser();
    router.push("/login");
  };

  const navigate = (href: string) => {
    setIsOpen(false);
    router.push(href);
  };

  const navItems = [
    {
      label: "Início",
      description: "Visão geral e agenda",
      href: "/inicio",
      icon: LayoutDashboard,
    },
    {
      label: "Lista de Alunos",
      description: "Matrículas e planos",
      href: "/aluno",
      icon: Users,
    },
    {
      label: "Financeiro",
      description: "Mensalidades e caixa",
      href: "/financeiro",
      icon: Wallet,
    },
    {
      label: "Ficha de Treino",
      description: "Treinos e exercícios",
      href: "/fichadetreino",
      icon: ClipboardList,
    },
    ...(user.access === "Total"
      ? [
          {
            label: "Administrador",
            description: "Operadores e permissões",
            href: "/administrador",
            icon: ShieldCheck,
          },
        ]
      : []),
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <>
      {/* Desktop Slim Icon Rail (Reference Design System) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[76px] lg:shrink-0 bg-white/90 backdrop-blur-xs border-r border-slate-200/80 min-h-screen py-5 items-center justify-between sticky top-0 h-screen z-30 print:hidden">
        <div className="flex flex-col items-center gap-7 w-full">
          <button
            type="button"
            onClick={() => navigate("/inicio")}
            aria-label="FitZone — Ir para o início"
            className="group relative w-11 h-11 rounded-2xl bg-[#EEF1F6]/70 border border-slate-200/70 flex items-center justify-center hover:border-blue-200 hover:bg-blue-50/60 active:scale-[0.96] transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <img
              src="/images/Logo-image.svg"
              alt="Logo FitZone"
              referrerPolicy="no-referrer"
              className="w-6 h-6 object-contain shrink-0"
            />
            <span
              role="tooltip"
              className="pointer-events-none opacity-0 -translate-x-1.5 scale-95 group-hover:opacity-100 group-hover:translate-x-0 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:scale-100 transition-all duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] absolute left-full ml-3.5 top-1/2 -translate-y-1/2 px-3 py-2 rounded-xl bg-slate-900/95 backdrop-blur-xs border border-slate-800/90 text-left whitespace-nowrap shadow-[0_12px_28px_rgba(15,23,42,0.22)] z-50 flex flex-col"
            >
              <span
                aria-hidden="true"
                className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-slate-900/95 border-l border-b border-slate-800/90"
              />
              <span className="text-xs font-semibold leading-tight tracking-[-0.01em] text-white">
                FitZone
              </span>
              <span className="text-[11px] font-normal leading-tight text-slate-300 mt-0.5">
                Voltar para o início
              </span>
            </span>
          </button>

          <nav
            aria-label="Navegação lateral"
            className="flex flex-col items-center gap-2.5 w-full px-3"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => navigate(item.href)}
                  aria-label={`${item.label} — ${item.description}`}
                  aria-current={active ? "page" : undefined}
                  className={`group relative w-11 h-11 rounded-full flex items-center justify-center transition-colors duration-150 cursor-pointer active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                    active
                      ? "text-[#2563EB]"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/80"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-rail-active"
                      transition={{
                        type: "spring",
                        stiffness: 520,
                        damping: 38,
                        mass: 0.8,
                      }}
                      className="absolute inset-0 rounded-full bg-white border border-slate-200/90 shadow-[0_3px_12px_rgba(15,23,42,0.08)]"
                      aria-hidden="true"
                    />
                  )}
                  <Icon className="relative z-10 w-[18px] h-[18px] shrink-0" />
                  <span
                    role="tooltip"
                    className="pointer-events-none opacity-0 -translate-x-1.5 scale-95 group-hover:opacity-100 group-hover:translate-x-0 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:scale-100 transition-all duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] absolute left-full ml-3.5 top-1/2 -translate-y-1/2 px-3 py-2 rounded-xl bg-slate-900/95 backdrop-blur-xs border border-slate-800/90 text-left whitespace-nowrap shadow-[0_12px_28px_rgba(15,23,42,0.22)] z-50 flex flex-col"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-slate-900/95 border-l border-b border-slate-800/90"
                    />
                    <span
                      className={`text-xs font-semibold leading-tight tracking-[-0.01em] ${
                        active ? "text-blue-300" : "text-white"
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="text-[11px] font-normal leading-tight text-slate-300 mt-0.5">
                      {item.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col items-center gap-2 w-full px-3">
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sair — Trocar operador"
            className="group relative w-11 h-11 rounded-full flex items-center justify-center text-slate-500 hover:text-rose-600 hover:bg-rose-50 active:scale-[0.95] transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
          >
            <LogOut className="w-[18px] h-[18px] shrink-0" />
            <span
              role="tooltip"
              className="pointer-events-none opacity-0 -translate-x-1.5 scale-95 group-hover:opacity-100 group-hover:translate-x-0 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:scale-100 transition-all duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] absolute left-full ml-3.5 top-1/2 -translate-y-1/2 px-3 py-2 rounded-xl bg-slate-900/95 backdrop-blur-xs border border-slate-800/90 text-left whitespace-nowrap shadow-[0_12px_28px_rgba(15,23,42,0.22)] z-50 flex flex-col"
            >
              <span
                aria-hidden="true"
                className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-slate-900/95 border-l border-b border-slate-800/90"
              />
              <span className="text-xs font-semibold leading-tight tracking-[-0.01em] text-rose-300">
                Sair do sistema
              </span>
              <span className="text-[11px] font-normal leading-tight text-slate-300 mt-0.5">
                Trocar operador
              </span>
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Header */}
      <div className="lg:hidden w-full bg-white/95 backdrop-blur-xs border-b border-slate-200/80 px-4 h-14 flex items-center justify-between sticky top-0 z-40 print:hidden">
        <button
          type="button"
          onClick={() => navigate("/inicio")}
          className="flex items-center gap-2.5 cursor-pointer active:scale-[0.97] transition-transform"
        >
          <img
            src="/images/Logo-image.svg"
            alt="Logo FitZone"
            referrerPolicy="no-referrer"
            className="w-7 h-7 object-contain shrink-0"
          />
          <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            FitZone
          </span>
        </button>

        <button
          type="button"
          aria-label="Abrir menu"
          onClick={() => setIsOpen(true)}
          className="p-2 rounded-full border border-slate-200/80 bg-slate-50 text-slate-700 hover:bg-slate-100 active:scale-[0.95] transition-all cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-xs flex"
            >
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                className="w-72 max-w-[85vw] bg-white h-full p-5 flex flex-col justify-between shadow-xl border-r border-slate-200"
              >
                <div className="flex flex-col gap-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img
                        src="/images/Logo-image.svg"
                        alt="Logo FitZone"
                        referrerPolicy="no-referrer"
                        className="w-7 h-7 object-contain shrink-0"
                      />
                      <span className="font-[family-name:var(--font-display)] text-lg font-bold text-slate-900">
                        FitZone
                      </span>
                    </div>
                    <button
                      type="button"
                      aria-label="Fechar menu"
                      onClick={() => setIsOpen(false)}
                      className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900 active:scale-[0.95] transition-all cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <nav aria-label="Menu móvel" className="flex flex-col gap-1.5">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.href);
                      return (
                        <button
                          key={item.href}
                          type="button"
                          onClick={() => navigate(item.href)}
                          className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98] ${
                            active
                              ? "text-[#2563EB] bg-blue-50/80 font-semibold"
                              : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <div className="pt-4 border-t border-slate-200 flex flex-col gap-3">
                  <div className="px-2">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {user.username || "Administrador"}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      Acesso {user.access || "Total"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 active:scale-[0.97] transition-all cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>Sair</span>
                  </button>
                </div>
              </motion.div>
              <div className="flex-1" onClick={() => setIsOpen(false)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};
