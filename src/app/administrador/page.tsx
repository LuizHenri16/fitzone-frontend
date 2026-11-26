'use client'

import {
  ClienteModalForm,
  TableUsuarios,
  Template,
  UsuarioModalForm,
} from "@/components";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, UserPlus } from "lucide-react";

export default function AdministradorPage() {
  const router = useRouter();
  const [usuarioCadastroModalIsOpen, setUsuarioCadastroModalIsOpen] =
    useState(false);
  const [clienteCadastroModalIsOpen, setClienteCadastroModalIsOpen] =
    useState(false);

  return (
    <div>
      <UsuarioModalForm
        isOpen={usuarioCadastroModalIsOpen}
        onClose={() => setUsuarioCadastroModalIsOpen(false)}
      />
      <ClienteModalForm
        isOpen={clienteCadastroModalIsOpen}
        onClose={() => setClienteCadastroModalIsOpen(false)}
      />

      <Template
        pagename="Administrador"
        onAbrirModal={() => setClienteCadastroModalIsOpen(true)}
      >
        <div className="flex flex-col gap-5">
          <div className="fz-card px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-slate-900">
                Administração de Usuários
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Gerencie contas de operadores e permissões de acesso do sistema.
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
                onClick={() => setUsuarioCadastroModalIsOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.97] text-white text-xs sm:text-sm font-medium shadow-[0_4px_12px_rgba(37,99,235,0.22)] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
              >
                <UserPlus className="w-4 h-4 shrink-0" />
                <span>Cadastrar Usuário</span>
              </button>
            </div>
          </div>

          <TableUsuarios />
        </div>
      </Template>
    </div>
  );
}