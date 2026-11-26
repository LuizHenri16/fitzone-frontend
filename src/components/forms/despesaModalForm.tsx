'use client'

import { Formik, Form, useField } from "formik";
import * as Yup from "yup";
import { InputMask } from "@react-input/mask";
import { AnimatePresence, motion } from "motion/react";
import api from "@/services/api";
import { useEffect, useState } from "react";
import { notifyDataChanged, useToast } from "@/components/fitzone/motionProvider";
import { AlertCircle, ArrowDownRight, Check, Loader2, X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DespesaInput: React.FC<{
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
  mask?: string;
  prefix?: string;
  mono?: boolean;
}> = ({
  name,
  label,
  placeholder,
  type = "text",
  mask,
  prefix,
  mono = false,
}) => {
  const [field, meta, helpers] = useField(name);
  const hasError = meta.touched && Boolean(meta.error);

  const classes = `w-full px-3.5 py-2.5 text-sm bg-slate-50 border rounded-xl text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:bg-white ${
    mono ? "font-mono tabular-nums" : ""
  } ${prefix ? "pl-10" : ""} ${
    hasError
      ? "border-rose-400 focus:border-rose-500"
      : "border-slate-200/90 focus:border-[#2563EB]"
  }`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`desp-${name}`} className="text-xs font-semibold text-slate-700">
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400 pointer-events-none">
            {prefix}
          </span>
        )}
        {mask ? (
          <InputMask
            id={`desp-${name}`}
            mask={mask}
            replacement={{ X: /\d/ }}
            value={field.value ?? ""}
            onChange={(e) => helpers.setValue(e.target.value)}
            onBlur={() => helpers.setTouched(true)}
            placeholder={placeholder}
            className={classes}
          />
        ) : (
          <input
            id={`desp-${name}`}
            type={type}
            step={type === "number" ? "0.01" : undefined}
            name={field.name}
            value={field.value ?? ""}
            onChange={field.onChange}
            onBlur={field.onBlur}
            placeholder={placeholder}
            className={classes}
          />
        )}
      </div>
      {hasError && (
        <p className="text-xs text-rose-600 flex items-center gap-1 mt-0.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{meta.error}</span>
        </p>
      )}
    </div>
  );
};

export const DespesaModalForm: React.FC<ModalProps> = ({
  isOpen = false,
  onClose,
}) => {
  const { showToast } = useToast();
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setErrorMessage("");
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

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
                <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
                  <ArrowDownRight className="w-4 h-4 text-rose-600" />
                </div>
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-slate-900">
                    Nova Despesa
                  </h2>
                  <p className="text-xs text-slate-500">
                    Registre um custo operacional ou manutenção da academia.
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
              initialValues={{
                description: "",
                value: "",
                date: new Date().toLocaleDateString("pt-BR"),
              }}
              validationSchema={Yup.object({
                description: Yup.string().required(
                  "Digite a descrição da despesa"
                ),
                value: Yup.number()
                  .typeError("Digite um valor numérico válido")
                  .positive("O valor deve ser maior que zero")
                  .required("Digite o valor da despesa"),
                date: Yup.string()
                  .min(10, "Digite uma data válida")
                  .required("Digite a data da despesa"),
              })}
              onSubmit={async (values, { setSubmitting, resetForm }) => {
                setErrorMessage("");
                setSubmitting(true);

                try {
                  const response = await api.post("/finance/expense", {
                    ...values,
                    value: Number(values.value),
                  });
                  if (response.status === 201 || response.status === 200) {
                    resetForm();
                    notifyDataChanged();
                    showToast({
                      title: "Despesa registrada",
                      description: `${values.description} adicionada ao controle financeiro.`,
                      variant: "success",
                    });
                    onClose();
                  }
                } catch (error: unknown) {
                  const err = error as {
                    response?: { data?: { error?: string } };
                  };
                  setErrorMessage(
                    err.response?.data?.error ||
                      "Erro desconhecido ao cadastrar despesa."
                  );
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              {({ isSubmitting }) => (
                <Form className="flex flex-col flex-1 min-h-0">
                  <div className="px-6 py-6 space-y-4">
                    <DespesaInput
                      name="description"
                      label="Descrição da Despesa"
                      placeholder="Ex: Conta de energia, manutenção de esteira"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <DespesaInput
                        name="value"
                        label="Valor"
                        type="number"
                        placeholder="0.00"
                        prefix="R$"
                        mono
                      />
                      <DespesaInput
                        name="date"
                        label="Data da Despesa"
                        mask="XX/XX/XXXX"
                        placeholder="DD/MM/AAAA"
                        mono
                      />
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
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.97] disabled:opacity-60 text-white text-sm font-medium shadow-[0_4px_12px_rgba(37,99,235,0.22)] transition-all duration-150 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                          <span>Salvando...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4 shrink-0" />
                          <span>Cadastrar Despesa</span>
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