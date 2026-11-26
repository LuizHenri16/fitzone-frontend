'use client'

import { Formik, Form, useField } from "formik";
import * as Yup from "yup";
import { AnimatePresence, motion } from "motion/react";
import api from "@/services/api";
import { useEffect, useState } from "react";
import { notifyDataChanged, useToast } from "@/components/fitzone/motionProvider";
import { AlertCircle, Loader2, UserPlus, X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const UserInput: React.FC<{
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
}> = ({ name, label, placeholder, type = "text" }) => {
  const [field, meta] = useField(name);
  const hasError = meta.touched && Boolean(meta.error);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`usr-${name}`} className="text-xs font-semibold text-slate-700">
        {label}
      </label>
      <input
        id={`usr-${name}`}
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

export const UsuarioModalForm: React.FC<ModalProps> = ({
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
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-slate-900">
                  Cadastrar Usuário
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Crie uma nova conta de acesso para operadores da academia.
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
              initialValues={{
                username: "",
                password: "",
                confirmPassword: "",
                access: "Total",
              }}
              validationSchema={Yup.object({
                username: Yup.string().required("Campo de nome obrigatório"),
                password: Yup.string().required("Campo de senha obrigatório"),
                confirmPassword: Yup.string()
                  .oneOf(
                    [Yup.ref("password"), undefined],
                    "As senhas devem corresponder"
                  )
                  .required("Confirmação de senha é obrigatória"),
                access: Yup.string()
                  .oneOf(["Total", "Parcial"], "Selecione um nível de acesso")
                  .required("Selecione um nível de acesso"),
              })}
              onSubmit={async (values, { setSubmitting, resetForm }) => {
                setErrorMessage("");
                setSubmitting(true);
                try {
                  const response = await api.post("/user", values);
                  if (response.status === 201 || response.status === 200) {
                    resetForm();
                    notifyDataChanged();
                    showToast({
                      title: "Usuário cadastrado",
                      description: `Conta ${values.username} criada com sucesso.`,
                      variant: "success",
                    });
                    onClose();
                  }
                } catch (error: unknown) {
                  const err = error as {
                    response?: { data?: { message?: string } };
                  };
                  setErrorMessage(
                    err.response?.data?.message ||
                      "Erro desconhecido ao cadastrar usuário."
                  );
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              {({ isSubmitting, values, setFieldValue }) => (
                <Form className="flex flex-col flex-1 min-h-0">
                  <div className="px-6 py-6 space-y-4">
                    <UserInput
                      name="username"
                      label="Nome de Usuário"
                      placeholder="Ex: recepcao.fitzone"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <UserInput
                        name="password"
                        label="Senha"
                        type="password"
                        placeholder="Digite a senha"
                      />
                      <UserInput
                        name="confirmPassword"
                        label="Confirmar Senha"
                        type="password"
                        placeholder="Repita a senha"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Nível de Acesso
                      </span>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          {
                            value: "Total",
                            title: "Acesso Total",
                            desc: "Gerência completa e administração",
                          },
                          {
                            value: "Parcial",
                            title: "Acesso Parcial",
                            desc: "Recepção, alunos e pagamentos",
                          },
                        ].map((lvl) => {
                          const selected = values.access === lvl.value;
                          return (
                            <button
                              key={lvl.value}
                              type="button"
                              onClick={() => setFieldValue("access", lvl.value)}
                              className={`text-left px-4 py-3 rounded-2xl border transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                                selected
                                  ? "border-[#2563EB] bg-blue-50/60"
                                  : "border-slate-200/90 bg-slate-50 hover:bg-slate-100"
                              }`}
                            >
                              <p
                                className={`text-sm font-semibold ${
                                  selected ? "text-[#2563EB]" : "text-slate-900"
                                }`}
                              >
                                {lvl.title}
                              </p>
                              <p className="text-xs text-slate-500 mt-0.5">
                                {lvl.desc}
                              </p>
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
                          <span>Cadastrando...</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4 shrink-0" />
                          <span>Cadastrar Usuário</span>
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