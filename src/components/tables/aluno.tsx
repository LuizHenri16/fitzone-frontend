'use client'

import { useState, useEffect, useMemo, useCallback } from "react";
import { motion } from "motion/react";
import { ClienteEditarModalForm } from "../forms";
import { ModalConfirm } from "../alerts";
import api from "@/services/api";
import {
  DATA_CHANGED_EVENT,
  notifyDataChanged,
  useToast,
} from "@/components/fitzone/motionProvider";
import { ChevronLeft, ChevronRight, Pencil, Search, Trash2 } from "lucide-react";

interface User {
  id: number;
  username: string;
  access: string;
}

interface Aluno {
  id: string;
  name: string;
  status: string;
}

interface Pageable {
  pageNumber: number;
  pageSize: number;
}

interface AlunosPage {
  content: Aluno[];
  pageable: Pageable;
  last: boolean;
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  first: boolean;
  numberOfElements: number;
}

const initialPageData: AlunosPage = {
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

const AVATAR_TONES = [
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-violet-100 text-violet-700",
  "bg-amber-100 text-amber-800",
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const TableAlunos: React.FC = () => {
  const { showToast } = useToast();
  const [loadingTable, setLoadingTable] = useState(true);
  const [pageData, setPageData] = useState<AlunosPage>(initialPageData);
  const [currentPage, setCurrentPage] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Todos" | "Ativo" | "Inativo">("Todos");

  const [clienteEditarModalIsOpen, setClienteEditarModalIsOpen] = useState(false);
  const [alunoSelecionadoParaEdicao, setAlunoSelecionadoParaEdicao] = useState<Aluno | null>(null);
  const [alunoDeletar, setAlunoDeletar] = useState<Aluno | null>(null);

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

  const fetchAlunos = useCallback(async (page: number) => {
    const pageSize = 10;
    try {
      const response = await api.get("/customer", {
        params: { page, size: pageSize },
      });

      const backendData: AlunosPage = response.data;
      setPageData(backendData);
      setCurrentPage(backendData.number);
    } catch {
      showToast({
        title: "Erro ao carregar alunos",
        description: "Não foi possível obter a lista de matrículas.",
        variant: "error",
      });
    } finally {
      setLoadingTable(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchAlunos(0);
  }, [fetchAlunos]);

  useEffect(() => {
    const onDataChanged = () => fetchAlunos(currentPage);
    window.addEventListener(DATA_CHANGED_EVENT, onDataChanged);
    return () => window.removeEventListener(DATA_CHANGED_EVENT, onDataChanged);
  }, [fetchAlunos, currentPage]);

  const deletarAluno = async (aluno: Aluno) => {
    api
      .delete(`/customer/${aluno.id}`)
      .then((response) => {
        if (response.status === 200) {
          setAlunoDeletar(null);
          notifyDataChanged();
          showToast({
            title: "Aluno removido",
            description: `${aluno.name} foi excluído do sistema.`,
            variant: "success",
          });
        }
      })
      .catch(() => {
        showToast({
          title: "Erro ao excluir",
          description: "Não foi possível remover o aluno selecionado.",
          variant: "error",
        });
      });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < pageData.totalPages) {
      setLoadingTable(true);
      fetchAlunos(newPage);
    }
  };

  const alunos = useMemo(() => {
    return pageData.content.filter((aluno) => {
      const term = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !term ||
        aluno.name.toLowerCase().includes(term) ||
        String(aluno.id).includes(term);
      const matchesStatus =
        statusFilter === "Todos" || aluno.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [pageData.content, searchTerm, statusFilter]);

  const startItem =
    pageData.totalElements === 0 ? 0 : pageData.number * pageData.size + 1;
  const endItem = pageData.number * pageData.size + pageData.numberOfElements;

  return (
    <div className="flex flex-col gap-4">
      <div className="fz-card overflow-hidden">
        {/* Toolbar */}
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar aluno por nome ou ID..."
              aria-label="Buscar aluno"
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200/90 rounded-full text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] transition-colors"
            />
          </div>

          <div className="flex items-center gap-0.5 p-1 bg-slate-100 rounded-full self-start sm:self-auto">
            {(["Todos", "Ativo", "Inativo"] as const).map((status) => {
              const selected = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`relative px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selected
                      ? "text-slate-900"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="alunos-status-tab"
                      transition={{
                        type: "spring",
                        stiffness: 520,
                        damping: 38,
                        mass: 0.8,
                      }}
                      className="absolute inset-0 bg-white rounded-full shadow-xs"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{status}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs font-semibold text-slate-500">
                <th className="py-3.5 px-6 w-24">ID</th>
                <th className="py-3.5 px-6">Aluno</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6 text-right w-32">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loadingTable ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx}>
                    <td className="py-3.5 px-6">
                      <div className="h-4 w-10 bg-slate-100 rounded animate-pulse" />
                    </td>
                    <td className="py-3.5 px-6">
                      <div className="h-4 w-48 bg-slate-100 rounded animate-pulse" />
                    </td>
                    <td className="py-3.5 px-6">
                      <div className="h-4 w-16 bg-slate-100 rounded animate-pulse" />
                    </td>
                    <td className="py-3.5 px-6">
                      <div className="h-4 w-16 bg-slate-100 rounded animate-pulse ml-auto" />
                    </td>
                  </tr>
                ))
              ) : alunos.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 px-6 text-center">
                    <p className="text-sm font-semibold text-slate-700">
                      Nenhum aluno encontrado
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Tente limpar os filtros ou cadastre um novo aluno.
                    </p>
                  </td>
                </tr>
              ) : (
                alunos.map((aluno, idx) => (
                  <tr
                    key={aluno.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3.5 px-6 font-mono tabular-nums text-xs text-slate-500">
                      #{aluno.id}
                    </td>
                    <td className="py-3.5 px-6 font-medium text-slate-900">
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            AVATAR_TONES[idx % AVATAR_TONES.length]
                          }`}
                        >
                          {getInitials(aluno.name)}
                        </span>
                        <span>{aluno.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-6">
                      <span
                        className={`text-xs font-semibold ${
                          aluno.status === "Ativo"
                            ? "text-emerald-600"
                            : "text-rose-600"
                        }`}
                      >
                        {aluno.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-6 text-right">
                      {user.access === "Total" ? (
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            aria-label={`Editar ${aluno.name}`}
                            onClick={() => {
                              setAlunoSelecionadoParaEdicao(aluno);
                              setClienteEditarModalIsOpen(true);
                            }}
                            className="p-2 rounded-full text-slate-500 hover:text-[#2563EB] hover:bg-blue-50 active:scale-[0.94] transition-all cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Excluir ${aluno.name}`}
                            onClick={() => setAlunoDeletar(aluno)}
                            className="p-2 rounded-full text-slate-500 hover:text-rose-600 hover:bg-rose-50 active:scale-[0.94] transition-all cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            Mostrando {startItem}–{endItem} de {pageData.totalElements} alunos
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

      {clienteEditarModalIsOpen && alunoSelecionadoParaEdicao && (
        <ClienteEditarModalForm
          isOpen={true}
          onClose={() => setClienteEditarModalIsOpen(false)}
          idAluno={alunoSelecionadoParaEdicao.id}
        />
      )}

      <ModalConfirm
        isOpen={Boolean(alunoDeletar)}
        title={alunoDeletar ? `Excluir ${alunoDeletar.name}?` : ""}
        message="Esta ação removerá o aluno permanentemente e não poderá ser desfeita."
        onConfirm={() => alunoDeletar && deletarAluno(alunoDeletar)}
        onCancel={() => setAlunoDeletar(null)}
      />
    </div>
  );
};
