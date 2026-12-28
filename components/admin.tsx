"use client";

import { startTransition, useActionState } from "react";
import { signOut } from "@/app/admin/actions";
import type { FormState } from "@/lib/forms";

type Action = (state: FormState, form: FormData) => Promise<FormState>;

function Result({ state }: { state: FormState }) {
  if (!state) return null;
  return <p role={state.ok ? "status" : "alert"} className={`border-l-4 py-1 pl-3 ${state.ok ? "border-forest" : "border-ochre"}`}>{state.message}</p>;
}

/** An admin form that keeps what was typed when something needs fixing. */
export function AdminForm({ action, button, children, className = "space-y-5" }: { action: Action; button: string; children: React.ReactNode; className?: string }) {
  const [state, run, pending] = useActionState(action, null);
  return (
    <form
      className={className}
      // Submitting this way, rather than through the action attribute, stops React from clearing the fields.
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => run(form));
      }}
    >
      {children}
      <div className="space-y-3">
        <button className="button" disabled={pending}>{pending ? "Working" : button}</button>
        <Result state={state} />
      </div>
    </form>
  );
}

/** A single button that does one thing and reports the result beside it. */
export function ActionButton({ action, label, confirm, plain = false }: { action: Action; label: string; confirm?: string; plain?: boolean }) {
  const [state, run, pending] = useActionState(action, null);
  return (
    <form action={run} onSubmit={(event) => { if (confirm && !window.confirm(confirm)) event.preventDefault(); }} className="space-y-2">
      <button className={`button ${plain ? "button-plain" : ""}`} disabled={pending}>{pending ? "Working" : label}</button>
      <Result state={state} />
    </form>
  );
}

export function SignOut() {
  return <form action={signOut}><button className="link">Sign out</button></form>;
}
