'use client'

import { Formik, Form, useField } from "formik";
import { useRouter } from "next/navigation";
import { useState } from "react";
import * as Yup from "yup";
import { motion } from "motion/react";
import { loginUser } from "@/services/auth/authService";
import { useToast } from "@/components/fitzone/motionProvider";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
} from "lucide-react";

const LoginInput: React.FC<{
  name: string;
  label: string;
  placeholder: string;
  type?: string;
  isPassword?: boolean;
}> = ({ name, label, placeholder, type = "text", isPassword = false }) => {
  const [field, meta] = useField(name);
  const [showPassword, setShowPassword] = useState(false);
  const hasError = meta.touched && Boolean(meta.error);

  const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={`login-${name}`}
        className="text-xs font-semibold text-slate-700"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={`login-${name}`}
          name={field.name}
          type={resolvedType}
          value={field.value ?? ""}
          onChange={field.onChange}
          onBlur={field.onBlur}
          placeholder={placeholder}
          autoComplete={isPassword ? "current-password" : "username"}
          className={`w-full px-3.5 py-2.5 text-sm bg-slate-50 border rounded-xl text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:bg-white ${
            isPassword ? "pr-11" : ""
          } ${
            hasError
              ? "border-rose-400 focus:border-rose-500"
              : "border-slate-200/90 focus:border-[#2563EB]"
          }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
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

export const LoginForm: React.FC = () => {
  const router = useRouter();
  const { showToast } = useToast();
  const [errorMessage, setErrorMessage] = useState("");

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
      className="w-full max-w-md mx-auto fz-card p-7 sm:p-8"
    >
      <div className="mb-6">
        <div className="flex items-center gap-2.5 mb-5 lg:hidden">
          <img
            src="/images/Logo-image.svg"
            alt="Logo FitZone"
            referrerPolicy="no-referrer"
            className="w-7 h-7 object-contain shrink-0"
          />
          <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-slate-900">
            FitZone
          </span>
        </div>

        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-slate-900">
          Entrar no sistema
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Informe seu usuário e senha para acessar sua conta.
        </p>
      </div>

      <Formik
        initialValues={{ username: "", password: "" }}
        validationSchema={Yup.object({
          username: Yup.string().required("Nome de usuário obrigatório"),
          password: Yup.string().required("Senha obrigatória"),
        })}
        onSubmit={async (values, { setSubmitting }) => {
          setErrorMessage("");
          try {
            const userData = await loginUser(values.username, values.password);

            if (userData.accessToken) {
              localStorage.setItem("accessToken", userData.accessToken);
              localStorage.setItem(
                "user",
                JSON.stringify({
                  id: userData.id,
                  username: userData.username,
                  access: userData.access,
                })
              );
            }

            showToast({
              title: "Sessão iniciada",
              description: `Bem-vindo, ${userData.username || values.username}.`,
              variant: "success",
            });
            router.push("/inicio");
          } catch (error: unknown) {
            const err = error as { response?: { data?: { message?: string } } };
            setErrorMessage(
              err.response?.data?.message || "Servidor não está respondendo."
            );
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ isSubmitting }) => (
          <Form className="flex flex-col gap-4">
            <LoginInput
              name="username"
              label="Usuário"
              placeholder="Digite seu usuário"
            />

            <LoginInput
              name="password"
              label="Senha"
              placeholder="Digite sua senha"
              isPassword
            />

            {errorMessage && (
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.97] disabled:opacity-60 text-white text-sm font-semibold shadow-[0_4px_12px_rgba(37,99,235,0.24)] transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>Entrando...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 shrink-0" />
                  <span>Entrar</span>
                </>
              )}
            </button>

            <div className="pt-4 mt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Acesso rápido disponível</span>
              <button
                type="button"
                onClick={() => router.push("/inicio")}
                className="inline-flex items-center gap-1 font-medium text-[#2563EB] hover:underline cursor-pointer"
              >
                <span>Ir para o painel</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </motion.div>
  );
};