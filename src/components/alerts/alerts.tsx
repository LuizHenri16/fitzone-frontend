'use client'

import { ErrorMessage, useField } from "formik";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";

interface SucessMessageProps {
  SuccessMessage: string;
}

export const SucessMessageAlert: React.FC<SucessMessageProps> = ({
  SuccessMessage,
}) => {
  return (
    <div
      className="flex items-center py-3 px-4 mb-4 text-sm text-emerald-800 rounded-xl bg-emerald-50 border border-emerald-200"
      role="alert"
    >
      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
      <span className="font-medium ml-2">{SuccessMessage}</span>
    </div>
  );
};

interface ModalConfirm {
  title?: string;
  message?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  isOpen: boolean;
}

export const MessageAlertModal: React.FC<ModalConfirm> = ({
  isOpen,
  onCancel,
  title,
  message,
}) => {
  useEffect(() => {
    if (!isOpen || !onCancel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onCancel]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          onClick={onCancel}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 4 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white border border-slate-200 rounded-[24px] shadow-2xl p-6 text-center"
          >
            <h3
              className={`font-[family-name:var(--font-display)] font-bold text-lg ${
                title === "Sucesso"
                  ? "text-emerald-600"
                  : title === "Erro"
                  ? "text-rose-600"
                  : "text-slate-900"
              }`}
            >
              {title}
            </h3>
            <p className="mt-2 mb-6 text-sm text-slate-600">{message}</p>
            <button
              type="button"
              onClick={onCancel}
              className="w-full py-2.5 px-4 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.97] text-white text-sm font-medium transition-all duration-150 cursor-pointer"
            >
              Fechar
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface ErrorMessageProps {
  name: string;
  component?: React.ElementType;
}

export const ErrorMessageAlert: React.FC<ErrorMessageProps> = ({
  name,
  component,
}) => {
  const [, meta] = useField(name);

  return (
    <>
      {meta.touched && meta.error && (
        <div className="w-full mt-1.5 flex items-center gap-1.5 text-xs text-rose-600">
          <ErrorMessage name={name} component={component} />
        </div>
      )}
    </>
  );
};

export const ModalConfirm: React.FC<ModalConfirm> = ({
  title,
  message,
  onConfirm,
  onCancel,
  isOpen,
}) => {
  useEffect(() => {
    if (!isOpen || !onCancel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onCancel]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          onClick={onCancel}
          className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 4 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white border border-slate-200 rounded-[24px] shadow-2xl p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
              </div>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Fechar confirmação"
                className="p-1.5 -mr-1.5 -mt-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3 className="font-[family-name:var(--font-display)] mt-4 text-base font-bold text-slate-900">
              {title}
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">{message}</p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.97] text-slate-700 text-sm font-medium transition-all duration-150 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 active:scale-[0.97] text-white text-sm font-medium transition-all duration-150 cursor-pointer"
              >
                Confirmar exclusão
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  isSuccess: boolean;
  onConfirmSuccess?: () => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({
  isOpen,
  onClose,
  title,
  message,
  isSuccess,
  onConfirmSuccess,
}) => {
  const handleButtonClick = () => {
    onClose();
    if (isSuccess && onConfirmSuccess) {
      onConfirmSuccess();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 4 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-200 rounded-[24px] p-6 w-full max-w-sm shadow-2xl"
          >
            <div className="flex justify-between items-start mb-3">
              <h2
                className={`font-[family-name:var(--font-display)] text-lg font-bold ${
                  isSuccess ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 -mr-1.5 -mt-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-600 mb-6">{message}</p>
            <button
              type="button"
              onClick={handleButtonClick}
              className="w-full py-2.5 px-4 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.97] text-white text-sm font-medium transition-all cursor-pointer"
            >
              Fechar
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};