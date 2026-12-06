"use client";

import { useEffect, useState } from "react";
import { electionsApi } from "@/lib/elections-api";
import { formatInstitutionalDate } from "@/lib/institutional-time";

type Cycle = { id: string; title: string; status: string; commission?: { status: string } | null };
type Application = {
  id: string; status: string; statement?: string | null; reviewReason?: string | null;
  eligibilityPolicyVersion?: string | null; eligibilityEvaluatedAt?: string | null;
  runningMateEligibilityPolicyVersion?: string | null; runningMateEligibilityEvaluatedAt?: string | null;
  member: { memberNumber: string; category: string };
  runningMate?: { memberNumber: string } | null;
  position: { name: string; code: string };
};

export default function IECCandidateReviewWorkspace() {
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [cycleId, setCycleId] = useState("");
  const [applications, setApplications] = useState<Application[]>([]);
  const [reason, setReason] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadApplications(id: string) {
    if (!id) return;
    const rows = await electionsApi.listApplications(id);
    setApplications(rows);
  }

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
    if (!cycleId) return;
    setError("");
    electionsApi.listApplications(cycleId).then(setApplications).catch((cause) => setError(cause instanceof Error ? cause.message : "Unable to load applications."));
  }, [cycleId]);

  async function review(applicationId: string, status: "UNDER_REVIEW" | "CLARIFICATION_REQUIRED" | "APPROVED" | "REJECTED") {
    if ((status === "CLARIFICATION_REQUIRED" || status === "REJECTED") && !reason[applicationId]?.trim()) {
      setError("A reason is required for clarification or rejection.");
      return;
    }
    setSavingId(applicationId); setError(""); setNotice("");
    try {
      await electionsApi.reviewApplication(applicationId, { status, reason: reason[applicationId]?.trim() });
      setNotice(`Application updated: ${status.replace(/_/g, " ")}.`);
      await loadApplications(cycleId);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update application.");
    } finally { setSavingId(""); }
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <section className="rounded-3xl bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] ring-1 ring-black/[0.06] sm:p-8">
        <p className="text-xs font-black uppercase tracking-[0.17em] text-[#CE26A4]">Independent Electoral Commission</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-[#0B2633]">Candidate vetting queue</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-black/50">Review candidate applications only after the IEC has been constituted by General Assembly approval. The backend verifies that the acting user is an approved Commissioner.</p>
        {loading ? <p className="mt-5 text-sm text-black/50">Loading election cycles…</p> : cycles.length === 0 ? <p className="mt-5 rounded-xl bg-[#F8FBFC] p-4 text-sm text-black/55">No active IEC is currently available for candidate vetting.</p> : <label className="mt-5 block max-w-xl"><span className="text-xs font-bold text-black/55">Election cycle</span><select value={cycleId} onChange={(event) => setCycleId(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm">{cycles.map((cycle) => <option key={cycle.id} value={cycle.id}>{cycle.title}</option>)}</select></label>}
      </section>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}

      <section className="space-y-4">
        {applications.length === 0 && !loading && cycles.length > 0 && <div className="rounded-2xl bg-white p-6 text-sm text-black/45 ring-1 ring-black/[0.06]">No applications have been submitted for this election cycle.</div>}
        {applications.map((application) => (
          <article key={application.id} className="rounded-2xl bg-white p-5 shadow-[0_8px_30px_rgba(11,38,51,0.04)] ring-1 ring-black/[0.06]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-xs font-black uppercase tracking-wider text-[#168DB8]">{application.position.name}</p><h2 className="mt-1 text-lg font-black text-[#0B2633]">{application.member.memberNumber}</h2><p className="mt-1 text-xs text-black/45">Applicant category: {application.member.category} · Status: {application.status.replace(/_/g, " ")}</p>{application.runningMate && <p className="mt-1 text-xs text-black/55">Joint-ticket running mate: {application.runningMate.memberNumber}</p>}{application.eligibilityPolicyVersion && <p className="mt-2 text-[11px] text-emerald-700">Candidate eligibility checked under {application.eligibilityPolicyVersion}{application.eligibilityEvaluatedAt ? ` · ${formatInstitutionalDate(application.eligibilityEvaluatedAt)}` : ""}</p>}{application.runningMateEligibilityPolicyVersion && <p className="mt-1 text-[11px] text-emerald-700">Running-mate eligibility checked under {application.runningMateEligibilityPolicyVersion}{application.runningMateEligibilityEvaluatedAt ? ` · ${formatInstitutionalDate(application.runningMateEligibilityEvaluatedAt)}` : ""}</p>}</div>
              <span className="rounded-full bg-[#168DB8]/10 px-3 py-1.5 text-[10px] font-black uppercase text-[#168DB8]">{application.status.replace(/_/g, " ")}</span>
            </div>
            {application.statement && <p className="mt-4 whitespace-pre-wrap rounded-xl bg-[#F8FBFC] p-4 text-sm leading-6 text-black/60">{application.statement}</p>}
            {application.reviewReason && <p className="mt-3 text-xs text-amber-700">Previous review note: {application.reviewReason}</p>}
            {["SUBMITTED", "UNDER_REVIEW", "CLARIFICATION_REQUIRED"].includes(application.status) && <div className="mt-4 space-y-3">
              <label className="block"><span className="text-xs font-bold text-black/55">Reason / clarification note (required for clarification or rejection)</span><textarea rows={2} value={reason[application.id] ?? ""} onChange={(event) => setReason((current) => ({ ...current, [application.id]: event.target.value }))} className="mt-2 w-full rounded-xl border border-black/10 px-3 py-2 text-sm" /></label>
              <div className="flex flex-wrap gap-2">
                {(["UNDER_REVIEW", "CLARIFICATION_REQUIRED", "APPROVED", "REJECTED"] as const).map((status) => <button key={status} type="button" disabled={savingId === application.id} onClick={() => review(application.id, status)} className="rounded-lg border border-black/10 px-3 py-2 text-xs font-bold text-[#0B2633] hover:bg-[#F8FBFC] disabled:opacity-40">{savingId === application.id ? "Saving…" : status.replace(/_/g, " ")}</button>)}
              </div>
            </div>}
          </article>
        ))}
      </section>
    </div>
  );
}
