"use client";

import { useActionState, useEffect, useRef } from "react";
import type { FormState } from "@/lib/forms";

type Props = {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  button: string;
  busy: string;
  children: React.ReactNode;
  className?: string;
  /** Puts the button on the same line as the fields. */
  inline?: boolean;
};

/** A form that reports its result in place and hides its fields once it has succeeded. */
export function FormShell({ action, button, busy, children, className = "", inline = false }: Props) {
  const [state, run, pending] = useActionState(action, null);
  const result = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (state) result.current?.focus();
  }, [state]);

  return (
    <form action={run} className={className}>
      {!state?.ok && (
        <>
          <div className={inline ? "flex flex-wrap items-end gap-3" : "space-y-5"}>
            {children}
            <button type="submit" className="button" disabled={pending}>{pending ? busy : button}</button>
          </div>
          {/* Left empty by people. Anything here marks the submission as automated. */}
          <div className="absolute -left-[9999px]" aria-hidden="true">
            <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>
        </>
      )}
      {state && (
        <p
          ref={result}
          tabIndex={-1}
          role={state.ok ? "status" : "alert"}
          className={`outline-none ${state.ok ? "border-l-4 border-forest py-1 pl-4 font-medium" : "mt-3 border-l-4 border-ochre py-1 pl-4"}`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
