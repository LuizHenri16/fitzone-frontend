'use client'

import { Formik, Form, useField } from "formik";
import * as Yup from "yup";
import { AnimatePresence, motion } from "motion/react";
import api from "@/services/api";
import { useEffect, useState } from "react";
import { notifyDataChanged, useToast } from "@/components/fitzone/motionProvider";
import { AlertCircle, Check, Loader2, X } from "lucide-react";

interface Usuario {
  id: string;
  username: string;
  access: string;
}

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  usuario?: Usuario;
  onSuccess: () => void;
}

const EditUserInput: React.FC<{
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
}> = ({ name, label, placeholder, type = "text" }) => {
  const [field, meta] = useField(name);
  const hasError = meta.touched && Boolean(meta.error);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`ed-usr-${name}`} className="text-xs font-semibold text-slate-700">
        {label}
      </label>
      <input
        id={`ed-usr-${name}`}
        type={type}
        name={field.name}
        value={field.value ?? ""}
        onChange={field.onChange}
        onBlur={field.onBlur}
        placeholder={placeholder}
        className={`w-full px-3.5 py-2.5 text-sm bg-slate-50 border rounded-xl text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:bg-white ${
          hasError
            ? "border-rose-400 focus:border-rose-500"
            : "border-slate-200/90 focus:border-[#2563EB]"
        }`}
      />
      {hasError && (
        <p className="text-xs text-rose-600 flex items-center gap-1 mt-0.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{meta.error}</span>
        </p>
      )}
    </div>
  );
};

export const UsuarioEditarModalForm: React.FC<ModalProps> = ({
  isOpen = false,
  onClose,
  usuario,
  onSuccess,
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

  const validationSchema = Yup.object({
    username: Yup.string().required("Campo de nome obrigatório"),
    password: Yup.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
    confirmPassword: Yup.string().when("password", {
      is: (val: string) => Boolean(val && val.length > 0),
      then: (schema) =>
        schema
          .oneOf([Yup.ref("password")], "As senhas devem corresponder")
          .required("Confirmação de senha é obrigatória"),
      otherwise: (schema) => schema.notRequired(),
    }),
    access: Yup.string()
      .oneOf(["Total", "Parcial"], "Selecione um nível de acesso válido")
      .required("Campo de nível de acesso obrigatório"),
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
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-slate-900">
                  Editar Dados do Usuário
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Atualize credenciais e nível de permissão da conta.
                </p>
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
              enableReinitialize
              initialValues={{
                username: usuario?.username || "",
                password: "",
                confirmPassword: "",
                access: usuario?.access || "Total",
              }}
              validationSchema={validationSchema}
              onSubmit={async (values, { setSubmitting, resetForm }) => {
                setErrorMessage("");
                setSubmitting(true);
                try {
                  const response = await api.put(`/user/${usuario?.id}`, values);
                  if (response.status === 200) {
                    resetForm();
                    onSuccess();
                    notifyDataChanged();
                    showToast({
                      title: "Usuário atualizado",
                      description: `Permissões de ${values.username} atualizadas.`,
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
                      "Erro desconhecido ao editar o usuário."
                  );
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              {({ isSubmitting, values, setFieldValue }) => (
                <Form className="flex flex-col flex-1 min-h-0">
                  <div className="px-6 py-6 space-y-4">
                    <EditUserInput name="username" label="Nome de Usuário" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <EditUserInput
                        name="password"
                        label="Nova Senha"
                        type="password"
                        placeholder="Deixe vazio para manter"
                      />
                      <EditUserInput
                        name="confirmPassword"
                        label="Confirmar Nova Senha"
                        type="password"
                        placeholder="Repita a nova senha"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Nível de Acesso
                      </span>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { value: "Total", title: "Acesso Total" },
                          { value: "Parcial", title: "Acesso Parcial" },
                        ].map((lvl) => {
                          const selected = values.access === lvl.value;
                          return (
                            <button
                              key={lvl.value}
                              type="button"
                              onClick={() => setFieldValue("access", lvl.value)}
                              className={`py-2.5 px-4 rounded-2xl border text-sm font-semibold transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                                selected
                                  ? "border-[#2563EB] bg-blue-50/60 text-[#2563EB]"
                                  : "border-slate-200/90 bg-slate-50 text-slate-700 hover:bg-slate-100"
                              }`}
                            >
                              {lvl.title}
                            </button>
                          );
                        })}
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
                          <span>Salvar Alterações</span>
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