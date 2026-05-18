"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { FiX } from "react-icons/fi";

type SignInModalContextValue = {
  openSignIn: () => void;
  closeSignIn: () => void;
};

const SignInModalContext = createContext<SignInModalContextValue | null>(null);

export function useSignInModal() {
  const ctx = useContext(SignInModalContext);
  if (!ctx) {
    throw new Error("useSignInModal måste användas inom SignInModalProvider");
  }
  return ctx;
}

function SignInModal({
  onClose,
}: {
  onClose: () => void;
}) {
  const { signIn } = useAuthActions();
  const [step, setStep] = useState<"signIn" | "signUp">("signIn");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setPending(true);
    const formData = new FormData(event.currentTarget);
    void signIn("password", formData)
      .then(() => {
        onClose();
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Inloggning misslyckades");
      })
      .finally(() => setPending(false));
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sign-in-title"
    >
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 dark:border dark:border-slate-700">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Stäng"
        >
          <FiX className="h-5 w-5" />
        </button>
        <h2
          id="sign-in-title"
          className="text-xl font-semibold text-slate-900 dark:text-white"
        >
          {step === "signIn" ? "Logga in" : "Skapa konto"}
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          E-post och lösenord (hanteras av Convex Auth).
        </p>
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <div>
            <label
              htmlFor="auth-email"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              E-post
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="auth-password"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Lösenord
            </label>
            <input
              id="auth-password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete={
                step === "signIn" ? "current-password" : "new-password"
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <input name="flow" type="hidden" value={step} />
          {error ? (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          ) : null}
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-blue-600 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {pending ? "Vänta…" : step === "signIn" ? "Logga in" : "Registrera"}
          </button>
        </form>
        <button
          type="button"
          className="mt-4 w-full text-center text-sm text-blue-600 hover:underline dark:text-blue-400"
          onClick={() => {
            setStep(step === "signIn" ? "signUp" : "signIn");
            setError(null);
          }}
        >
          {step === "signIn"
            ? "Inget konto? Skapa ett"
            : "Har du redan konto? Logga in"}
        </button>
      </div>
    </div>
  );
}

export function SignInModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openSignIn = useCallback(() => setOpen(true), []);
  const closeSignIn = useCallback(() => setOpen(false), []);

  return (
    <SignInModalContext.Provider value={{ openSignIn, closeSignIn }}>
      {children}
      {open ? <SignInModal onClose={() => setOpen(false)} /> : null}
    </SignInModalContext.Provider>
  );
}
