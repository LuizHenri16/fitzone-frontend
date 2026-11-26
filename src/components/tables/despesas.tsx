'use client'

import { useState, useEffect, useCallback } from "react";
import api from "@/services/api";
import {
  DATA_CHANGED_EVENT,
  useToast,
} from "@/components/fitzone/motionProvider";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Despesa {
  id: string;
  description: string;
  value: number;
  date: string;
}

interface PageableInfo {
  pageNumber: number;
  pageSize: number;
}

interface DespesasPage {
  content: Despesa[];
  pageable: PageableInfo;
  last: boolean;
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  first: boolean;
  numberOfElements: number;
}

const initialPageData: DespesasPage = {
  content: [],
  pageable: { pageNumber: 0, pageSize: 10 },
  last: true,
  totalPages: 0,
  totalElements: 0,
  size: 10,
  number: 0,
  first: true,
  numberOfElements: 0,
};

export const TableDespesas: React.FC = () => {
  const { showToast } = useToast();
  const [loadingTable, setLoadingTable] = useState(true);
  const [pageData, setPageData] = useState<DespesasPage>(initialPageData);
  const [currentPage, setCurrentPage] = useState(0);

  const fetchDespesas = useCallback(
    async (page: number) => {
      const pageSize = 10;
      try {
        const response = await api.get("/finance/expense", {
          params: { page, size: pageSize },
        });

        const backendData: DespesasPage = response.data;
        setPageData(backendData);
        setCurrentPage(backendData.number);
      } catch {
        showToast({
          title: "Erro ao carregar despesas",
          description: "Não foi possível obter a lista de despesas.",
          variant: "error",
        });
      } finally {
        setLoadingTable(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    fetchDespesas(0);
  }, [fetchDespesas]);

  useEffect(() => {
    const onDataChanged = () => fetchDespesas(currentPage);
    window.addEventListener(DATA_CHANGED_EVENT, onDataChanged);
    return () => window.removeEventListener(DATA_CHANGED_EVENT, onDataChanged);
  }, [fetchDespesas, currentPage]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < pageData.totalPages) {
      setLoadingTable(true);
      fetchDespesas(newPage);
    }
  };

  const despesas = pageData.content;
  const startItem =
    pageData.totalElements === 0 ? 0 : pageData.number * pageData.size + 1;
  const endItem = pageData.number * pageData.size + pageData.numberOfElements;

  return (
    <div className="fz-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-xs font-semibold text-slate-500">
              <th scope="col" className="py-3.5 px-6 w-20">
                ID
              </th>
              <th scope="col" className="py-3.5 px-6">
                Descrição
              </th>
              <th scope="col" className="py-3.5 px-6">
                Data
              </th>
              <th scope="col" className="py-3.5 px-6 text-right">
                Valor
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-sm">
            {loadingTable ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <tr key={idx}>
                  <td className="py-3.5 px-6">
                    <div className="h-4 w-8 bg-slate-100 rounded animate-pulse" />
                  </td>
                  <td className="py-3.5 px-6">
                    <div className="h-4 w-48 bg-slate-100 rounded animate-pulse" />
                  </td>
                  <td className="py-3.5 px-6">
                    <div className="h-4 w-24 bg-slate-100 rounded animate-pulse" />
                  </td>
                  <td className="py-3.5 px-6">
                    <div className="h-4 w-20 bg-slate-100 rounded animate-pulse ml-auto" />
                  </td>
                </tr>
              ))
            ) : despesas.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-12 px-6 text-center">
                  <p className="text-sm font-semibold text-slate-700">
                    Nenhuma despesa registrada
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    As despesas lançadas aparecerão nesta tabela.
                  </p>
                </td>
              </tr>
            ) : (
              despesas.map((despesa) => (
                <tr
                  key={despesa.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3.5 px-6 font-mono tabular-nums text-xs text-slate-500">
                    #{despesa.id}
                  </td>
                  <td className="py-3.5 px-6 font-medium text-slate-900">
                    {despesa.description}
                  </td>
                  <td className="py-3.5 px-6 font-mono tabular-nums text-xs text-slate-600">
                    {new Date(despesa.date + "T12:00:00").toLocaleDateString(
                      "pt-BR",
                      {
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                      }
                    )}
                  </td>
                  <td className="py-3.5 px-6 font-mono tabular-nums font-semibold text-rose-600 text-right">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(despesa.value)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-xs text-slate-500 font-mono tabular-nums">
          Mostrando {startItem}–{endItem} de {pageData.totalElements} despesas
        </span>

        {pageData.totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={pageData.first || loadingTable}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Anterior</span>
            </button>

            <span className="px-3 py-1.5 text-xs font-mono tabular-nums font-medium text-slate-700">
              {pageData.number + 1} / {pageData.totalPages}
            </span>

            <button
              type="button"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={pageData.last || loadingTable}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <span>Próximo</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};