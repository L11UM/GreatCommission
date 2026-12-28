import type { Metadata } from "next";
import { AdminForm } from "@/components/admin";
import { supabaseEnv } from "@/lib/env";
import { signIn } from "../actions";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default function Login() {
  return (
    <main className="page py-16">
      <div className="mx-auto max-w-[26rem]">
        <h1 className="text-[2.6rem]">Sign in to the GCN admin</h1>
        {supabaseEnv() ? (
          <div className="mt-8">
            <AdminForm action={signIn} button="Sign in">
              <div><label htmlFor="email" className="mb-1 block font-medium">Email address</label><input id="email" name="email" type="email" required autoComplete="username" className="field" /></div>
              <div><label htmlFor="password" className="mb-1 block font-medium">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" className="field" /></div>
            </AdminForm>
          </div>
        ) : (
          <p className="mt-8 border-l-4 border-ochre py-1 pl-4">The database isn’t connected. Add the Supabase settings listed in docs/SETUP.md, then redeploy the site.</p>
        )}
      </div>
    </main>
  );
}
