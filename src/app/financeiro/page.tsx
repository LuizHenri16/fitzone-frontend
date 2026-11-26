'use client'

import {
  ClienteModalForm,
  DespesaModalForm,
  PagamentoModalForm,
  TableDespesas,
  TablePagamentos,
  Template,
  FinanceBoxes,
} from "@/components";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Plus } from "lucide-react";

interface User {
  id: number;
  username: string;
  access: string;
}

export default function FinanceiroPage() {
  const router = useRouter();
  const [pagamentoCadastroModalIsOpen, setPagamentoCadastroModalIsOpen] =
    useState(false);
  const [despesaCadastroModalIsOpen, setDespesaCadastroModalIsOpen] =
    useState(false);
  const [clienteCadastroModalIsOpen, setClienteCadastroModalIsOpen] =
    useState(false);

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

  return (
    <div>
      <ClienteModalForm
        isOpen={clienteCadastroModalIsOpen}
        onClose={() => setClienteCadastroModalIsOpen(false)}
      />
      <PagamentoModalForm
        isOpen={pagamentoCadastroModalIsOpen}
        onClose={() => setPagamentoCadastroModalIsOpen(false)}
      />
      <DespesaModalForm
        isOpen={despesaCadastroModalIsOpen}
        onClose={() => setDespesaCadastroModalIsOpen(false)}
      />

      <Template
        pagename="Financeiro"
        onAbrirModal={() => setClienteCadastroModalIsOpen(true)}
      >
        <div className="flex flex-col gap-6">
          {/* Header */}
          <div className="fz-card px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-slate-900">
                Controle Financeiro
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Acompanhe receitas de mensalidades, despesas operacionais e o saldo do mês.
              </p>
            </div>

            <button
              type="button"
              onClick={() => router.push("/inicio")}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-200/90 bg-white hover:bg-slate-50 active:scale-[0.97] text-slate-700 text-xs sm:text-sm font-medium transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Voltar</span>
            </button>
          </div>

          {/* KPI Summary */}
          <section aria-label="Resumo financeiro">
            <FinanceBoxes />
          </section>

          {/* Payments */}
          <section className="flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-slate-900">
                  Pagamentos
                </h2>
                <p className="text-xs text-slate-500">
                  Histórico de mensalidades quitadas pelos alunos
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPagamentoCadastroModalIsOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.97] text-white text-xs sm:text-sm font-medium shadow-[0_4px_12px_rgba(37,99,235,0.22)] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Cadastrar Pagamento</span>
              </button>
            </div>

            <TablePagamentos />
          </section>

          {/* Expenses */}
          {user.access === "Total" && (
            <section className="flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-slate-900">
                    Despesas
                  </h2>
                  <p className="text-xs text-slate-500">
                    Lançamentos de custos e manutenção da academia
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setDespesaCadastroModalIsOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 active:scale-[0.97] text-rose-700 text-xs sm:text-sm font-medium transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>Cadastrar Despesa</span>
                </button>
              </div>

              <TableDespesas />
            </section>
          )}
        </div>
      </Template>
    </div>
  );
}