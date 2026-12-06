"use client";

import { useEffect, useMemo, useState } from "react";
import { electionsApi, type ElectionCycle } from "@/lib/elections-api";

export default function IECGaApprovalWorkspace() {
  const [cycles, setCycles] = useState<ElectionCycle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [commissionId, setCommissionId] = useState("");
  const [resolutionReference, setResolutionReference] = useState("");
  const [approvalDate, setApprovalDate] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    electionsApi.listCycles()
      .then((items) => { if (active) setCycles(items); })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Pending IEC submissions could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const pending = useMemo(() => cycles
    .filter((cycle) => cycle.commission?.status === "AWAITING_GA_APPROVAL")
    .map((cycle) => ({ cycle, commission: cycle.commission! })), [cycles]);
  const selected = pending.find((item) => item.commission.id === commissionId);

  async function recordDecision() {
    if (!commissionId || !resolutionReference.trim() || !approvalDate || !confirmed || saving) return;
    setSaving(true); setError(""); setMessage("");
    try {
      const result = await electionsApi.recordGaApproval(commissionId, {
        resolutionReference: resolutionReference.trim(), approvalDate,
      });
      setCycles((current) => current.map((cycle) => cycle.commission?.id === commissionId
        ? { ...cycle, commission: result } : cycle));
      setMessage("GA approval evidence has been recorded. The IEC is now active.");
      setCommissionId(""); setResolutionReference(""); setApprovalDate(""); setConfirmed(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to record the General Assembly decision.");
    } finally { setSaving(false); }
  }

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="rounded-3xl bg-[#0B2633] p-7 text-white sm:p-9">
        <p className="text-xs font-black uppercase tracking-[0.17em] text-[#F3A5DC]">Elections / Constitutional decision</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">General Assembly IEC approval</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-white/70">This is a separate decision workspace. It records the General Assembly's approval of a proposed seven-member Commission; it does not perform technical IEC setup or grant platform administrators constitutional authority.</p>
      </header>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="text-lg font-black text-[#0B2633]">Pending submissions</h2><p className="mt-1 text-sm text-black/50">Only submitted IEC workspaces awaiting a GA decision appear here.</p></div>
          <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">{loading ? "Loading…" : pending.length + " pending"}</span>
        </div>
        {loading && <p className="mt-5 text-sm text-black/50">Loading submitted IEC workspaces…</p>}
        {!loading && !error && pending.length === 0 && <p className="mt-5 rounded-2xl bg-[#F8FBFC] p-4 text-sm text-black/55">There are no IEC submissions awaiting General Assembly approval.</p>}
        {pending.length > 0 && <>
          <label className="mt-5 block"><span className="text-xs font-bold text-black/55">Select IEC submission</span>
            <select value={commissionId} onChange={(event) => { setCommissionId(event.target.value); setMessage(""); }} className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm">
              <option value="">Choose an election cycle</option>
              {pending.map(({ cycle, commission }) => <option key={commission.id} value={commission.id}>{cycle.title} · {cycle.code}</option>)}
            </select>
          </label>
          {selected && <div className="mt-5 rounded-2xl bg-[#F8FBFC] p-5">
            <p className="text-xs font-black uppercase tracking-wider text-[#CE26A4]">Proposed Commissioners</p>
            <ol className="mt-3 grid gap-2 sm:grid-cols-2">{selected.commission.commissioners.map((person, index) => <li key={person.id} className="text-sm text-black/65">{index + 1}. {person.fullName}</li>)}</ol>
          </div>}
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <label className="block"><span className="text-xs font-bold text-black/55">GA meeting / resolution reference</span><input value={resolutionReference} onChange={(event) => setResolutionReference(event.target.value)} placeholder="General Assembly minutes / resolution number" className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" /></label>
            <label className="block"><span className="text-xs font-bold text-black/55">Approval date</span><input type="date" value={approvalDate} onChange={(event) => setApprovalDate(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" /></label>
          </div>
          <label className="mt-5 flex items-start gap-3 text-sm leading-6 text-black/60"><input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} className="mt-1 h-4 w-4 accent-[#168DB8]" /><span>I confirm that the General Assembly has formally approved the seven proposed Commissioners by the resolution cited above.</span></label>
          <button type="button" disabled={!commissionId || !resolutionReference.trim() || !approvalDate || !confirmed || saving} onClick={recordDecision} className="mt-6 rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">{saving ? "Recording GA decision…" : "Record General Assembly approval"}</button>
        </>}
        {error && <p role="alert" className="mt-4 text-sm font-semibold text-red-600">{error}</p>}
        {message && <p role="status" className="mt-4 rounded-xl border border-[#168DB8]/20 bg-[#168DB8]/5 p-4 text-sm text-[#0B2633]">{message}</p>}
      </section>

      <p className="text-xs leading-5 text-black/45">Authority boundary: ordinary Administrators and Super Administrators do not gain GA decision authority from platform roles. The System Owner remains a distinct protected platform authority with the existing owner-level exception, subject to the backend's creator-separation and evidence checks. This exception does not appoint the System Owner as a Commissioner. The actor who created a submission cannot approve that same submission.</p>
    </section>
  );
}
