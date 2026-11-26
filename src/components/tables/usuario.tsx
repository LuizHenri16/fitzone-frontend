'use client'

import {
  ModalConfirm,
  UsuarioEditarModalForm,
} from "@/components";
import api from "@/services/api";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DATA_CHANGED_EVENT,
  notifyDataChanged,
  useToast,
} from "@/components/fitzone/motionProvider";
import { Pencil, Search, Trash2 } from "lucide-react";

interface Usuario {
  id: string;
  username: string;
  access: string;
}

export const TableUsuarios: React.FC = () => {
  const { showToast } = useToast();
  const [loadingTable, setLoadingTable] = useState(true);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [usuarioSelecionadoParaEdicao, setUsuarioSelecionadoParaEdicao] =
    useState<Usuario | null>(null);
  const [usuarioParaDeletar, setUsuarioParaDeletar] = useState<Usuario | null>(
    null
  );

  const fetchUsuarios = useCallback(async () => {
    try {
      const response = await api.get("/user");
      setUsuarios(response.data);
    } catch {
      showToast({
        title: "Erro ao carregar usuários",
        description: "Não foi possível obter a lista de operadores.",
        variant: "error",
      });
    } finally {
      setLoadingTable(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchUsuarios();
    window.addEventListener(DATA_CHANGED_EVENT, fetchUsuarios);
    return () => window.removeEventListener(DATA_CHANGED_EVENT, fetchUsuarios);
  }, [fetchUsuarios]);

  const deletarUsuario = async (usuario: Usuario) => {
    setUsuarioParaDeletar(null);
    setLoadingTable(true);

    api
      .delete(`/user/${usuario.id}`)
      .then((response) => {
        if (response.status === 200) {
          notifyDataChanged();
          showToast({
            title: "Usuário removido",
            description: `${usuario.username} foi excluído com sucesso.`,
            variant: "success",
          });
        }
      })
      .catch(() => {
        showToast({
          title: "Erro ao excluir",
          description: "Ocorreu um erro ao deletar o usuário.",
          variant: "error",
        });
        setLoadingTable(false);
      });
  };

  const filteredUsuarios = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return usuarios;
    return usuarios.filter(
      (u) =>
        u.username.toLowerCase().includes(term) ||
        u.access.toLowerCase().includes(term)
    );
  }, [usuarios, searchTerm]);

  return (
    <div className="flex flex-col gap-4">
      <div className="fz-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar usuário ou nível de acesso..."
              aria-label="Buscar usuário"
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200/90 rounded-full text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] transition-colors"
            />
          </div>

          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {filteredUsuarios.length} usuários
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs font-semibold text-slate-500">
                <th scope="col" className="py-3.5 px-6 w-24">
                  ID
                </th>
                <th scope="col" className="py-3.5 px-6">
                  Nome de Usuário
                </th>
                <th scope="col" className="py-3.5 px-6">
                  Nível de Acesso
                </th>
                <th scope="col" className="py-3.5 px-6 text-right w-32">
                  Ações
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-sm">
              {loadingTable ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <tr key={idx}>
                    <td className="py-3.5 px-6">
                      <div className="h-4 w-10 bg-slate-100 rounded animate-pulse" />
                    </td>
                    <td className="py-3.5 px-6">
                      <div className="h-4 w-36 bg-slate-100 rounded animate-pulse" />
                    </td>
                    <td className="py-3.5 px-6">
                      <div className="h-4 w-20 bg-slate-100 rounded animate-pulse" />
                    </td>
                    <td className="py-3.5 px-6">
                      <div className="h-4 w-16 bg-slate-100 rounded animate-pulse ml-auto" />
                    </td>
                  </tr>
                ))
              ) : filteredUsuarios.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 px-6 text-center">
                    <p className="text-sm font-semibold text-slate-700">
                      Nenhum usuário encontrado
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Cadastre um novo operador para liberar o acesso ao sistema.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredUsuarios.map((usuario) => (
                  <tr
                    key={usuario.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3.5 px-6 font-mono tabular-nums text-xs text-slate-500">
                      #{usuario.id}
                    </td>
                    <td className="py-3.5 px-6 font-medium text-slate-900">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center text-xs font-bold shrink-0">
                          {usuario.username.slice(0, 2).toUpperCase()}
                        </span>
                        <span>{usuario.username}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-6">
                      <span
                        className={`text-xs font-semibold ${
                          usuario.access === "Total"
                            ? "text-[#2563EB]"
                            : "text-amber-700"
                        }`}
                      >
                        Acesso {usuario.access}
                      </span>
                    </td>
                    <td className="py-2.5 px-6 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          aria-label={`Editar ${usuario.username}`}
                          onClick={() => setUsuarioSelecionadoParaEdicao(usuario)}
                          className="p-2 rounded-full text-slate-500 hover:text-[#2563EB] hover:bg-blue-50 active:scale-[0.94] transition-all cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Excluir ${usuario.username}`}
                          onClick={() => setUsuarioParaDeletar(usuario)}
                          className="p-2 rounded-full text-slate-500 hover:text-rose-600 hover:bg-rose-50 active:scale-[0.94] transition-all cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <UsuarioEditarModalForm
        isOpen={Boolean(usuarioSelecionadoParaEdicao)}
        onClose={() => setUsuarioSelecionadoParaEdicao(null)}
        usuario={usuarioSelecionadoParaEdicao ?? undefined}
        onSuccess={() => fetchUsuarios()}
      />

      <ModalConfirm
        isOpen={Boolean(usuarioParaDeletar)}
        title={
          usuarioParaDeletar ? `Excluir ${usuarioParaDeletar.username}?` : ""
        }
        message="Esta ação removerá o usuário permanentemente e não poderá ser desfeita."
        onConfirm={() => usuarioParaDeletar && deletarUsuario(usuarioParaDeletar)}
        onCancel={() => setUsuarioParaDeletar(null)}
      />
    </div>
  );
};