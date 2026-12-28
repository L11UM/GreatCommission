"use client";

export function PrintButton({ label = "Print this page" }: { label?: string }) {
  return <button type="button" className="button button-plain print:hidden" onClick={() => window.print()}>{label}</button>;
}
