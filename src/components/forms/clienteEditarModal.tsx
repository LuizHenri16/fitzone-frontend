'use client'

import { Form, Formik, useField } from "formik";
import * as Yup from "yup";
import { useEffect, useState } from "react";
import { InputMask } from "@react-input/mask";
import { AnimatePresence, motion } from "motion/react";
import api from "@/services/api";
import { formatIsoToMaskedDate } from "@/services/format/formatDate";
import { notifyDataChanged, useToast } from "@/components/fitzone/motionProvider";
import { AlertCircle, Check, Loader2, X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  idAluno?: string;
}

interface Aluno {
  id: number;
  name: string;
  cpf?: string;
  birthday: string;
  customerContact: {
    telephoneValue: string;
    emergencyTelephoneValue: string;
  };
  customerComplementInformation: {
    weight: number;
    height: number;
    healthhistory: string;
  };
  customerAddress: {
    address: string;
  };
  email?: string;
  status?: string;
  license: {
    id: number;
    license: string;
    price: number;
  };
}

interface EditInputProps {
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
  mask?: string;
  unit?: string;
  mono?: boolean;
}

const EditInput: React.FC<EditInputProps> = ({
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
      <label htmlFor={`edit-${name}`} className="text-xs font-semibold text-slate-700">
        {label}
      </label>
      <div className="relative">
        {mask ? (
          <InputMask
            id={`edit-${name}`}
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
            id={`edit-${name}`}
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

export const ClienteEditarModalForm: React.FC<ModalProps> = ({
  isOpen = false,
  onClose,
  idAluno,
}) => {
  const { showToast } = useToast();
  const [alunoEditar, setAlunoEditar] = useState<Aluno | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setErrorMessage("");
      return;
    }

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && idAluno) {
      setLoading(true);
      setErrorMessage("");
      api
        .get(`/customer/${idAluno}`)
        .then((response) => {
          const data = response.data.customer;
          setAlunoEditar({
            ...data,
            birthday: data.customerBirthDay,
          });
        })
        .catch((error: unknown) => {
          const err = error as { response?: { data?: { error?: string } } };
          setErrorMessage(
            err.response?.data?.error || "Erro desconhecido ao carregar os dados do aluno."
          );
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [isOpen, idAluno]);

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
            className="w-full max-w-2xl bg-white border border-slate-200 rounded-[24px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between gap-4 shrink-0">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-slate-900">
                  Editar Dados do Aluno
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Atualize informações cadastrais, plano e status da matrícula.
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

            {loading || !alunoEditar ? (
              <div className="px-6 py-16 flex flex-col items-center justify-center gap-3 text-slate-500">
                <Loader2 className="w-6 h-6 animate-spin text-[#2563EB]" />
                <p className="text-sm">Carregando dados do aluno...</p>
              </div>
            ) : (
              <Formik
                enableReinitialize
                initialValues={{
                  id: alunoEditar.id,
                  name: alunoEditar.name,
                  cpf: alunoEditar.cpf ?? "",
                  birthday: formatIsoToMaskedDate(alunoEditar.birthday),
                  telephoneNumber: alunoEditar.customerContact.telephoneValue,
                  emergencyTelephoneNumber:
                    alunoEditar.customerContact.emergencyTelephoneValue,
                  email: alunoEditar.email ?? "",
                  address: alunoEditar.customerAddress.address,
                  weight: alunoEditar.customerComplementInformation.weight,
                  height: alunoEditar.customerComplementInformation.height,
                  healthHistory:
                    alunoEditar.customerComplementInformation.healthhistory,
                  license: alunoEditar.license.license,
                  status: alunoEditar.status ?? "Ativo",
                }}
                validationSchema={Yup.object({
                  name: Yup.string().required("Campo de nome obrigatório"),
                  cpf: Yup.string()
                    .min(14, "Digite um CPF válido")
                    .required("Campo de CPF obrigatório"),
                  birthday: Yup.string()
                    .min(10, "Data de nascimento inválida")
                    .required("Digite a data de nascimento"),
                  telephoneNumber: Yup.string()
                    .min(15, "Digite um telefone válido")
                    .required("Campo de telefone obrigatório"),
                  emergencyTelephoneNumber: Yup.string()
                    .min(15, "Digite um telefone válido")
                    .required("Campo de telefone de emergência obrigatório"),
                  email: Yup.string()
                    .email("E-mail inválido")
                    .required("Campo de e-mail obrigatório"),
                  address: Yup.string().required("Endereço do aluno obrigatório"),
                  weight: Yup.number()
                    .typeError("O peso deve ser um número")
                    .required("Informe o peso do aluno"),
                  height: Yup.number()
                    .typeError("A altura deve ser um número")
                    .required("Informe a altura do aluno"),
                  healthHistory: Yup.string().required(
                    "Indique o histórico de saúde do aluno"
                  ),
                  license: Yup.string()
                    .oneOf(["Quizenal", "Mensal"], "Selecione uma matrícula")
                    .required("Campo obrigatório"),
                  status: Yup.string()
                    .oneOf(["Ativo", "Inativo"], "Selecione um status")
                    .required("Campo obrigatório"),
                })}
                onSubmit={async (values, { setSubmitting }) => {
                  setErrorMessage("");
                  setSubmitting(true);
                  const submitValues = {
                    ...values,
                    birthDay: values.birthday,
                    license: values.license,
                  };

                  try {
                    const response = await api.put(
                      `/customer/${idAluno}`,
                      submitValues
                    );
                    if (response.status === 200) {
                      notifyDataChanged();
                      showToast({
                        title: "Cadastro atualizado",
                        description: `Dados de ${values.name} salvos com sucesso.`,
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
                        "Erro desconhecido ao editar o aluno."
                    );
                  } finally {
                    setSubmitting(false);
                  }
                }}
              >
                {({ isSubmitting, values, setFieldValue }) => (
                  <Form className="flex flex-col flex-1 min-h-0">
                    <div className="px-6 py-6 overflow-y-auto flex-1 space-y-6">
                      <div className="space-y-4">
                        <h3 className="text-xs font-semibold text-slate-500">
                          Dados Pessoais
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="sm:col-span-2">
                            <EditInput name="name" label="Nome Completo" />
                          </div>
                          <EditInput
                            name="cpf"
                            label="CPF"
                            mask="XXX.XXX.XXX-XX"
                            mono
                          />
                          <EditInput
                            name="birthday"
                            label="Data de Nascimento"
                            mask="XX/XX/XXXX"
                            mono
                          />
                        </div>
                      </div>

                      <div className="pt-5 border-t border-slate-100 space-y-4">
                        <h3 className="text-xs font-semibold text-slate-500">
                          Contato e Endereço
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <EditInput
                            name="telephoneNumber"
                            label="Telefone"
                            mask="(XX) XXXXX-XXXX"
                            mono
                          />
                          <EditInput
                            name="emergencyTelephoneNumber"
                            label="Telefone de Emergência"
                            mask="(XX) XXXXX-XXXX"
                            mono
                          />
                          <EditInput name="email" label="E-mail" type="email" />
                          <EditInput name="address" label="Endereço" />
                        </div>
                      </div>

                      <div className="pt-5 border-t border-slate-100 space-y-4">
                        <h3 className="text-xs font-semibold text-slate-500">
                          Avaliação Física, Plano e Status
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <EditInput
                            name="weight"
                            label="Peso"
                            type="number"
                            unit="kg"
                            mono
                          />
                          <EditInput
                            name="height"
                            label="Altura"
                            type="number"
                            unit="m"
                            mono
                          />
                          <div className="sm:col-span-2">
                            <EditInput
                              name="healthHistory"
                              label="Histórico de Saúde"
                            />
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <span className="text-xs font-semibold text-slate-700">
                              Matrícula
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                              {["Mensal", "Quizenal"].map((plan) => (
                                <button
                                  key={plan}
                                  type="button"
                                  onClick={() => setFieldValue("license", plan)}
                                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                                    values.license === plan
                                      ? "border-[#2563EB] bg-blue-50/60 text-[#2563EB]"
                                      : "border-slate-200/90 bg-slate-50 text-slate-700 hover:bg-slate-100"
                                  }`}
                                >
                                  {plan === "Quizenal" ? "Quinzenal" : "Mensal"}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <span className="text-xs font-semibold text-slate-700">
                              Status
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                              {["Ativo", "Inativo"].map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => setFieldValue("status", st)}
                                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                                    values.status === st
                                      ? st === "Ativo"
                                        ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                                        : "border-rose-600 bg-rose-50 text-rose-700"
                                      : "border-slate-200/90 bg-slate-50 text-slate-700 hover:bg-slate-100"
                                  }`}
                                >
                                  {st}
                                </button>
                              ))}
                            </div>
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

                    <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 shrink-0">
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
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};