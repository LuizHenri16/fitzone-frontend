'use client'

import { useState, useEffect, useCallback } from "react";
import api from "@/services/api";
import { DATA_CHANGED_EVENT } from "@/components/fitzone/motionProvider";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Pagamento {
  id: number;
  lastPayment: string;
  customer: {
    name: string;
    email: string;
    license: {
      license: string;
      price: number;
      id: number;
    };
  };
}

interface PageableInfo {
  pageNumber: number;
  pageSize: number;
}

interface PagamentosPage {
  content: Pagamento[];
  pageable: PageableInfo;
  last: boolean;
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  first: boolean;
  numberOfElements: number;
}

const initialPageData: PagamentosPage = {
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

export const TablePagamentos: React.FC = () => {
  const [loadingTable, setLoadingTable] = useState(true);
  const [pageData, setPageData] = useState<PagamentosPage>(initialPageData);
  const [currentPage, setCurrentPage] = useState(0);

  const fetchPagamentos = useCallback(async (page: number) => {
    const pageSize = 10;
    try {
      const response = await api.get("/finance/payment", {
        params: { page, size: pageSize },
      });

      const backendData: PagamentosPage = response.data;
      setPageData(backendData);
      setCurrentPage(backendData.number);
    } catch {
      setPageData(initialPageData);
    } finally {
      setLoadingTable(false);
    }
  }, []);

  useEffect(() => {
    fetchPagamentos(0);
  }, [fetchPagamentos]);

  useEffect(() => {
    const onDataChanged = () => fetchPagamentos(currentPage);
    window.addEventListener(DATA_CHANGED_EVENT, onDataChanged);
    return () => window.removeEventListener(DATA_CHANGED_EVENT, onDataChanged);
  }, [fetchPagamentos, currentPage]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < pageData.totalPages) {
      setLoadingTable(true);
      fetchPagamentos(newPage);
    }
  };

  const pagamentos = pageData.content;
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
                Aluno
              </th>
              <th scope="col" className="py-3.5 px-6">
                Email Pagador
              </th>
              <th scope="col" className="py-3.5 px-6">
                Último Pagamento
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
                    <div className="h-4 w-36 bg-slate-100 rounded animate-pulse" />
                  </td>
                  <td className="py-3.5 px-6">
                    <div className="h-4 w-44 bg-slate-100 rounded animate-pulse" />
                  </td>
                  <td className="py-3.5 px-6">
                    <div className="h-4 w-24 bg-slate-100 rounded animate-pulse" />
                  </td>
                  <td className="py-3.5 px-6">
                    <div className="h-4 w-20 bg-slate-100 rounded animate-pulse ml-auto" />
                  </td>
                </tr>
              ))
            ) : pagamentos.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 px-6 text-center">
                  <p className="text-sm font-semibold text-slate-700">
                    Nenhum pagamento registrado
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Os pagamentos de mensalidades aparecerão aqui.
                  </p>
                </td>
              </tr>
            ) : (
              pagamentos.map((pagamento) => (
                <tr
                  key={pagamento.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3.5 px-6 font-mono tabular-nums text-xs text-slate-500">
                    #{pagamento.id}
                  </td>
                  <td className="py-3.5 px-6 font-medium text-slate-900">
                    {pagamento.customer.name}
                  </td>
                  <td className="py-3.5 px-6 text-slate-600">
                    {pagamento.customer.email}
                  </td>
                  <td className="py-3.5 px-6 font-mono tabular-nums text-xs text-slate-600">
                    {new Date(pagamento.lastPayment + "T12:00:00").toLocaleDateString(
                      "pt-BR",
                      {
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                      }
                    )}
                  </td>
                  <td className="py-3.5 px-6 font-mono tabular-nums font-semibold text-emerald-600 text-right">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(pagamento.customer.license.price)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-xs text-slate-500 font-mono tabular-nums">
          Mostrando {startItem}–{endItem} de {pageData.totalElements} pagamentos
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