"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

type FormProgress = {
  filled: Record<string, boolean>;
  reportChange: (event: FormEvent<HTMLFormElement>) => void;
};

// Defaults to a no-op so a form rendered outside the auth shell — the
// change-password dialog on /account — works without a provider.
const FormProgressContext = createContext<FormProgress>({
  filled: {},
  reportChange: () => {},
});

export function useFormProgress() {
  return useContext(FormProgressContext);
}

type ProgressState = {
  path: string;
  filled: Record<string, boolean>;
};

export function FormProgressProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [state, setState] = useState<ProgressState>({
    path: pathname,
    filled: {},
  });

  // Progress belongs to one route. Comparing during render clears it on
  // navigation without an effect.
  const filled = state.path === pathname ? state.filled : {};

  function reportChange(event: FormEvent<HTMLFormElement>) {
    const target = event.target;

    if (!(target instanceof HTMLInputElement) || !target.name) {
      return;
    }

    setState({
      path: pathname,
      filled: { ...filled, [target.name]: target.value.trim().length > 0 },
    });
  }

  return (
    <FormProgressContext.Provider value={{ filled, reportChange }}>
      {children}
    </FormProgressContext.Provider>
  );
}
