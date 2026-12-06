"use client";

import { useEffect, useMemo, useState } from "react";
import { electionsApi, type ElectoralCommission } from "@/lib/elections-api";

function formatDate(value?: string | null) {
  if (!value) return "Not recorded";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-KE", { dateStyle: "medium", timeZone: "Africa/Nairobi" }).format(date);
}

export default function IECGaApprovalWorkspace() {
  const [pending, setPending] = useState<ElectoralCommission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [commissionId, setCommissionId] = useState("");
  const [commissionerId, setCommissionerId] = useState("");
  const [decision, setDecision] = useState<"APPROVED" | "REJECTED">("APPROVED");
  const [resolutionReference, setResolutionReference] = useState("");
  const [decisionDate, setDecisionDate] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    electionsApi.listPendingGaApproval()
      .then((items) => { if (active) setPending(items); })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Pending IEC submissions could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function refreshQueue() {
    setLoading(true); setError("");
    try {
      const items = await electionsApi.listPendingGaApproval();
      setPending(items);
      if (commissionId && !items.some((item) => item.id === commissionId)) {
        setCommissionId(""); setCommissionerId("");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The GA queue could not be refreshed.");
    } finally { setLoading(false); }
  }

  const selected = useMemo(() => pending.find((item) => item.id === commissionId) ?? null, [pending, commissionId]);
  const undecided = selected?.commissioners.filter((item) => item.status === "PROPOSED") ?? [];
  const nominee = undecided.find((item) => item.id === commissionerId) ?? null;

  async function recordDecision() {
    if (!selected || !nominee || !resolutionReference.trim() || !decisionDate || saving) return;
    if (decision === "REJECTED" && !reason.trim()) return;
    setSaving(true); setError(""); setMessage("");
    try {
      const result = await electionsApi.recordCommissionerDecision(selected.id, nominee.id, {
        decision,
        resolutionReference: resolutionReference.trim(),
        decisionDate,
        reason: reason.trim() || undefined,
      });
      if (result.commission.status === "ACTIVE") {
        setPending((current) => current.filter((item) => item.id !== selected.id));
        setCommissionId(""); setCommissionerId("");
        setMessage("All seven nominees have received individual GA approval. The IEC is now active and Commissioner access has been assigned to the seven approved member accounts.");
      } else {
        setPending((current) => current.map((item) => item.id === selected.id ? result.commission : item));
        const nextUndecided = result.commission.commissioners.find((item) => item.status === "PROPOSED");
        setCommissionerId(nextUndecided?.id ?? "");
        setMessage(decision === "REJECTED"
          ? "The rejection has been recorded for this nominee. The IEC remains pending; an Administrator may replace this nominee with another verified member account before GA consideration continues."
          : "The individual GA approval has been recorded. " + result.approvedCount + " of 7 nominees are now approved.");
      }
      setResolutionReference(""); setDecisionDate(""); setReason(""); setDecision("APPROVED");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to record the individual General Assembly decision.");
    } finally { setSaving(false); }
  }

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="rounded-3xl bg-[#0B2633] p-7 text-white sm:p-9">
        <p className="text-xs font-black uppercase tracking-[0.17em] text-[#F3A5DC]">Elections / Constitutional decision</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">General Assembly IEC approval</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-white/70">The General Assembly considers each proposed Commissioner individually. A Commission becomes operational only after all seven nominees have been approved.</p>
      </header>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="text-lg font-black text-[#0B2633]">Pending IEC submissions</h2><p className="mt-1 text-sm text-black/50">Only submissions awaiting individual GA decisions appear here.</p></div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2">
            <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">{loading ? "Loading…" : pending.length + " pending"}</span>
            <button type="button" onClick={refreshQueue} disabled={loading} className="rounded-xl border border-black/10 px-3 py-2 text-xs font-bold text-[#0B2633] disabled:opacity-40">Refresh queue</button>
          </div>
            <button type="button" disabled={loading} onClick={() => {
              setLoading(true); setError("");
              electionsApi.listPendingGaApproval()
                .then((items) => setPending(items))
                .catch((cause) => setError(cause instanceof Error ? cause.message : "Pending IEC submissions could not be refreshed."))
                .finally(() => setLoading(false));
            }} className="rounded-xl border border-black/10 px-3 py-2 text-xs font-bold text-[#0B2633] disabled:opacity-40">Refresh</button>
          </div>
        </div>

        {loading && <p className="mt-5 text-sm text-black/50">Loading submitted IEC workspaces…</p>}
        {!loading && pending.length === 0 && <p className="mt-5 rounded-2xl bg-[#F8FBFC] p-4 text-sm text-black/55">There are no IEC submissions awaiting General Assembly approval.</p>}

        {pending.length > 0 && (
          <>
            <label className="mt-5 block text-xs font-bold text-black/55">Select IEC submission
              <select value={commissionId} onChange={(event) => {
                const id = event.target.value;
                setCommissionId(id);
                const next = pending.find((item) => item.id === id);
                setCommissionerId(next?.commissioners.find((item) => item.status === "PROPOSED")?.id ?? "");
                setMessage(""); setError("");
              }} className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm">
                <option value="">Choose an election cycle</option>
                {pending.map((item) => <option key={item.id} value={item.id}>{item.electionCycle?.title ?? "Election cycle"} · {item.electionCycle?.code ?? item.electionCycleId}</option>)}
              </select>
            </label>

            {selected && (
              <>
                <div className="mt-5 rounded-2xl bg-[#F8FBFC] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div><p className="text-xs font-black uppercase tracking-wider text-[#CE26A4]">Executive Board invitation</p><p className="mt-1 text-sm font-semibold text-[#0B2633]">{selected.invitationReference}</p><p className="mt-1 text-xs text-black/45">{formatDate(selected.invitationDate)}</p></div>
                    <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-black/55">{selected.commissioners.filter((item) => item.status === "APPROVED").length} / 7 approved</span>
                  </div>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {selected.commissioners.map((person, index) => (
                      <button type="button" key={person.id} onClick={() => setCommissionerId(person.id)} disabled={person.status !== "PROPOSED"} className={"rounded-xl border p-3 text-left transition " + (commissionerId === person.id ? "border-[#168DB8] bg-white" : "border-black/[0.06] bg-white/70") + " disabled:cursor-default disabled:opacity-70"}>
                        <div className="flex items-center justify-between gap-2"><span className="text-xs font-black text-black/45">Nominee {index + 1}</span><span className={"rounded-full px-2 py-1 text-[10px] font-bold " + (person.status === "APPROVED" ? "bg-emerald-50 text-emerald-700" : person.status === "REJECTED" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800")}>{person.status}</span></div>
                        <p className="mt-2 text-sm font-semibold text-[#0B2633]">{person.fullName}</p>
                        <p className="mt-1 text-xs text-black/45">{person.memberNumber}</p>
                        {person.status === "REJECTED" && <p className="mt-1 text-[10px] text-red-700">Reason: {person.gaDecisionReason || "Not supplied"} · Awaiting replacement by Administrator</p>}
                        {person.status === "APPROVED" && <p className="mt-1 text-[10px] text-emerald-700">Resolution: {person.gaDecisionReference}</p>}
                      </button>
                    ))}
                  </div>
                </div>

                {nominee ? (
                  <div className="mt-6">
                    <h3 className="text-sm font-black text-[#0B2633]">Record an individual decision</h3>
                    <p className="mt-1 text-sm text-black/55">Selected nominee: <strong>{nominee.fullName}</strong> · {nominee.memberNumber}</p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <label className="flex items-center gap-2 rounded-xl border border-black/10 px-4 py-3 text-sm font-semibold text-[#0B2633]"><input type="radio" name="ga-decision" checked={decision === "APPROVED"} onChange={() => setDecision("APPROVED")} /> Approve nominee</label>
                      <label className="flex items-center gap-2 rounded-xl border border-black/10 px-4 py-3 text-sm font-semibold text-[#0B2633]"><input type="radio" name="ga-decision" checked={decision === "REJECTED"} onChange={() => setDecision("REJECTED")} /> Reject nominee</label>
                    </div>
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <label className="block text-xs font-bold text-black/55">GA meeting / resolution reference
                        <input value={resolutionReference} onChange={(event) => setResolutionReference(event.target.value)} placeholder="Minutes or resolution reference" className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" />
                      </label>
                      <label className="block text-xs font-bold text-black/55">Decision date
                        <input type="date" value={decisionDate} onChange={(event) => setDecisionDate(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" />
                      </label>
                      {decision === "REJECTED" && <label className="block text-xs font-bold text-black/55 md:col-span-2">Reason for rejection
                        <textarea value={reason} onChange={(event) => setReason(event.target.value)} rows={3} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" placeholder="Record the reason from the GA decision." />
                      </label>}
                    </div>
                    <button type="button" onClick={recordDecision} disabled={!resolutionReference.trim() || !decisionDate || (decision === "REJECTED" && !reason.trim()) || saving} className="mt-5 rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">{saving ? "Recording individual decision…" : decision === "APPROVED" ? "Record approval for this nominee" : "Record rejection for this nominee"}</button>
                  </div>
                ) : (
                  <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">No undecided nominees remain. Any rejected nominee must first be replaced by an Administrator with a verified active member account. The IEC becomes active only after all seven current nominees are individually approved.</p>
                )}
              </>
            )}
          </>
        )}
        {error && <p role="alert" className="mt-4 text-sm font-semibold text-red-600">{error}</p>}
        {message && <p role="status" className="mt-4 rounded-xl border border-[#168DB8]/20 bg-[#168DB8]/5 p-4 text-sm text-[#0B2633]">{message}</p>}
      </section>

      <p className="text-xs leading-5 text-black/45">Authority boundary: ordinary Administrators and Super Administrators do not gain GA decision authority from platform roles. The GA Decision Authority role is assigned only by the protected System Owner to explicitly authorised decision-makers. The System Owner retains the separate owner-level exception, but cannot approve a submission they created. This does not make the System Owner a Commissioner. Commissioner access is assigned automatically only after all seven individual approvals.</p>
    </section>
  );
}
