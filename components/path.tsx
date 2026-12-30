"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { monthsToPayOff, nextStep, stages, type Step, supportNeeded } from "@/lib/path";

type Saved = { from: number; done: string[] };
const nothing: Saved = { from: 0, done: [] };
const key = "gcn-path";
let current: Saved | null = null;
const listeners = new Set<() => void>();

function read(): Saved {
  if (current) return current;
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    const from = Number(saved?.from);
    current = saved ? { from: stages[from] ? from : 0, done: Array.isArray(saved.done) ? saved.done.filter((id: unknown) => typeof id === "string") : [] } : nothing;
  } catch {
    current = nothing;
  }
  return current;
}

/** Progress stays in the visitor's browser. If the browser won't store it, it lasts until the page closes. */
function save(next: Saved) {
  current = next;
  try {
    if (next === nothing) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(next));
  } catch {}
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const useSaved = () => useSyncExternalStore(subscribe, read, () => nothing);

function StepLinks({ step, className }: { step: Step; className: string }) {
  if (!step.links) return null;
  return (
    <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
      {step.links.map((link) => (
        <li key={link.href}>
          {link.href.startsWith("/") ? <Link className={className} href={link.href}>{link.label}</Link> : <a className={className} rel="noopener" href={link.href}>{link.label}</a>}
        </li>
      ))}
    </ul>
  );
}

/** One step at a time, in large type. */
export function NextStep() {
  const saved = useSaved();
  const [later, setLater] = useState<string[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const id = useId();
  const next = nextStep(saved.from, saved.done, later);

  const move = (change: () => void) => {
    change();
    // The buttons act on whatever step is showing, so a screen reader needs to hear the new one.
    requestAnimationFrame(() => heading.current?.focus());
  };

  return (
    <section aria-labelledby={`${id}-now`} className="bg-forest py-12 text-paper md:py-16 print:hidden">
      <div className="page">
        <label htmlFor={`${id}-from`} className="block font-semibold">Where are you now?</label>
        <select
          id={`${id}-from`}
          className="field mt-2 max-w-[30rem]"
          value={saved.from}
          onChange={(event) => {
            setLater([]);
            save({ ...saved, from: Number(event.target.value) });
          }}
        >
          {stages.map((stage, at) => <option key={stage.id} value={at}>{stage.here}</option>)}
        </select>

        <p id={`${id}-now`} className="mt-10 text-[1.1rem]">{next ? "Your next step" : "You’ve done every step from here"}</p>
        <h2 ref={heading} tabIndex={-1} className="mt-2 max-w-[62rem] text-[length:var(--text-title)] outline-none">
          {next ? next.step.what : "Thank you for going. The Lord be with you."}
        </h2>
        {next ? (
          <>
            <p className="mt-5 max-w-[42rem] text-[1.2rem] leading-relaxed">{next.step.how}</p>
            <StepLinks step={next.step} className="underline" />
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" className="button border-paper bg-paper text-forest hover:bg-ivory" onClick={() => move(() => save({ ...saved, done: [...saved.done, next.step.id] }))}>
                I’ve done this
              </button>
              <button type="button" className="button border-paper bg-transparent" onClick={() => move(() => setLater([...later.filter((one) => one !== next.step.id), next.step.id]))}>
                Show me another
              </button>
            </div>
          </>
        ) : (
          <p className="mt-5 max-w-[42rem] text-[1.2rem] leading-relaxed">
            Someone behind you needs what you’ve learned. <Link className="underline" href="/contact">Tell us what you’d add to this path</Link>.
          </p>
        )}
      </div>
    </section>
  );
}

export function WholePath() {
  const saved = useSaved();
  const list = useRef<HTMLOListElement>(null);
  const here = nextStep(saved.from, saved.done)?.at ?? saved.from;

  // A printed copy needs every stage, including the closed ones.
  useEffect(() => {
    let closed: HTMLDetailsElement[] = [];
    const open = () => {
      closed = [...(list.current?.querySelectorAll<HTMLDetailsElement>("details:not([open])") ?? [])];
      closed.forEach((one) => (one.open = true));
    };
    const close = () => closed.forEach((one) => (one.open = false));
    window.addEventListener("beforeprint", open);
    window.addEventListener("afterprint", close);
    return () => {
      window.removeEventListener("beforeprint", open);
      window.removeEventListener("afterprint", close);
    };
  }, []);

  const toggle = (id: string) => save({ ...saved, done: saved.done.includes(id) ? saved.done.filter((one) => one !== id) : [...saved.done, id] });

  return (
    <>
      <ol ref={list} className="mt-6 border-b border-rule">
        {stages.map((stage, at) => {
          const count = stage.steps.filter((step) => saved.done.includes(step.id)).length;
          return (
            <li key={stage.id} className="border-t border-rule">
              <details open={at === here} className="group">
                <summary className="flex cursor-pointer list-none items-baseline gap-4 py-5 [&::-webkit-details-marker]:hidden">
                  <span aria-hidden="true" className="w-8 shrink-0 font-serif text-[1.9rem] leading-none text-forest">{at + 1}</span>
                  <h3 className="flex-1 text-[clamp(1.6rem,2.6vw,2.2rem)]">{stage.title}</h3>
                  <span className="shrink-0 text-[0.95rem] text-soft">{count === stage.steps.length ? "All done" : `${count} of ${stage.steps.length} done`}</span>
                  <svg viewBox="0 0 12 8" aria-hidden="true" className="w-3 shrink-0 self-center text-forest group-open:rotate-180 print:hidden"><path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
                </summary>
                <div className="pb-9 md:pl-12">
                  <ul>
                    {stage.steps.map((step) => (
                      <li key={step.id} className="flex break-inside-avoid gap-4 py-3">
                        <input id={`step-${step.id}`} type="checkbox" className="mt-1 size-6 shrink-0 accent-forest" checked={saved.done.includes(step.id)} onChange={() => toggle(step.id)} />
                        <div>
                          <label htmlFor={`step-${step.id}`} className="font-semibold">{step.what}</label>
                          <p className="mt-1 max-w-[44rem]">{step.how}</p>
                          <StepLinks step={step} className="link" />
                        </div>
                      </li>
                    ))}
                  </ul>
                  {stage.tool === "debt" && <DebtCalculator />}
                  {stage.tool === "support" && <SupportCalculator />}
                  <p className="mt-4 max-w-[46rem] border-l-4 border-forest pl-4"><strong className="font-semibold">You’re ready to move on when</strong> {stage.ready}</p>
                  {stage.note && <p className="mt-3 max-w-[46rem] pl-5 text-soft">{stage.note}</p>}
                </div>
              </details>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 max-w-[46rem] text-[0.95rem] text-soft print:hidden">
        Your progress is saved only in this browser, and GCN can’t see it. If you share this device, or if being linked with missions could put you at risk,{" "}
        <button type="button" className="link" onClick={() => save(nothing)}>clear it</button> when you finish.
      </p>
    </>
  );
}

const toNumber = (text: string) => Number(text.replace(/[^\d.]/g, "")) || 0;
const money = (amount: number) => Math.ceil(amount).toLocaleString("en-US");

function Amount({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block font-semibold">{label}</label>
      <input id={id} className="field mt-1" inputMode="decimal" autoComplete="off" value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}

function DebtCalculator() {
  const [balance, setBalance] = useState("");
  const [rate, setRate] = useState("");
  const [payment, setPayment] = useState("");
  const ready = toNumber(balance) > 0 && toNumber(payment) > 0;
  const months = ready ? monthsToPayOff(toNumber(balance), toNumber(rate), toNumber(payment)) : null;
  const length = (count: number) => {
    const [years, rest] = [Math.floor(count / 12), count % 12];
    return [years && `${years} ${years === 1 ? "year" : "years"}`, rest && `${rest} ${rest === 1 ? "month" : "months"}`].filter(Boolean).join(" and ");
  };
  return (
    <Tool title="How long until a debt is gone?" note="An estimate, for a fixed rate and the same payment every month. Nothing you type is saved or sent.">
      <Amount label="Amount owed" value={balance} onChange={setBalance} />
      <Amount label="Interest, % a year" value={rate} onChange={setRate} />
      <Amount label="Paid each month" value={payment} onChange={setPayment} />
      <Answer>{ready && (months === null ? "That payment doesn’t cover the interest, so the debt would keep growing. Try a larger one." : `About ${length(months)}.`)}</Answer>
    </Tool>
  );
}

function SupportCalculator() {
  const [need, setNeed] = useState("");
  const [promised, setPromised] = useState("");
  const [gift, setGift] = useState("");
  const { short, people } = supportNeeded(toNumber(need), toNumber(promised), toNumber(gift));
  return (
    <Tool title="How many more people do you need?" note="Works in any currency. Nothing you type is saved or sent.">
      <Amount label="Needed each month" value={need} onChange={setNeed} />
      <Amount label="Promised so far" value={promised} onChange={setPromised} />
      <Amount label="A usual monthly gift" value={gift} onChange={setGift} />
      <Answer>
        {toNumber(need) > 0 &&
          (short === 0 ? "You have the full amount promised. Thank God, and thank them." : `You still need ${money(short)} a month.${people ? ` That’s about ${people.toLocaleString("en-US")} more ${people === 1 ? "person" : "people"} giving ${money(toNumber(gift))}.` : ""}`)}
      </Answer>
    </Tool>
  );
}

function Tool({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <div className="my-5 max-w-[52rem] bg-ivory p-5 md:p-7 print:hidden">
      <h4 className="font-serif text-[1.5rem] font-medium leading-tight">{title}</h4>
      <div className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-3">{children}</div>
      <p className="mt-3 text-[0.95rem] text-soft">{note}</p>
    </div>
  );
}

const Answer = ({ children }: { children: React.ReactNode }) => <p role="status" className="min-h-[1.6em] font-serif text-[1.45rem] leading-tight text-forest sm:col-span-3">{children}</p>;
