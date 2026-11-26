'use client'

import Image from "next/image";
import { LoginForm } from "@/components";
import studioHero from "@/assets/images/fitzone_studio_hero_1795718239260.jpg";

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-[#EEF1F6] text-slate-900">
      {/* Editorial Brand Panel */}
      <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-10 xl:p-12 overflow-hidden bg-slate-950">
        <Image
          src={studioHero}
          alt="Interior arquitetônico do estúdio de treinamento FitZone"
          fill
          priority
          referrerPolicy="no-referrer"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-blue-950/30"
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 flex items-center justify-center shrink-0">
            <img
              src="/images/Logo-image.svg"
              alt="Logo FitZone"
              referrerPolicy="no-referrer"
              className="w-6 h-6 object-contain shrink-0"
            />
          </div>
          <span className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            FitZone
          </span>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="font-[family-name:var(--font-display)] text-3xl xl:text-4xl font-bold tracking-tight text-white leading-tight text-balance">
            Gestão completa para sua academia.
          </h2>
          <p className="text-sm text-slate-200/90 mt-3 leading-relaxed">
            Controle matrículas, mensalidades, despesas operacionais e fichas de treino em um único painel.
          </p>
          <div className="mt-6 flex items-center gap-2.5 text-xs text-slate-300/85">
            <span>Alunos</span>
            <span aria-hidden="true">·</span>
            <span>Financeiro</span>
            <span aria-hidden="true">·</span>
            <span>Fichas de Treino</span>
          </div>
        </div>
      </div>

      {/* Auth Form Panel */}
      <main className="lg:col-span-6 flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16 min-h-screen">
        <div className="my-auto py-8">
          <LoginForm />
        </div>

        <footer className="text-center text-xs text-slate-400">
          FitZone · Sistema de Gestão de Academia
        </footer>
      </main>
    </div>
  );
}