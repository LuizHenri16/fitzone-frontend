'use client'

import { Form, Formik, useField } from "formik";
import { useEffect, useState } from "react";
import * as Yup from "yup";
import { InputMask } from "@react-input/mask";
import { AnimatePresence, motion } from "motion/react";
import api from "@/services/api";
import { notifyDataChanged, useToast } from "@/components/fitzone/motionProvider";
import {
  AlertCircle,
  Loader2,
  UserPlus,
  X,
} from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ModalInputProps {
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
  mask?: string;
  unit?: string;
  mono?: boolean;
}

const ModalInput: React.FC<ModalInputProps> = ({
  name,
  label,
  placeholder,
  type = "text",
  mask,
  unit,
  mono = false,
}) => {
  const [field, meta, helpers] = useField(name);
  const hasError = meta.touched && Boolean(meta.error);

  const inputClasses = `w-full px-3.5 py-2.5 text-sm bg-slate-50 border rounded-xl text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:bg-white ${
    mono ? "font-mono tabular-nums" : ""
  } ${unit ? "pr-11" : ""} ${
    hasError
      ? "border-rose-400 focus:border-rose-500"
      : "border-slate-200/90 focus:border-[#2563EB]"
  }`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-xs font-semibold text-slate-700">
        {label}
      </label>
      <div className="relative">
        {mask ? (
          <InputMask
            id={name}
            mask={mask}
            replacement={{ X: /\d/ }}
            value={field.value ?? ""}
            onChange={(e) => helpers.setValue(e.target.value)}
            onBlur={() => helpers.setTouched(true)}
            placeholder={placeholder}
            className={inputClasses}
          />
        ) : (
          <input
            id={name}
            type={type}
            name={field.name}
            value={field.value ?? ""}
            onChange={field.onChange}
            onBlur={field.onBlur}
            placeholder={placeholder}
            className={inputClasses}
          />
        )}
        {unit && (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400 pointer-events-none">
            {unit}
          </span>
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

export const ClienteModalForm: React.FC<ModalProps> = ({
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

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-xs"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-cadastrar-aluno-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 4 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="w-full max-w-2xl bg-white border border-slate-200 rounded-[24px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between gap-4 shrink-0">
              <div>
                <h2
                  id="modal-cadastrar-aluno-title"
                  className="font-[family-name:var(--font-display)] text-xl font-bold text-slate-900"
                >
                  Cadastrar Aluno
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Preencha os dados pessoais, contato e plano de matrícula do novo aluno.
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
                name: "",
                cpf: "",
                birthday: "",
                telephoneNumber: "",
                EmergencyTelephoneNumber: "",
                email: "",
                address: "",
                weight: "",
                height: "",
                healthHistory: "",
                license: "Mensal",
              }}
              validationSchema={Yup.object({
                name: Yup.string().required("Campo de nome obrigatório"),
                cpf: Yup.string()
                  .min(14, "Digite um CPF válido")
                  .required("Campo de CPF obrigatório"),
                birthday: Yup.string()
                  .min(10, "Digite uma data válida")
                  .required("Digite a data de nascimento"),
                telephoneNumber: Yup.string()
                  .min(15, "Digite um telefone válido")
                  .required("Campo de telefone obrigatório"),
                EmergencyTelephoneNumber: Yup.string()
                  .min(15, "Digite um telefone válido")
                  .required("Campo de telefone de emergência obrigatório"),
                email: Yup.string()
                  .email("E-mail inválido")
                  .required("Campo de e-mail obrigatório"),
                address: Yup.string().required("Endereço do aluno obrigatório"),
                weight: Yup.number()
                  .typeError("Informe um número válido")
                  .positive("Peso deve ser maior que zero")
                  .required("Informe o peso do aluno"),
                height: Yup.number()
                  .typeError("Informe um número válido")
                  .positive("Altura deve ser maior que zero")
                  .required("Informe a altura do aluno"),
                healthHistory: Yup.string().required(
                  "Indique o histórico de saúde do aluno"
                ),
                license: Yup.string()
                  .oneOf(["Quizenal", "Mensal"], "Selecione um plano de matrícula")
                  .required("Selecione um plano de matrícula"),
              })}
              onSubmit={async (values, { setSubmitting, resetForm }) => {
                setErrorMessage("");
                setSubmitting(true);

                try {
                  const payload = {
                    ...values,
                    weight: Number(values.weight),
                    height: Number(values.height),
                  };
                  const response = await api.post("/customer", payload);
                  if (response.status === 201 || response.status === 200) {
                    resetForm();
                    notifyDataChanged();
                    showToast({
                      title: "Aluno cadastrado",
                      description: `${values.name} foi adicionado ao sistema.`,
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
                      "Não foi possível cadastrar o aluno. Tente novamente."
                  );
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              {({ isSubmitting, values, setFieldValue, errors, touched }) => (
                <Form className="flex flex-col flex-1 min-h-0">
                  <div className="px-6 py-6 overflow-y-auto flex-1 space-y-6">
                    <div className="space-y-4">
                      <h3 className="text-xs font-semibold text-slate-500">
                        Dados Pessoais
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                          <ModalInput
                            name="name"
                            label="Nome Completo"
                            placeholder="Ex: Maria da Silva"
                          />
                        </div>
                        <ModalInput
                          name="cpf"
                          label="CPF"
                          mask="XXX.XXX.XXX-XX"
                          placeholder="000.000.000-00"
                          mono
                        />
                        <ModalInput
                          name="birthday"
                          label="Data de Nascimento"
                          mask="XX/XX/XXXX"
                          placeholder="DD/MM/AAAA"
                          mono
                        />
                      </div>
                    </div>

                    <div className="pt-5 border-t border-slate-100 space-y-4">
                      <h3 className="text-xs font-semibold text-slate-500">
                        Contato e Endereço
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <ModalInput
                          name="telephoneNumber"
                          label="Telefone"
                          mask="(XX) XXXXX-XXXX"
                          placeholder="(00) 00000-0000"
                          mono
                        />
                        <ModalInput
                          name="EmergencyTelephoneNumber"
                          label="Telefone de Emergência"
                          mask="(XX) XXXXX-XXXX"
                          placeholder="(00) 00000-0000"
                          mono
                        />
                        <ModalInput
                          name="email"
                          label="E-mail"
                          type="email"
                          placeholder="aluno@email.com"
                        />
                        <ModalInput
                          name="address"
                          label="Endereço"
                          placeholder="Rua, número e bairro"
                        />
                      </div>
                    </div>

                    <div className="pt-5 border-t border-slate-100 space-y-4">
                      <h3 className="text-xs font-semibold text-slate-500">
                        Avaliação Física e Matrícula
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <ModalInput
                          name="weight"
                          label="Peso"
                          type="number"
                          placeholder="70.5"
                          unit="kg"
                          mono
                        />
                        <ModalInput
                          name="height"
                          label="Altura"
                          type="number"
                          placeholder="1.75"
                          unit="m"
                          mono
                        />
                        <div className="sm:col-span-2">
                          <ModalInput
                            name="healthHistory"
                            label="Histórico de Saúde"
                            placeholder="Ex: Nenhum, alergias ou restrições médicas"
                          />
                        </div>

                        <div className="sm:col-span-2 flex flex-col gap-1.5">
                          <span className="text-xs font-semibold text-slate-700">
                            Plano de Matrícula
                          </span>
                          <div className="grid grid-cols-2 gap-3">
                            {[
                              {
                                value: "Mensal",
                                title: "Plano Mensal",
                                price: "R$ 120,00 / mês",
                              },
                              {
                                value: "Quizenal",
                                title: "Plano Quinzenal",
                                price: "R$ 70,00 / 15 dias",
                              },
                            ].map((plan) => {
                              const selected = values.license === plan.value;
                              return (
                                <button
                                  key={plan.value}
                                  type="button"
                                  onClick={() =>
                                    setFieldValue("license", plan.value)
                                  }
                                  className={`text-left px-4 py-3 rounded-2xl border transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                                    selected
                                      ? "border-[#2563EB] bg-blue-50/60"
                                      : "border-slate-200/90 bg-slate-50 hover:bg-slate-100"
                                  }`}
                                >
                                  <p
                                    className={`text-sm font-semibold ${
                                      selected
                                        ? "text-[#2563EB]"
                                        : "text-slate-900"
                                    }`}
                                  >
                                    {plan.title}
                                  </p>
                                  <p className="text-xs font-mono tabular-nums text-slate-500 mt-0.5">
                                    {plan.price}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                          {touched.license && errors.license && (
                            <p className="text-xs text-rose-600 flex items-center gap-1 mt-0.5">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>{errors.license}</span>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {errorMessage && (
                      <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
                        <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                        <span>{errorMessage}</span>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={onClose}
                      disabled={isSubmitting}
                      className="px-4 py-2.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.97] text-slate-700 text-sm font-medium transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.97] disabled:opacity-60 text-white text-sm font-medium shadow-[0_4px_12px_rgba(37,99,235,0.22)] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                          <span>Cadastrando...</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4 shrink-0" />
                          <span>Confirmar Cadastro</span>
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
