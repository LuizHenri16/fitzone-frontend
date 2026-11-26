'use client'

import api from "@/services/api";
import React, { useCallback, useEffect, useState } from "react";
import { DATA_CHANGED_EVENT } from "@/components/fitzone/motionProvider";
import { Cake } from "lucide-react";

interface BirthdayPersonName {
  name: string;
}

export const BirthdayStatus = () => {
  const [birthday, setBirthday] = useState<BirthdayPersonName[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBirthday = useCallback(() => {
    api
      .get("/customer/birthday")
      .then((response) => {
        if (response.status === 200 && response.data?.name) {
          setBirthday([response.data]);
        } else {
          setBirthday([]);
        }
      })
      .catch(() => {
        setBirthday([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadBirthday();
    window.addEventListener(DATA_CHANGED_EVENT, loadBirthday);
    return () => window.removeEventListener(DATA_CHANGED_EVENT, loadBirthday);
  }, [loadBirthday]);

  return (
    <div className="fz-card p-5 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-500">
          Aniversariante do Dia
        </span>
        <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
          <Cake className="w-4 h-4" />
        </div>
      </div>

      {loading ? (
        <div className="h-7 w-36 bg-slate-100 rounded-lg animate-pulse" />
      ) : birthday.length === 0 ? (
        <div>
          <p className="font-[family-name:var(--font-display)] text-lg font-bold text-slate-900">
            Nenhum hoje
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Sem aniversários registrados na data atual
          </p>
        </div>
      ) : (
        <div>
          {birthday.map((person, index) => (
            <p
              key={index}
              className="font-[family-name:var(--font-display)] text-xl font-bold text-slate-900 truncate"
            >
              {person.name}
            </p>
          ))}
          <p className="text-xs text-amber-700 font-semibold mt-1">
            Comemorando aniversário hoje
          </p>
        </div>
      )}
    </div>
  );
};