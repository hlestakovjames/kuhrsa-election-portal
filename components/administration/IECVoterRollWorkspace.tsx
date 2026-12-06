"use client";

import { useEffect, useState } from "react";
import { electionsApi, type ElectionCycle } from "@/lib/elections-api";
import { formatInstitutionalDate } from "@/lib/institutional-time";

type Snapshot = {
  id: string; cutoffAt: string; frozenAt: string; approvedAt: string;
  approvalReference: string; policyVersion: string; eligibleCount: number;
  ineligibleCount: number; snapshotHash: string;
};

export default function IECVoterRollWorkspace() {
  const [cycles, setCycles] = useState<ElectionCycle[]>([]);
  const [cycleId, setCycleId] = useState("");
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [cutoffAt, setCutoffAt] = useState("");
  const [approvalReference, setApprovalReference] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    electionsApi.listCycles().then((items) => {
      if (!active) return;
      const eligible = items.filter((item) => item.commission?.status === "ACTIVE");
      setCycles(eligible);
      if (eligible[0]) setCycleId(eligible[0].id);
    }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Unable to load election cycles."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    if (!cycleId) { setSnapshot(null); return; }
    electionsApi.getVoterRollSummary(cycleId).then((result) => {
      if (active) setSnapshot(result);
    }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Unable to load voter-roll status."); });
    return () => { active = false; };
  }, [cycleId]);

  async function freeze() {
    if (!cycleId || !cutoffAt || !approvalReference.trim()) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const result = await electionsApi.freezeVoterRoll(cycleId, { cutoffAt, approvalReference: approvalReference.trim() });
      setSnapshot(result);
      setNotice("The voter roll has been approved and frozen. Its membership snapshot cannot be edited.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to freeze the voter roll.");
    } finally { setSaving(false); }
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <section className="rounded-3xl bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] ring-1 ring-black/[0.06] sm:p-8">
        <p className="text-xs font-black uppercase tracking-[0.17em] text-[#CE26A4]">Independent Electoral Commission</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-[#0B2633]">Voter-roll approval</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-black/50">The voter roll is calculated from Student membership records at an approved institutional cutoff. Only an approved Commissioner can freeze it with a recorded Commission resolution reference.</p>
        {loading ? <p className="mt-5 text-sm text-black/50">Loading election cycles…</p> : cycles.length === 0 ? <p className="mt-5 rounded-xl bg-[#F8FBFC] p-4 text-sm text-black/55">No active IEC cycle is available to this account.</p> : (
          <label className="mt-5 block max-w-xl"><span className="text-xs font-bold text-black/55">Election cycle</span><select value={cycleId} onChange={(event) => setCycleId(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm">{cycles.map((cycle) => <option key={cycle.id} value={cycle.id}>{cycle.title}</option>)}</select></label>
        )}
      </section>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}

      {cycleId && !snapshot && (
        <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06] sm:p-8">
          <h2 className="text-lg font-black text-[#0B2633]">Freeze the approved voter roll</h2>
          <p className="mt-2 text-sm leading-6 text-black/50">This action is irreversible for this election cycle. Confirm that nominations have closed, candidate vetting is complete, and the cutoff is approved by the Commission. The backend independently checks these conditions and eligibility for every Student member.</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="block"><span className="text-xs font-bold text-black/55">Eligibility cutoff — institutional time (Africa/Nairobi)</span><input type="datetime-local" value={cutoffAt} onChange={(event) => setCutoffAt(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" /></label>
            <label className="block"><span className="text-xs font-bold text-black/55">Commission resolution / minutes reference</span><input value={approvalReference} onChange={(event) => setApprovalReference(event.target.value)} placeholder="IEC resolution reference" className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" /></label>
          </div>
          <button type="button" onClick={freeze} disabled={saving || !cutoffAt || !approvalReference.trim()} className="mt-5 rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white disabled:opacity-40">{saving ? "Freezing voter roll…" : "Approve and freeze voter roll"}</button>
        </section>
      )}

      {snapshot && (
        <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06] sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-black/40">Immutable voter-roll snapshot</p><h2 className="mt-1 text-xl font-black text-[#0B2633]">Approved and frozen</h2></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-black uppercase text-emerald-700">Frozen</span></div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl bg-[#F8FBFC] p-4"><p className="text-[10px] font-black uppercase tracking-wider text-black/40">Eligible voters</p><p className="mt-2 text-2xl font-black text-[#0B2633]">{snapshot.eligibleCount.toLocaleString()}</p></div>
            <div className="rounded-2xl bg-[#F8FBFC] p-4"><p className="text-[10px] font-black uppercase tracking-wider text-black/40">Not eligible at cutoff</p><p className="mt-2 text-2xl font-black text-[#0B2633]">{snapshot.ineligibleCount.toLocaleString()}</p></div>
            <div className="rounded-2xl bg-[#F8FBFC] p-4"><p className="text-[10px] font-black uppercase tracking-wider text-black/40">Policy version</p><p className="mt-2 text-sm font-black text-[#0B2633]">{snapshot.policyVersion}</p></div>
          </div>
          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-xs text-black/40">Eligibility cutoff</dt><dd className="mt-1 font-semibold text-[#0B2633]">{formatInstitutionalDate(snapshot.cutoffAt)}</dd></div>
            <div><dt className="text-xs text-black/40">Approved at</dt><dd className="mt-1 font-semibold text-[#0B2633]">{formatInstitutionalDate(snapshot.approvedAt)}</dd></div>
            <div><dt className="text-xs text-black/40">Commission resolution</dt><dd className="mt-1 font-semibold text-[#0B2633]">{snapshot.approvalReference}</dd></div>
            <div><dt className="text-xs text-black/40">Snapshot integrity hash</dt><dd className="mt-1 break-all font-mono text-[11px] text-black/55">{snapshot.snapshotHash}</dd></div>
          </dl>
          <p className="mt-5 rounded-xl bg-[#F8FBFC] p-4 text-xs leading-5 text-black/50">For ballot secrecy and voter privacy, this view displays aggregate counts and the integrity hash, not individual voter identities. The stored eligible-member references are reserved for a separately authorized ballot-issuance workflow.</p>
        </section>
      )}
    </div>
  );
}
