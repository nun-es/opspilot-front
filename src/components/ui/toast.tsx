import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from "react";
import { CheckCircle2, CircleAlert, X } from "lucide-react";

import { cn } from "@/lib/utils";

interface ToastMessage { id: number; title: string; description?: string; variant?: "success" | "error" }
interface ToastContextValue { toast: (message: Omit<ToastMessage, "id">) => void }
const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: PropsWithChildren) {
  const [messages, setMessages] = useState<ToastMessage[]>([]);
  const remove = useCallback((id: number) => setMessages((current) => current.filter((item) => item.id !== id)), []);
  const toast = useCallback((message: Omit<ToastMessage, "id">) => {
    const id = Date.now() + Math.random();
    setMessages((current) => [...current, { ...message, id }]);
    window.setTimeout(() => remove(id), 4500);
  }, [remove]);
  const value = useMemo(() => ({ toast }), [toast]);
  return <ToastContext.Provider value={value}>{children}<div className="fixed bottom-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2" aria-live="polite">{messages.map((message) => <div key={message.id} className={cn("flex gap-3 rounded-xl border bg-card p-4 shadow-xl", message.variant === "error" ? "border-red-200 dark:border-red-800/60" : "border-emerald-200 dark:border-emerald-800/60")}>
    {message.variant === "error" ? <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-500 dark:text-red-400" /> : <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500 dark:text-emerald-400" />}
    <div className="min-w-0 flex-1"><p className="text-sm font-bold text-slate-800 dark:text-slate-200">{message.title}</p>{message.description && <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{message.description}</p>}</div>
    <button onClick={() => remove(message.id)} className="self-start cursor-pointer text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" aria-label="Fechar notificação"><X className="h-4 w-4" /></button>
  </div>)}</div></ToastContext.Provider>;
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}
