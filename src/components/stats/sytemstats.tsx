'use client'

import api from "@/services/api";
import { useCallback, useEffect, useState } from "react";
import { DATA_CHANGED_EVENT } from "@/components/fitzone/motionProvider";
import { UserCheck, Users } from "lucide-react";

export const StatusCustomers = () => {
  const [activeCustomers, setActiveCustomers] = useState(0);
  const [registeredCustomers, setRegisteredCustomers] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(() => {
    Promise.allSettled([
      api.get("/customer/activecustomers"),
      api.get("/customer/registeredcustomers"),
    ])
      .then(([activeRes, registeredRes]) => {
        if (activeRes.status === "fulfilled") {
          setActiveCustomers(activeRes.value.data?.ativos ?? 0);
        }
        if (registeredRes.status === "fulfilled") {
          setRegisteredCustomers(registeredRes.value.data?.registrados ?? 0);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadStats();
    window.addEventListener(DATA_CHANGED_EVENT, loadStats);
    return () => window.removeEventListener(DATA_CHANGED_EVENT, loadStats);
  }, [loadStats]);

  const activeRate =
    registeredCustomers > 0
      ? Math.round((activeCustomers / registeredCustomers) * 100)
      : 0;

  return (
    <>
      <div className="fz-card p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500">
            Alunos Cadastrados
          </span>
          <div className="w-8 h-8 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
        </div>
        {loading ? (
          <div className="h-8 w-20 bg-slate-100 rounded-lg animate-pulse" />
        ) : (
          <div>
            <p className="font-mono tabular-nums text-2xl font-bold text-slate-900">
              {registeredCustomers}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Total de matrículas no sistema
            </p>
          </div>
        )}
      </div>

      <div className="fz-card p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500">
            Alunos Ativos
          </span>
          <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <UserCheck className="w-4 h-4" />
          </div>
        </div>
        {loading ? (
          <div className="h-8 w-20 bg-slate-100 rounded-lg animate-pulse" />
        ) : (
          <div>
            <p className="font-mono tabular-nums text-2xl font-bold text-slate-900">
              {activeCustomers}
            </p>
            <p className="text-xs text-emerald-600 font-semibold mt-1 font-mono tabular-nums">
              {activeRate}% ativos da base
            </p>
          </div>
        )}
      </div>
    </>
  );
};