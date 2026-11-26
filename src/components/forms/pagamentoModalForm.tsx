'use client'

import { useState, useEffect } from "react";
import { Formik, Form, FormikHelpers } from "formik";
import * as Yup from "yup";
import { AnimatePresence, motion } from "motion/react";
import api from "@/services/api";
import { notifyDataChanged, useToast } from "@/components/fitzone/motionProvider";
import { AlertCircle, Check, Loader2, Wallet, X } from "lucide-react";

interface ClienteDetalhe {
  id: string;
  name: string;
  email: string;
  license: {
    license: string;
    price: number;
  };
  lastPaymentDate: string | null;
}

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface PagamentoValues {
  clienteId: string;
  lastPayment: string;
  license: string;
  price: string;
  newPayment: string;
}

export const PagamentoModalForm: React.FC<ModalProps> = ({
  isOpen = false,
  onClose,
}) => {
  const { showToast } = useToast();
  const [listaClientes, setListaClientes] = useState<ClienteDetalhe[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setErrorMessage("");
      return;
    }

    api
      .get<ClienteDetalhe[]>("/customer/payment")
      .then((response) => setListaClientes(response.data))
      .catch(() => setListaClientes([]));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const buscarDetalhesCliente = async (
    clienteId: string,
    setFieldValue: (field: string, value: unknown) => void
  ) => {
    if (!clienteId) {
      setFieldValue("lastPayment", "");
      setFieldValue("license", "");
      setFieldValue("price", "");
      return;
    }

    try {
      const response = await api.get<{ customer: ClienteDetalhe }>(
        `/customer/${clienteId}`
      );
      const data = response.data.customer;

      setFieldValue(
        "lastPayment",
        data.lastPaymentDate
          ? new Date(data.lastPaymentDate + "T12:00:00").toLocaleDateString(
              "pt-BR"
            )
          : "Nenhum registro"
      );
      setFieldValue("license", data.license.license);
      setFieldValue(
        "price",
        data.license.price.toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL",
        })
      );
    } catch {
      setFieldValue("lastPayment", "");
      setFieldValue("license", "");
      setFieldValue("price", "");
    }
  };

  const cadastrarPagamento = async (
    values: PagamentoValues,
    actions: FormikHelpers<PagamentoValues>
  ) => {
    setErrorMessage("");
    if (!values.clienteId) {
      setErrorMessage("Selecione um aluno válido para continuar.");
      actions.setSubmitting(false);
      return;
    }

    try {
      const response = await api.post(`/finance/payment/${values.clienteId}`);
      if (response.status === 200 || response.status === 201) {
        const clienteNome =
          listaClientes.find((c) => String(c.id) === String(values.clienteId))
            ?.name || "Aluno";
        actions.resetForm();
        notifyDataChanged();
        showToast({
          title: "Pagamento registrado",
          description: `Mensalidade de ${clienteNome} confirmada.`,
          variant: "success",
        });
        onClose();
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      setErrorMessage(
        err.response?.data?.error || "Erro desconhecido ao registrar pagamento."
      );
    } finally {
      actions.setSubmitting(false);
    }
  };

  const initialValues: PagamentoValues = {
    clienteId: "",
    lastPayment: "",
    license: "",
    price: "",
    newPayment: new Date().toLocaleDateString("pt-BR"),
  };

  const validationSchema = Yup.object({
    clienteId: Yup.string().required("Selecione um aluno."),
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 4 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white border border-slate-200 rounded-[24px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                  <Wallet className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-slate-900">
                    Novo Pagamento
                  </h2>
                  <p className="text-xs text-slate-500">
                    Selecione o aluno para quitar a mensalidade atual.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar modal"
                className="p-2 -mr-2 -mt-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 active:scale-[0.95] transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <Formik
              initialValues={initialValues}
              validationSchema={validationSchema}
              onSubmit={cadastrarPagamento}
            >
              {({ isSubmitting, setFieldValue, values, errors, touched }) => (
                <Form className="flex flex-col flex-1 min-h-0">
                  <div className="px-6 py-6 space-y-4 overflow-y-auto">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="pagamento-cliente"
                        className="text-xs font-semibold text-slate-700"
                      >
                        Aluno
                      </label>
                      <select
                        id="pagamento-cliente"
                        name="clienteId"
                        value={values.clienteId}
                        onChange={(e) => {
                          const id = e.target.value;
                          setFieldValue("clienteId", id);
                          buscarDetalhesCliente(id, setFieldValue);
                        }}
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200/90 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-[#2563EB] cursor-pointer"
                      >
                        <option value="">Selecione um aluno...</option>
                        {listaClientes.map((cliente) => (
                          <option key={cliente.id} value={cliente.id}>
                            {cliente.name}
                          </option>
                        ))}
                      </select>
                      {touched.clienteId && errors.clienteId && (
                        <p className="text-xs text-rose-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.clienteId}</span>
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-slate-700">
                          Último Pagamento
                        </span>
                        <input
                          type="text"
                          readOnly
                          value={values.lastPayment || "—"}
                          className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-slate-100/70 border border-slate-200/80 rounded-xl text-slate-600"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-slate-700">
                          Tipo de Matrícula
                        </span>
                        <input
                          type="text"
                          readOnly
                          value={values.license || "—"}
                          className="w-full px-3.5 py-2.5 text-sm bg-slate-100/70 border border-slate-200/80 rounded-xl text-slate-600"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-slate-700">
                          Valor do Pagamento
                        </span>
                        <input
                          type="text"
                          readOnly
                          value={values.price || "—"}
                          className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums font-semibold bg-slate-100/70 border border-slate-200/80 rounded-xl text-emerald-600"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-slate-700">
                          Data do Novo Pagamento
                        </span>
                        <input
                          type="text"
                          readOnly
                          value={values.newPayment}
                          className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-slate-100/70 border border-slate-200/80 rounded-xl text-slate-600"
                        />
                      </div>
                    </div>

                    {errorMessage && (
                      <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
                        <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                        <span>{errorMessage}</span>
                      </div>
                    )}
                  </div>

                  <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      disabled={isSubmitting}
                      className="px-4 py-2.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.97] text-slate-700 text-sm font-medium transition-all duration-150 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting || !values.clienteId}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.97] disabled:opacity-50 text-white text-sm font-medium shadow-[0_4px_12px_rgba(37,99,235,0.22)] transition-all duration-150 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                          <span>Registrando...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4 shrink-0" />
                          <span>Confirmar Pagamento</span>
                        </>
                      )}
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
