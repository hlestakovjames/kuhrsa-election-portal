"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { getLandingPath, login } from "@/lib/auth";

export default function ElectionPortalLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!identifier.trim() || !password) {
      setError("Enter your KUHRSA email or membership identifier and password.");
      return;
    }

    setLoading(true);
    try {
      const result = await login(identifier, password);
      const hasKuhrsaAccess =
        result.user.isSystemOwner ||
        result.user.roles.some((role) =>
          ["MEMBER", "EXECUTIVE", "ADMINISTRATOR", "SUPER_ADMINISTRATOR"].includes(role.code),
        );

      if (!hasKuhrsaAccess) {
        throw new Error("This account does not have access to KUHRSA election services.");
      }

      router.replace(getLandingPath(result.user));
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "We could not sign you in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F3F8FC] p-4 sm:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl overflow-hidden rounded-[2rem] bg-white shadow-[0_28px_90px_rgba(11,38,51,0.12)] ring-1 ring-[#0B2633]/[0.06] sm:min-h-[calc(100vh-4rem)] lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative flex min-h-[340px] flex-col justify-between overflow-hidden bg-[#0B2633] p-7 text-white sm:p-10 lg:min-h-full lg:p-14">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-[42px] border-[#2BB9EC]/15" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full border-[54px] border-[#F700BA]/10" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="relative h-14 w-14 overflow-hidden rounded-2xl bg-white p-1.5 shadow-lg">
              <Image src="/images/kuhrsa_logo.jpeg" alt="KUHRSA official logo" fill sizes="56px" className="object-contain p-1" priority />
            </div>
            <div>
              <p className="text-lg font-black tracking-tight">KUHRSA</p>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#BFF2F8]">Kisii University HR Students’ Association</p>
            </div>
          </div>

          <div className="relative z-10 max-w-xl py-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#2BB9EC]/30 bg-[#2BB9EC]/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-[#BFF2F8]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2BB9EC]" />
              Official election platform
            </div>
            <h1 className="mt-7 text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Your voice.<br />
              Your choice.<br />
              <span className="text-[#2BB9EC]">Our future.</span>
            </h1>
            <p className="mt-6 max-w-lg text-sm leading-7 text-white/65 sm:text-base">
              A dedicated digital space for KUHRSA election information, candidate engagement and secure member participation.
            </p>
            <div className="mt-9 flex flex-wrap gap-2">
              {["Transparent processes", "Verified access", "Member participation"].map((item) => (
                <span key={item} className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-white/75">{item}</span>
              ))}
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">
            <span>KUHRSA Election Portal</span>
            <span>Powered by KUHRSA</span>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-16">
          <div className="w-full max-w-md">
            <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-[#168DB8] transition hover:text-[#0B2633]">
              <span aria-hidden="true">←</span> KUHRSA Election Portal
            </Link>
            <p className="mt-10 text-[11px] font-black uppercase tracking-[0.22em] text-[#CE26A4]">Secure member access</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#0B2633] sm:text-4xl">Welcome back.</h2>
            <p className="mt-3 text-sm leading-6 text-[#526873]">
              Sign in with your existing KUHRSA account. Your membership credentials are managed centrally by KUHRSA.
            </p>

            <form onSubmit={handleSubmit} className="mt-9 space-y-5">
              <div>
                <label htmlFor="kuhrsa-identifier" className="text-sm font-bold text-[#0B2633]">Email or membership number</label>
                <input
                  id="kuhrsa-identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  placeholder="Enter email or membership number"
                  disabled={loading}
                  className="mt-2 w-full rounded-xl border border-[#D8E4EA] bg-[#FAFCFD] px-4 py-3.5 text-sm text-[#0B2633] outline-none transition placeholder:text-[#91A2AA] focus:border-[#168DB8] focus:ring-4 focus:ring-[#2BB9EC]/15 disabled:opacity-60"
                />
              </div>
              <div>
                <label htmlFor="kuhrsa-password" className="text-sm font-bold text-[#0B2633]">Password</label>
                <input
                  id="kuhrsa-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  disabled={loading}
                  className="mt-2 w-full rounded-xl border border-[#D8E4EA] bg-[#FAFCFD] px-4 py-3.5 text-sm text-[#0B2633] outline-none transition placeholder:text-[#91A2AA] focus:border-[#168DB8] focus:ring-4 focus:ring-[#2BB9EC]/15 disabled:opacity-60"
                />
              </div>

              {error && <div role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">{error}</div>}

              <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#168DB8] px-5 py-4 text-sm font-black text-white shadow-lg shadow-[#168DB8]/20 transition hover:bg-[#0B789F] disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? "Signing you in…" : "Sign in to Election Portal"}
                {!loading && <span aria-hidden="true">→</span>}
              </button>
            </form>

            <div className="mt-8 rounded-2xl border border-[#DCEAF0] bg-[#F5FAFC] p-4">
              <div className="flex gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2BB9EC]/15 text-[#168DB8]" aria-hidden="true">i</span>
                <div>
                  <p className="text-xs font-black text-[#0B2633]">Use your existing KUHRSA account</p>
                  <p className="mt-1 text-xs leading-5 text-[#627781]">This portal does not create a separate membership account. If you need help accessing your account, contact the authorised KUHRSA administrator.</p>
                </div>
              </div>
            </div>

            <p className="mt-8 text-center text-[10px] font-semibold text-[#91A2AA]">
              Access is subject to KUHRSA membership status, election eligibility and assigned permissions.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
