'use client'

import api from "@/services/api";
import { useCallback, useEffect, useState } from "react";
import { DATA_CHANGED_EVENT } from "@/components/fitzone/motionProvider";
import { ArrowDownRight, ArrowUpRight, Wallet } from "lucide-react";

interface User {
  id: number;
  username: string;
  access: string;
}

export const FinanceBoxes = () => {
  const [totalMes, setTotalMes] = useState(0);
  const [despesas30Dias, setDespesas30Dias] = useState(0);
  const [pagamentos30Dias, setPagamentos30Dias] = useState(0);
  const [loading, setLoading] = useState(true);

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

  const fetchTotals = useCallback(() => {
    Promise.allSettled([
      api.get("finance/payment/total"),
      api.get("finance/expense/total"),
    ])
      .then(([pagRes, despRes]) => {
        if (pagRes.status === "fulfilled" && pagRes.value.status === 200) {
          setPagamentos30Dias(Number(pagRes.value.data?.valor ?? 0));
        }
        if (despRes.status === "fulfilled" && despRes.value.status === 200) {
          setDespesas30Dias(Number(despRes.value.data?.valor ?? 0));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchTotals();
    window.addEventListener(DATA_CHANGED_EVENT, fetchTotals);
    return () => window.removeEventListener(DATA_CHANGED_EVENT, fetchTotals);
  }, [fetchTotals]);

  useEffect(() => {
    setTotalMes(pagamentos30Dias - despesas30Dias);
  }, [pagamentos30Dias, despesas30Dias]);

  const formatBRL = (value: number) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="fz-card p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500">
            Total do Mês
          </span>
          <div className="w-9 h-9 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
            <Wallet className="w-4 h-4" />
          </div>
        </div>
        {loading ? (
          <div className="h-8 w-28 bg-slate-100 rounded-lg animate-pulse" />
        ) : (
          <div>
            <p className="font-mono tabular-nums text-2xl font-bold text-slate-900">
              {user.access === "Total" ? formatBRL(totalMes) : "R$ *****"}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Resultado líquido do período
            </p>
          </div>
        )}
      </div>

      <div className="fz-card p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500">
            Total de Receita
          </span>
          <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>
        {loading ? (
          <div className="h-8 w-28 bg-slate-100 rounded-lg animate-pulse" />
        ) : (
          <div>
            <p className="font-mono tabular-nums text-2xl font-bold text-emerald-600">
              {formatBRL(pagamentos30Dias)}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Mensalidades recebidas
            </p>
          </div>
        )}
      </div>

      <div className="fz-card p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500">Despesas</span>
          <div className="w-9 h-9 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <ArrowDownRight className="w-4 h-4" />
          </div>
        </div>
        {loading ? (
          <div className="h-8 w-28 bg-slate-100 rounded-lg animate-pulse" />
        ) : (
          <div>
            <p className="font-mono tabular-nums text-2xl font-bold text-rose-600">
              {user.access === "Total" ? formatBRL(despesas30Dias) : "R$ *****"}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {user.access === "Total"
                ? "Custos operacionais lançados"
                : "Visível apenas para acesso total"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
